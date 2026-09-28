import { at } from "./dates.ts";
import { occurrences } from "./schedule.ts";
import type { State } from "./types.ts";
import type { MoodleData, PortalData } from "../connectors/types.ts";

const uid = () => Math.random().toString(36).slice(2, 10);

/** Merge fresh portal data into state, keeping ids stable so attendance history survives re-syncs. */
export function applyPortal(s: State, p: PortalData): State {
  const courses = p.courses.map(c => {
    const old = s.courses.find(k => k.code === c.code);
    return { id: old?.id ?? uid(), coursework: old?.coursework ?? null, final: old?.final ?? null, ...c };
  });
  const slots = p.timetable.map(t => {
    const c = courses.find(x => x.code === t.code)!;
    const old = s.slots.find(x => x.courseId === c.id && x.day === t.day && x.start === t.start);
    return { id: old?.id ?? uid(), courseId: c.id, type: t.type, day: t.day, start: t.start, end: t.end, room: t.room };
  });
  return { ...s, profile: p.profile, courses, slots, transcript: p.transcript, payments: p.payments };
}

export function applyMoodle(s: State, m: MoodleData): State {
  const match = (code: string) => s.courses.find(x => code && (code.includes(x.code) || x.code.includes(code)));
  const tasks = [...s.tasks];
  for (const t of m.tasks) {
    const old = tasks.find(x => x.extId === t.extId);
    if (old) Object.assign(old, { title: t.title, due: t.due, kind: t.kind });
    else tasks.push({ id: uid(), source: "moodle", done: false, remind: 1440, courseId: match(t.course)?.id ?? "", ...t });
  }
  const courses = s.courses.map(c => {
    const key = Object.keys(m.coursework).find(k => k.includes(c.code));
    return key ? { ...c, coursework: m.coursework[key] } : c;
  });
  const materials = m.materials.map(x => ({ ...x, courseId: match(x.course)?.id ?? "" }));
  return { ...s, tasks, courses, materials };
}

/** Demo only: a couple of weeks of check-ins so the attendance screens have numbers. */
export function sampleCheckins(s: State, now = new Date()): State {
  if (!s.profile) return s;
  const attendance = { ...s.attendance }, cs211 = s.courses.find(c => c.code === "CS211");
  let latest = "", latestT = 0;
  for (const sl of s.slots) occurrences(sl, s.profile, now).forEach((day, i) => {
    const end = +at(day, sl.end); if (end > +now) return;
    attendance[`${sl.id}|${day}`] = sl.courseId === cs211?.id && i === 0 ? "missed" : "attended";
    if (end > latestT) { latestT = end; latest = `${sl.id}|${day}`; }
  });
  if (latest) delete attendance[latest];
  return { ...s, attendance };
}
