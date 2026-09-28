import type { PortalData } from "./types.ts";

/**
 * Student Portal connector (portal.miuegypt.edu.eg).
 *
 * The portal has no public API. The plan: the student signs in on the real portal page inside a
 * WebView; MiGPA keeps the session the portal's own web app uses and calls the same endpoints it
 * calls to show the timetable, transcript, payments and attendance.
 *
 * TODO(portal-map): those endpoints have not been recorded yet. Someone logged in as a student needs to
 * capture them once (browser DevTools › Network while opening each portal page). Until then
 * `fetchPortal` throws and the app uses the sample student.
 */
export const PORTAL_URL = "https://portal.miuegypt.edu.eg/#/";

export interface PortalSession { authHeader?: string; cookie?: string }

export async function fetchPortal(_session: PortalSession): Promise<PortalData> {
  throw new Error("Portal endpoints not mapped yet");
}
