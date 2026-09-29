export type Letter = "A" | "A-" | "B+" | "B" | "B-" | "C+" | "C" | "C-" | "D+" | "D" | "F";
export type ScaleId = "eng" | "other";
export type SlotType = "Lecture" | "Lab" | "Tutorial";
export type AttendanceMark = "attended" | "missed" | "cancelled";
export type ToneId = "blast" | "siren" | "digital" | "radar" | "bell" | "rise";
export type Theme = "system" | "light" | "dark";

export interface Profile {
  faculty: string;
  major: string;
  level: string;
  advisor: string;
  term: string;
  scale: ScaleId;
  /** YYYY-MM-DD, local date of the first day of the semester */
  semesterStart: string;
  weeks: number;
}

export interface Course {
  id: string;
  code: string;
  name: string;
  credits: number;
  instructor?: string;
  /** Coursework marks so far from Moodle: [earned, max] */
  coursework: [number, number] | null;
  final: Letter | null;
}

export interface Slot {
  id: string;
  courseId: string;
  type: SlotType;
  /** 0 = Sunday … 6 = Saturday */
  day: number;
  start: string; // HH:MM
  end: string; // HH:MM
  room: string;
}

export interface TranscriptTerm {
  term: string;
  courses: { code: string; name: string; credits: number; grade: Letter }[];
}

export interface Payment { title: string; amount: number; due: string; paid: boolean }

export interface Task {
  id: string;
  extId?: string;
  source: "moodle" | "me";
  kind: "Assignment" | "Quiz" | "Reminder";
  title: string;
  courseId: string;
  due: string; // ISO
  remind: number; // minutes before
  done: boolean;
}

export interface Material { course: string; courseId: string; title: string; added: string }

export interface Prefs {
  goal: number;
  remindBefore: number;
  dayBefore: boolean;
  wake: boolean;
  commute: number;
  ready: number;
  sleep: number;
  bedtime: boolean;
  sound: boolean;
  wakeTone: ToneId;
  classTone: ToneId;
  volume: number; // 10..100
  boost: boolean;
  ramp: boolean;
  vibrate: boolean;
  theme: Theme;
}

export interface User { email: string; id: string; name: string; via: "google" | "demo" | "moodle" }

export interface Link { at: number }

export interface State {
  user: User | null;
  links: { portal: Link | null; moodle: Link | null };
  onboarded: boolean;
  profile: Profile | null;
  courses: Course[];
  slots: Slot[];
  transcript: TranscriptTerm[];
  payments: Payment[];
  tasks: Task[];
  materials: Material[];
  /** key: `${slotId}|${YYYY-MM-DD}` */
  attendance: Record<string, AttendanceMark>;
  prefs: Prefs;
}

export const defaultPrefs: Prefs = {
  goal: 3.5, remindBefore: 10, dayBefore: true, wake: true, commute: 45, ready: 45, sleep: 8, bedtime: true,
  sound: true, wakeTone: "blast", classTone: "radar", volume: 100, boost: true, ramp: false, vibrate: true, theme: "system",
};

export const emptyState = (): State => ({
  user: null, links: { portal: null, moodle: null }, onboarded: false, profile: null,
  courses: [], slots: [], transcript: [], payments: [], tasks: [], materials: [], attendance: {}, prefs: { ...defaultPrefs },
});
