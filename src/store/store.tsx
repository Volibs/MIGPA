import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { parseSchoolEmail } from "../core/email";
import { moodleDemo, portalDemo } from "../connectors/demo";
import { fetchMoodle, signInMoodle } from "../connectors/moodle";
import { fetchPortal } from "../connectors/portal";
import { clearToken, getToken, setToken } from "../connectors/session";
import type { MoodleData, PortalData } from "../connectors/types";
import { applyMoodle, applyPortal, sampleCheckins } from "../core/sync";
import { emptyState, defaultPrefs, type AttendanceMark, type Prefs, type State, type User } from "../core/types";
import { rescheduleAlarms } from "../alarms/scheduler";

const KEY = "migpa.state.v1";

interface Store {
  s: State;
  ready: boolean;
  signIn(u: User): void;
  signOut(): void;
  /** Opens MIU's Moodle sign-in. Stores the token and, if no one is signed in yet, sets the real
   * identity from Moodle. Returns why it failed so the screen can show it. */
  linkMoodle(): Promise<{ ok: true } | { ok: false; error?: string }>;
  /** Called by the portal WebView once it has read the student's session token. */
  linkPortal(token: string): Promise<void>;
  /** Links an account to sample data (used for the web preview and testing). */
  linkSample(which: "portal" | "moodle"): void;
  unlink(which: "portal" | "moodle"): void;
  sync(): Promise<void>;
  finishOnboarding(): Promise<void>;
  mark(slotId: string, day: string, m: AttendanceMark): void;
  setPrefs(p: Partial<Prefs>): void;
  update(fn: (s: State) => State): void;
}

const Ctx = createContext<Store | null>(null);

/** Pull fresh data for each linked account: real when a token exists, sample otherwise. */
async function pull(links: State["links"]) {
  let portal: PortalData | null = null, moodle: MoodleData | null = null;
  if (links.moodle) {
    const t = await getToken("moodle");
    moodle = t ? await fetchMoodle(t).catch(() => moodleDemo()) : moodleDemo();
  }
  if (links.portal) {
    const t = await getToken("portal");
    // Real portal sign-in gives a token, but its schedule/grades endpoints aren't mapped yet,
    // so fetchPortal throws and we keep sample data for those until they are.
    portal = t ? await fetchPortal({ token: t }).catch(() => portalDemo()) : portalDemo();
  }
  return { portal, moodle };
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State>(emptyState);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY).then(raw => {
      if (raw) { const saved = JSON.parse(raw) as State; setS({ ...emptyState(), ...saved, prefs: { ...defaultPrefs, ...saved.prefs } }); }
    }).catch(() => {}).finally(() => setReady(true));
  }, []);

  // Persist, and re-arm OS alarms whenever the timetable, attendance or alarm settings change.
  useEffect(() => { if (ready) AsyncStorage.setItem(KEY, JSON.stringify(s)).catch(() => {}); }, [s, ready]);
  useEffect(() => { if (ready && s.onboarded) rescheduleAlarms(s).catch(() => {}); }, [ready, s.onboarded, s.slots, s.attendance, s.prefs, s.profile]); // eslint-disable-line react-hooks/exhaustive-deps

  const update = useCallback((fn: (s: State) => State) => setS(prev => fn(prev)), []);

  const sync = useCallback(async () => {
    const { portal, moodle } = await pull(s.links);
    setS(prev => {
      let next = prev;
      if (portal) next = { ...applyPortal(next, portal), links: { ...next.links, portal: { at: Date.now() } } };
      if (moodle) next = { ...applyMoodle(next, moodle), links: { ...next.links, moodle: { at: Date.now() } } };
      return next;
    });
  }, [s.links]);

  const store = useMemo<Store>(() => ({
    s, ready, update, sync,
    signIn: u => setS(prev => ({ ...prev, user: u })),
    signOut: () => { clearToken("moodle"); clearToken("portal"); setS(emptyState()); },
    linkMoodle: async () => {
      const res = await signInMoodle();
      if (!res) return { ok: false }; // student closed the sign-in
      if ("error" in res) return { ok: false, error: res.error };
      await setToken("moodle", res.token);
      const who = res.username ? parseSchoolEmail(res.username) : null;
      setS(prev => ({
        ...prev,
        // First real sign-in also gives us who they are, so the app stops showing the sample student.
        user: prev.user && prev.user.via !== "demo" ? prev.user
          : { name: who?.name || res.name || "Student", id: who?.id || "", email: who?.email || res.username || "", via: "moodle" },
        links: { ...prev.links, moodle: { at: 0 } },
      }));
      return { ok: true };
    },
    linkPortal: async token => {
      await setToken("portal", token);
      setS(prev => ({ ...prev, links: { ...prev.links, portal: { at: 0 } } }));
    },
    linkSample: which => setS(prev => ({ ...prev, links: { ...prev.links, [which]: { at: 0 } } })),
    unlink: which => { clearToken(which); setS(prev => ({ ...prev, onboarded: false, links: { ...prev.links, [which]: null } })); },
    finishOnboarding: async () => {
      const { portal, moodle } = await pull(s.links);
      setS(prev => {
        let next = prev;
        if (portal) next = applyPortal(next, portal);
        if (moodle) next = applyMoodle(next, moodle);
        next = sampleCheckins(next);
        return { ...next, onboarded: true, links: { portal: prev.links.portal && { at: Date.now() }, moodle: prev.links.moodle && { at: Date.now() } } };
      });
    },
    mark: (slotId, day, m) => setS(prev => ({ ...prev, attendance: { ...prev.attendance, [`${slotId}|${day}`]: m } })),
    setPrefs: p => setS(prev => ({ ...prev, prefs: { ...prev.prefs, ...p } })),
  }), [s, ready, update, sync]);

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore outside StoreProvider");
  return v;
}
