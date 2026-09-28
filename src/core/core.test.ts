/// <reference types="node" />
import { test } from "node:test";
import assert from "node:assert/strict";
import { gpaSummary, letterFor, minLetter } from "./gpa.ts";
import { alarmEvents, attendanceFor, dayPlan } from "./schedule.ts";
import { at, ymd } from "./dates.ts";
import { defaultPrefs, type Course, type Profile, type Slot } from "./types.ts";

test("MIU grade scales", () => {
  assert.equal(letterFor(83, "other"), "B+");
  assert.equal(letterFor(65, "other"), "C+");
  assert.equal(letterFor(65, "eng"), "C-");
  assert.equal(letterFor(59.9, "eng"), "F");
  assert.equal(minLetter(3.2), "B+");
});

test("GPA projection and goal", () => {
  const transcript = [{ term: "T1", courses: [{ code: "X", name: "X", credits: 10, grade: "B" as const }] }];
  const courses: Course[] = [{ id: "a", code: "A", name: "A", credits: 10, coursework: [36, 40], final: null }]; // 90% → A
  const g = gpaSummary(transcript, courses, "other", 3.8);
  assert.equal(g.cgpa, 3);
  assert.equal(g.projected, 3.5);
  assert.ok(Math.abs(g.need! - 4.6) < 1e-9); // (3.8*20 - 30) / 10
  assert.equal(g.best, 3.5);
});

const profile: Profile = { faculty: "", major: "", level: "", advisor: "", term: "", scale: "other", semesterStart: "2026-09-19", weeks: 14 };
const slots: Slot[] = [
  { id: "s1", courseId: "c1", type: "Lecture", day: 1, start: "08:30", end: "10:00", room: "B204" },
  { id: "s2", courseId: "c1", type: "Lab", day: 1, start: "12:30", end: "14:00", room: "Lab C3" },
];

test("wake-up = first class − drive − getting ready; bed = wake − sleep", () => {
  const p = dayPlan("2026-09-28", slots, profile, {}, { ...defaultPrefs, commute: 45, ready: 45, sleep: 8 })!;
  assert.equal(p.first.id, "s1");
  assert.equal(p.wake.getHours() * 60 + p.wake.getMinutes(), 7 * 60);
  assert.equal(ymd(p.bed), "2026-09-27");
  assert.equal(p.bed.getHours(), 23);
});

test("cancelled first class moves the wake-up to the next class", () => {
  const p = dayPlan("2026-09-28", slots, profile, { "s1|2026-09-28": "cancelled" }, defaultPrefs)!;
  assert.equal(p.first.id, "s2");
});

test("alarm events: 10 min before each class, day-before, wake, bed", () => {
  const ev = alarmEvents(at("2026-09-27", "00:00"), at("2026-09-28", "23:59"), slots, profile, {}, { ...defaultPrefs, remindBefore: 10 });
  const kinds = ev.map(e => `${e.kind}@${e.day}`);
  assert.ok(kinds.includes("daybefore@2026-09-28"));
  const cls = ev.find(e => e.key === "cls|s1|2026-09-28")!;
  assert.equal(+at("2026-09-28", "08:30") - cls.at, 10 * 6e4);
  assert.deepEqual([...new Set(ev.map(e => e.kind))].sort(), ["bed", "checkin", "class", "daybefore", "wake"]);
});

test("attendance: 25% of the semester's classes", () => {
  const a = attendanceFor("c1", slots, profile, { "s1|2026-09-21": "missed", "s2|2026-09-21": "cancelled" }, at("2026-09-22", "00:00"));
  assert.equal(a.total, 27);
  assert.equal(a.allowed, 6);
  assert.equal(a.left, 5);
});
