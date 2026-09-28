import type { Letter, Payment, Profile, SlotType } from "../core/types.ts";

/** What the Student Portal connector returns. Shaped after what the portal shows a student. */
export interface PortalData {
  profile: Profile;
  courses: { code: string; name: string; credits: number; instructor?: string }[];
  timetable: { code: string; type: SlotType; day: number; start: string; end: string; room: string }[];
  transcript: { term: string; courses: { code: string; name: string; credits: number; grade: Letter }[] }[];
  payments: Payment[];
}

/** What the Moodle connector returns. */
export interface MoodleData {
  tasks: { extId: string; kind: "Assignment" | "Quiz"; title: string; course: string; due: string }[];
  materials: { course: string; title: string; added: string }[];
  /** coursework marks so far per course code: [earned, max] */
  coursework: Record<string, [number, number]>;
}

export interface Connector<T> {
  /** true once the student has signed in inside the app and a session/token is stored */
  isLinked(): Promise<boolean>;
  fetch(): Promise<T>;
  unlink(): Promise<void>;
}
