import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { moodleDemo, portalDemo } from "../connectors/demo";
import { applyMoodle, applyPortal, sampleCheckins } from "../core/sync";
import { emptyState, defaultPrefs, type AttendanceMark, type Prefs, type State, type User } from "../core/types";
import { rescheduleAlarms } from "../alarms/scheduler";

const KEY = "migpa.state.v1";

interface Store {
  s: State;
  ready: boolean;
  signIn(u: User): void;
  signOut(): void;
  link(which: "portal" | "moodle"): void;
  unlink(which: "portal" | "moodle"): void;
  sync(): Promise<void>;
  finishOnboarding(): Promise<void>;
  mark(slotId: string, day: string, m: AttendanceMark): void;
  setPrefs(p: Partial<Prefs>): void;
  update(fn: (s: State) => State): void;
}

const Ctx = createContext<Store | null>(null);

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
    // Real connectors plug in here (connectors/moodle.ts fetchMoodle, connectors/portal.ts fetchPortal).
    // Until the portal endpoints are mapped, a sample student is used.
    setS(prev => {
      let next = prev;
      if (prev.links.portal) next = { ...applyPortal(next, portalDemo()), links: { ...next.links, portal: { at: Date.now() } } };
      if (prev.links.moodle) next = { ...applyMoodle(next, moodleDemo()), links: { ...next.links, moodle: { at: Date.now() } } };
      return next;
    });
  }, []);

  const store = useMemo<Store>(() => ({
    s, ready, update, sync,
    signIn: u => setS(prev => ({ ...prev, user: u })),
    signOut: () => setS(emptyState()),
    link: which => setS(prev => ({ ...prev, links: { ...prev.links, [which]: { at: 0 } } })),
    unlink: which => setS(prev => ({ ...prev, onboarded: false, links: { ...prev.links, [which]: null } })),
    finishOnboarding: async () => {
      setS(prev => {
        let next = prev;
        if (prev.links.portal) next = applyPortal(next, portalDemo());
        if (prev.links.moodle) next = applyMoodle(next, moodleDemo());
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
