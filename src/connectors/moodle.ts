import * as WebBrowser from "expo-web-browser";
import type { MoodleData } from "./types.ts";

/**
 * Moodle Web Services client for moodle1.miuegypt.edu.eg.
 *
 * Sign-in: MIU's Moodle uses "Continue with Google", so the app opens Moodle's official mobile launch
 * page (the same flow the Moodle app uses) in an in-app browser. After the student signs in, Moodle
 * redirects to `migpa://token=<base64>` carrying the web-service token. We keep only that token
 * (in secure storage), never a password.
 * Needs MIU to have "Enable web services for mobile devices" switched on.
 */
export const MOODLE_URL = "https://moodle1.miuegypt.edu.eg";

export function launchUrl(passport: string, scheme = "migpa") {
  const q = new URLSearchParams({ service: "moodle_mobile_app", passport, urlscheme: scheme });
  return `${MOODLE_URL}/admin/tool/mobile/launch.php?${q}`;
}

/** Decode the `token=` payload Moodle returns: base64("<siteHashOrPassport>:::<token>[:::<privatetoken>]"). */
export function parseLaunchToken(url: string): string | null {
  const m = url.match(/token=([^&#]+)/);
  if (!m) return null;
  try {
    const parts = globalThis.atob(decodeURIComponent(m[1])).split(":::");
    return parts[1] || null;
  } catch { return null; }
}

/** A finished sign-in: either a real web-service token (+ the student's name) or a human-readable reason it failed. */
export type MoodleSignIn = { token: string; name?: string; username?: string } | { error: string } | null;

/**
 * Opens MIU's Moodle sign-in (the same page the official Moodle app uses) in a secure in-app browser.
 * The student signs in with "Continue with Google"; Moodle then redirects back with a web-service token
 * and we keep only that token. Returns null if the student closes it, or `{ error }` if Moodle refused.
 *
 * We ask Moodle to redirect to our own `migpa://` scheme (the `urlscheme` param below), which it honours
 * unless an admin forced a different one. MIU also has the official Moodle phone app; that app owns the
 * `moodlemobile` scheme, but because we pass our own scheme it doesn't intercept our sign-in.
 */
export async function signInMoodle(): Promise<MoodleSignIn> {
  const passport = String(Math.random() * 1000);
  const result = await WebBrowser.openAuthSessionAsync(launchUrl(passport), "migpa://").catch(() => null);
  if (!result || result.type !== "success" || !result.url) return null; // cancelled / dismissed
  const token = parseLaunchToken(result.url);
  if (!token) return { error: "Moodle didn't return a sign-in token. MIU may need to allow the app to connect." };
  try {
    const info = await call<SiteInfo>(token, "core_webservice_get_site_info");
    return { token, name: info.fullname, username: info.username };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Moodle rejected the sign-in token." };
  }
}

async function call<T>(token: string, fn: string, params: Record<string, string | number> = {}): Promise<T> {
  const body = new URLSearchParams({ wstoken: token, wsfunction: fn, moodlewsrestformat: "json" });
  for (const [k, v] of Object.entries(params)) body.append(k, String(v));
  const r = await fetch(`${MOODLE_URL}/webservice/rest/server.php`, { method: "POST", body: body.toString(), headers: { "Content-Type": "application/x-www-form-urlencoded" } });
  const j = await r.json();
  if (j && j.exception) throw new Error(j.message || j.errorcode);
  return j as T;
}

interface SiteInfo { userid: number; fullname: string; username?: string }
interface CalEvent { id: number; name: string; modulename?: string; timesort: number; course?: { id: number; shortname: string } }
interface CourseRow { id: number; shortname: string }
interface Section { modules: { modname: string; name: string; contents?: { filename: string; timemodified: number; type: string }[] }[] }
interface GradeTable { usergrades: { gradeitems: { itemtype: string; graderaw: number | null; grademax: number }[] }[] }

export async function fetchMoodle(token: string): Promise<MoodleData> {
  const info = await call<SiteInfo>(token, "core_webservice_get_site_info");
  const ev = await call<{ events: CalEvent[] }>(token, "core_calendar_get_action_events_by_timesort", { timesortfrom: Math.floor(Date.now() / 1000) - 86400, limitnum: 50 });
  const courses = await call<CourseRow[]>(token, "core_enrol_get_users_courses", { userid: info.userid });

  const materials: MoodleData["materials"] = [];
  const coursework: MoodleData["coursework"] = {};
  for (const c of courses) {
    const sections = await call<Section[]>(token, "core_course_get_contents", { courseid: c.id }).catch(() => [] as Section[]);
    for (const s of sections) for (const m of s.modules) for (const f of m.contents ?? [])
      if (f.type === "file") materials.push({ course: c.shortname, title: f.filename, added: new Date(f.timemodified * 1000).toISOString() });
    const grades = await call<GradeTable>(token, "gradereport_user_get_grade_items", { courseid: c.id, userid: info.userid }).catch(() => null);
    const items = grades?.usergrades[0]?.gradeitems.filter(g => g.itemtype !== "course" && g.graderaw != null) ?? [];
    if (items.length) coursework[c.shortname] = [items.reduce((a, g) => a + (g.graderaw ?? 0), 0), items.reduce((a, g) => a + g.grademax, 0)];
  }
  materials.sort((a, b) => b.added.localeCompare(a.added));
  return {
    tasks: ev.events.map(e => ({ extId: `moodle:${e.id}`, kind: e.modulename === "quiz" ? "Quiz" : "Assignment", title: e.name, course: e.course?.shortname ?? "", due: new Date(e.timesort * 1000).toISOString() })),
    materials: materials.slice(0, 30),
    coursework,
  };
}
