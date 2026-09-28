import { ymd } from "../core/dates.ts";
import type { MoodleData, PortalData } from "./types.ts";

// Sample student used until the real connectors are wired to MIU's systems.
const inDays = (n: number, now = Date.now()) => new Date(now + n * 864e5).toISOString();
function lastSaturday(weeksBack: number, now = new Date()) {
  const d = new Date(now); d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 1) % 7) - 7 * weeksBack);
  return ymd(d);
}

export const portalDemo = (): PortalData => ({
  profile: { faculty: "Computer Science", major: "Software Engineering", level: "Sophomore", advisor: "Dr. Hany Farouk", term: "Fall 2026", scale: "other", semesterStart: lastSaturday(1), weeks: 14 },
  courses: [
    { code: "CS201", name: "Data Structures", credits: 3, instructor: "Dr. Mona Adel" },
    { code: "CS211", name: "Computer Architecture", credits: 3, instructor: "Dr. Karim Nabil" },
    { code: "MA202", name: "Discrete Mathematics", credits: 3, instructor: "Dr. Salma Youssef" },
    { code: "EN201", name: "Technical Writing", credits: 2, instructor: "Ms. Rana Samir" },
    { code: "CS221", name: "Database Systems", credits: 3, instructor: "Dr. Omar Fathy" },
  ],
  timetable: [
    { code: "CS201", type: "Lecture", day: 6, start: "09:00", end: "10:30", room: "Building B · B204" },
    { code: "CS201", type: "Lab", day: 1, start: "12:30", end: "14:00", room: "Building C · Lab C3" },
    { code: "CS211", type: "Lecture", day: 0, start: "10:45", end: "12:15", room: "Building A · A101" },
    { code: "CS211", type: "Lab", day: 2, start: "09:00", end: "10:30", room: "Building E · Lab E1" },
    { code: "MA202", type: "Lecture", day: 0, start: "12:30", end: "14:00", room: "Building B · B110" },
    { code: "MA202", type: "Tutorial", day: 3, start: "10:45", end: "12:15", room: "Building B · B112" },
    { code: "EN201", type: "Lecture", day: 2, start: "14:15", end: "15:45", room: "Building D · D005" },
    { code: "CS221", type: "Lecture", day: 3, start: "09:00", end: "10:30", room: "Building A · A210" },
    { code: "CS221", type: "Lab", day: 4, start: "12:30", end: "14:00", room: "Building C · Lab C1" },
  ],
  transcript: [
    { term: "Fall 2025", courses: [
      { code: "CS101", name: "Introduction to Programming", credits: 3, grade: "A-" }, { code: "MA101", name: "Calculus I", credits: 3, grade: "B+" },
      { code: "PH101", name: "Physics I", credits: 3, grade: "B" }, { code: "EN101", name: "English I", credits: 2, grade: "A" },
      { code: "HU101", name: "Critical Thinking", credits: 2, grade: "A-" } ] },
    { term: "Spring 2026", courses: [
      { code: "CS102", name: "Programming II", credits: 3, grade: "A" }, { code: "MA102", name: "Calculus II", credits: 3, grade: "B" },
      { code: "CS121", name: "Digital Logic Design", credits: 3, grade: "B+" }, { code: "EN102", name: "English II", credits: 2, grade: "A-" },
      { code: "HU102", name: "Professional Ethics", credits: 2, grade: "B+" } ] },
    { term: "Summer 2026", courses: [{ code: "MA103", name: "Linear Algebra", credits: 3, grade: "B+" }] },
  ],
  payments: [
    { title: "Tuition · 2nd installment", amount: 48500, due: inDays(12), paid: false },
    { title: "Bus subscription · Fall", amount: 6200, due: inDays(5), paid: false },
    { title: "Tuition · 1st installment", amount: 48500, due: inDays(-20), paid: true },
  ],
});

export const moodleDemo = (): MoodleData => ({
  tasks: [
    { extId: "moodle:a1", kind: "Assignment", title: "Assignment 2: Linked lists", course: "CS201", due: inDays(2) },
    { extId: "moodle:q1", kind: "Quiz", title: "Quiz 1 · 20 minutes", course: "MA202", due: inDays(4) },
    { extId: "moodle:a2", kind: "Assignment", title: "ER diagram draft", course: "CS221", due: inDays(6) },
    { extId: "moodle:a3", kind: "Assignment", title: "Lab 3 report", course: "CS211", due: inDays(9) },
    { extId: "moodle:q2", kind: "Quiz", title: "Reading quiz: Report structure", course: "EN201", due: inDays(1.3) },
  ],
  materials: [
    { course: "CS201", title: "Lecture 4 · Stacks and queues.pdf", added: inDays(-1) },
    { course: "CS221", title: "Week 3 slides · ER modelling.pdf", added: inDays(-2) },
    { course: "MA202", title: "Sheet 2 · Proof techniques.pdf", added: inDays(-3) },
    { course: "CS211", title: "Lab 3 handout.pdf", added: inDays(-4) },
  ],
  coursework: { CS201: [36, 40], CS211: [26, 40], MA202: [31, 40], EN201: [17, 20], CS221: [30, 40] },
});
