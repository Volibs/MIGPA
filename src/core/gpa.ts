import type { Course, Letter, ScaleId, TranscriptTerm } from "./types.ts";

/** MIU grading scales (miuegypt.edu.eg › Admissions regulations › Grading system). */
export const SCALES: Record<ScaleId, { label: string; cut: [number, Letter][] }> = {
  eng: { label: "Engineering, Pharmacy & Dentistry", cut: [[90, "A"], [85, "A-"], [80, "B+"], [75, "B"], [72.5, "B-"], [70, "C+"], [67.5, "C"], [65, "C-"], [62.5, "D+"], [60, "D"], [0, "F"]] },
  other: { label: "Other faculties", cut: [[90, "A"], [85, "A-"], [80, "B+"], [75, "B"], [70, "B-"], [65, "C+"], [60, "C"], [55, "C-"], [52.5, "D+"], [50, "D"], [0, "F"]] },
};
export const POINTS: Record<Letter, number> = { "A": 4, "A-": 3.7, "B+": 3.3, "B": 3, "B-": 2.7, "C+": 2.3, "C": 2, "C-": 1.7, "D+": 1.3, "D": 1, "F": 0 };
export const LETTERS = Object.keys(POINTS) as Letter[];

export function letterFor(pct: number, scale: ScaleId): Letter {
  for (const [min, l] of SCALES[scale].cut) if (pct >= min) return l;
  return "F";
}

/** Final grade if released, otherwise the grade the coursework so far is on track for. */
export const courseLetter = (c: Course, scale: ScaleId): Letter | null =>
  c.final ?? (c.coursework ? letterFor((c.coursework[0] / c.coursework[1]) * 100, scale) : null);

export function termGpa(t: TranscriptTerm) {
  const cr = t.courses.reduce((a, c) => a + c.credits, 0);
  return cr ? t.courses.reduce((a, c) => a + POINTS[c.grade] * c.credits, 0) / cr : 0;
}

/** Lowest letter whose points are at least `p`. */
export function minLetter(p: number): Letter | null {
  const ok = LETTERS.filter(l => POINTS[l] >= p - 1e-9);
  return ok[ok.length - 1] ?? null;
}

export function gpaSummary(transcript: TranscriptTerm[], courses: Course[], scale: ScaleId, goal: number) {
  const prevCr = transcript.reduce((a, t) => a + t.courses.reduce((b, c) => b + c.credits, 0), 0);
  const prevPts = transcript.reduce((a, t) => a + t.courses.reduce((b, c) => b + POINTS[c.grade] * c.credits, 0), 0);
  let curPts = 0, curCr = 0, lockedPts = 0, openCr = 0;
  const termCr = courses.reduce((a, c) => a + c.credits, 0);
  for (const c of courses) {
    const l = courseLetter(c, scale);
    if (l) { curPts += POINTS[l] * c.credits; curCr += c.credits; }
    if (c.final) lockedPts += POINTS[c.final] * c.credits; else openCr += c.credits;
  }
  const denom = prevCr + termCr;
  return {
    prevCr,
    termCr,
    openCr,
    cgpa: prevCr ? prevPts / prevCr : null,
    term: curCr ? curPts / curCr : null,
    projected: prevCr + curCr ? (prevPts + curPts) / (prevCr + curCr) : null,
    /** average points needed across ungraded credits this term to reach the goal */
    need: openCr ? (goal * denom - prevPts - lockedPts) / openCr : null,
    /** best reachable CGPA if every ungraded course is an A */
    best: denom ? (prevPts + lockedPts + 4 * openCr) / denom : 0,
  };
}
