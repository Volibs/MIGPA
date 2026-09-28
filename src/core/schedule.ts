import { at, ymd } from "./dates.ts";
import type { AttendanceMark, Prefs, Profile, Slot } from "./types.ts";

export const ABSENCE_LIMIT = 0.25;

export function semesterBounds(p: Profile) {
  const start = at(p.semesterStart, "00:00");
  const end = new Date(start); end.setDate(end.getDate() + p.weeks * 7);
  return { start, end };
}

export const weekNo = (p: Profile, now = Date.now()) =>
  Math.min(p.weeks, Math.max(1, Math.floor((now - +semesterBounds(p).start) / (7 * 864e5)) + 1));

/** Every date (YYYY-MM-DD) a weekly slot meets, from semester start up to `until`. */
export function occurrences(slot: Slot, p: Profile, until: Date): string[] {
  const { start, end } = semesterBounds(p), out: string[] = [];
  const d = new Date(start);
  while (d.getDay() !== slot.day) d.setDate(d.getDate() + 1);
  for (; d < end && d <= until; d.setDate(d.getDate() + 7)) out.push(ymd(d));
  return out;
}

export type Attendance = Record<string, AttendanceMark>;

export function attendanceFor(courseId: string, slots: Slot[], p: Profile, marks: Attendance, now = new Date()) {
  let planned = 0, attended = 0, missed = 0, cancelled = 0, pending = 0;
  const { end } = semesterBounds(p);
  for (const s of slots.filter(x => x.courseId === courseId)) for (const day of occurrences(s, p, end)) {
    planned++;
    const st = marks[`${s.id}|${day}`];
    if (st === "cancelled") cancelled++;
    else if (st === "attended") attended++;
    else if (st === "missed") missed++;
    else if (at(day, s.end) <= now) pending++;
  }
  const total = planned - cancelled, allowed = Math.floor(total * ABSENCE_LIMIT);
  return { total, attended, missed, cancelled, pending, allowed, left: allowed - missed, pct: total ? (missed / total) * 100 : 0 };
}

export type Tone = "ok" | "warn" | "bad";
export function riskTone(a: { total: number; missed: number }): Tone {
  const r = a.total ? a.missed / a.total : 0;
  return r >= ABSENCE_LIMIT ? "bad" : r >= ABSENCE_LIMIT * 0.6 ? "warn" : "ok";
}

export function pendingCheckins(slots: Slot[], p: Profile, marks: Attendance, now = new Date()) {
  const out: { slot: Slot; day: string }[] = [];
  for (const s of slots) for (const day of occurrences(s, p, now)) if (!marks[`${s.id}|${day}`] && at(day, s.end) <= now) out.push({ slot: s, day });
  return out.sort((a, b) => +at(b.day, b.slot.end) - +at(a.day, a.slot.end));
}

// ---------- day plan & alarms ----------
export interface DayPlan { day: string; slots: Slot[]; first: Slot; start: Date; leave: Date; wake: Date; bed: Date }

/** Classes on a day, and the wake-up/leave/bed times that get you to the first one on time with your sleep goal. */
export function dayPlan(day: string, slots: Slot[], p: Profile, marks: Attendance, prefs: Prefs): DayPlan | null {
  const d = at(day, "00:00"), { start: s0, end: s1 } = semesterBounds(p);
  if (d < s0 || d >= s1) return null;
  const today = slots.filter(s => s.day === d.getDay() && marks[`${s.id}|${day}`] !== "cancelled").sort((a, b) => a.start.localeCompare(b.start));
  if (!today.length) return null;
  const first = today[0], start = at(day, first.start);
  const leave = new Date(+start - prefs.commute * 6e4);
  const wake = new Date(+leave - prefs.ready * 6e4);
  const bed = new Date(+wake - prefs.sleep * 36e5);
  return { day, slots: today, first, start, leave, wake, bed };
}

export function nextPlan(slots: Slot[], p: Profile, marks: Attendance, prefs: Prefs, now = new Date()) {
  for (let i = 0; i < 10; i++) {
    const d = new Date(now); d.setDate(d.getDate() + i);
    const plan = dayPlan(ymd(d), slots, p, marks, prefs);
    if (plan && plan.start > now) return plan;
  }
  return null;
}

export type AlarmKind = "class" | "daybefore" | "wake" | "bed" | "checkin";
export interface AlarmEvent { key: string; kind: AlarmKind; at: number; slot: Slot; day: string }

/** Every alarm/reminder due between `from` and `to`, in time order. */
export function alarmEvents(from: Date, to: Date, slots: Slot[], p: Profile, marks: Attendance, prefs: Prefs): AlarmEvent[] {
  const out: AlarmEvent[] = [], d = new Date(from); d.setHours(0, 0, 0, 0);
  for (; +d <= +to + 2 * 864e5; d.setDate(d.getDate() + 1)) {
    const day = ymd(d), plan = dayPlan(day, slots, p, marks, prefs);
    if (!plan) continue;
    for (const s of plan.slots) {
      out.push({ key: `cls|${s.id}|${day}`, kind: "class", at: +at(day, s.start) - prefs.remindBefore * 6e4, slot: s, day });
      out.push({ key: `chk|${s.id}|${day}`, kind: "checkin", at: +at(day, s.end), slot: s, day });
    }
    if (prefs.dayBefore) out.push({ key: `eve|${day}`, kind: "daybefore", at: +plan.start - 864e5, slot: plan.first, day });
    if (prefs.wake) out.push({ key: `wake|${day}`, kind: "wake", at: +plan.wake, slot: plan.first, day });
    if (prefs.wake && prefs.bedtime) out.push({ key: `bed|${day}`, kind: "bed", at: +plan.bed, slot: plan.first, day });
  }
  return out.filter(e => e.at >= +from && e.at <= +to).sort((a, b) => a.at - b.at);
}
