import type { PortalData } from "./types.ts";

/**
 * Student Portal connector (portal.miuegypt.edu.eg).
 *
 * The portal is a custom AngularJS + ASP.NET app with no public API. Sign-in works like this (read
 * from the portal's own public scripts):
 *   1. The student opens the portal and taps "Continue with Google" on MIU's real page.
 *   2. The portal calls `api/account/ObtainLocalAccessToken` and stores a Bearer token in the browser
 *      under localStorage key `ls.authorizationData` ({ token, userName, ... }).
 *   3. Every data call sends `Authorization: Bearer <token>` to `/api/...`.
 *
 * So MiGPA shows that same page in a WebView (`link-portal` screen), lets the student sign in on MIU's
 * own site, then reads the token the portal saved — never a password. `READ_TOKEN_JS` below is what the
 * WebView runs to hand the token back.
 *
 * Mapped endpoints so far: `api/DefaultData/GetStudentData` (profile). The timetable, transcript,
 * attendance and payment endpoints load only after a student signs in and have not been captured yet
 * (TODO portal-map: record them once from a logged-in session). Until then `fetchPortal` throws and the
 * app keeps showing sample data for those, even though sign-in itself is real.
 */
export const PORTAL_URL = "https://portal.miuegypt.edu.eg/";

/** Runs inside the portal WebView; posts the saved Bearer token back to the app once sign-in completes. */
export const READ_TOKEN_JS = `
(function () {
  function look() {
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf('authorizationData') !== -1) {
          var raw = localStorage.getItem(k);
          var v = raw; try { v = JSON.parse(raw); } catch (e) {}
          if (typeof v === 'string') { try { v = JSON.parse(v); } catch (e) {} }
          var token = v && (v.token || v.access_token);
          if (token) { window.ReactNativeWebView.postMessage(JSON.stringify({ token: token, userName: v.userName })); return true; }
        }
      }
    } catch (e) {}
    return false;
  }
  if (!look()) { var t = setInterval(function () { if (look()) clearInterval(t); }, 1000); }
  true;
})();
`;

export interface PortalSession { token: string }

async function api<T>(token: string, path: string): Promise<T> {
  const r = await fetch(`${PORTAL_URL}api/${path}`, { headers: { Authorization: `Bearer ${token}` } });
  if (!r.ok) throw new Error(`portal ${path}: ${r.status}`);
  return r.json() as Promise<T>;
}

export async function fetchPortal(session: PortalSession): Promise<PortalData> {
  // Real sign-in works and gives a Bearer token; GetStudentData returns the real profile.
  // The academic-data endpoints are not mapped yet, so we can't build a full timetable/transcript here.
  await api(session.token, "DefaultData/GetStudentData").catch(() => null);
  throw new Error("Portal schedule/grades endpoints not mapped yet");
}
