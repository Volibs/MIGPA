import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { useCallback, useEffect, useRef, useState } from "react";
import { Modal, Platform, Pressable, Text, View } from "react-native";
import { startRinging, stopRinging } from "../alarms/player";
import { describe } from "../alarms/scheduler";
import { at, clock, fmtDate, hhmm12 } from "../core/dates";
import { alarmEvents, dayPlan, type AlarmEvent } from "../core/schedule";
import type { AttendanceMark } from "../core/types";
import { useStore } from "../store/store";
import { Icon, type IconName } from "./Icon";
import { useColors } from "./theme";

const KIND: Record<AlarmEvent["kind"], [IconName, string]> = {
  class: ["alarm", "Class reminder"], daybefore: ["calendar", "Tomorrow's first class"], wake: ["alarm", "Wake up"], bed: ["moon", "Time for bed"], checkin: ["attend", "Class finished"],
};
const FIRED = "migpa.fired.v1";

let showExternal: ((e: AlarmEvent) => void) | null = null;
/** Open the full-screen alarm now (used by Settings › Test alarm). */
export const previewAlarm = (e: AlarmEvent) => showExternal?.(e);

/**
 * Shows the full-screen alarm and plays the tone on a loop.
 * - Native: when a scheduled alarm fires while the app is open, or when the user taps one.
 * - Web / desktop: an in-app clock checks every 15 s (OS notifications there can't carry custom loud audio).
 */
export function AlarmHost() {
  const { s, mark } = useStore();
  const c = useColors();
  const [cur, setCur] = useState<AlarmEvent | null>(null);
  const fired = useRef<Record<string, number>>({});
  const sRef = useRef(s);
  useEffect(() => { sRef.current = s; }, [s]);

  useEffect(() => { AsyncStorage.getItem(FIRED).then(r => { if (r) fired.current = JSON.parse(r); }).catch(() => {}); }, []);

  const show = useCallback((e: AlarmEvent) => {
    fired.current[e.key] = Date.now();
    AsyncStorage.setItem(FIRED, JSON.stringify(fired.current)).catch(() => {});
    setCur(e);
    const p = sRef.current.prefs;
    if (e.kind === "wake" || e.kind === "class") startRinging(e.kind === "wake" ? p.wakeTone : p.classTone, p).catch(() => {});
  }, []);
  useEffect(() => { showExternal = show; return () => { showExternal = null; }; }, [show]);

  // Find the AlarmEvent behind a notification.
  const fromKey = useCallback((key: string) => {
    const st = sRef.current; if (!st.profile) return null;
    return alarmEvents(new Date(Date.now() - 2 * 864e5), new Date(Date.now() + 2 * 864e5), st.slots, st.profile, st.attendance, st.prefs).find(e => e.key === key) ?? null;
  }, []);

  useEffect(() => {
    if (Platform.OS === "web") return;
    const a = Notifications.addNotificationReceivedListener(n => { const e = fromKey(String(n.request.content.data?.key ?? "")); if (e && !fired.current[e.key]) show(e); });
    const b = Notifications.addNotificationResponseReceivedListener(r => { const e = fromKey(String(r.notification.request.content.data?.key ?? "")); if (e) show(e); });
    return () => { a.remove(); b.remove(); };
  }, [fromKey, show]);

  useEffect(() => {
    const tick = () => {
      const st = sRef.current; if (!st.profile || !st.onboarded) return;
      const now = Date.now();
      const due = alarmEvents(new Date(now - 10 * 6e4), new Date(now), st.slots, st.profile, st.attendance, st.prefs)
        .filter(e => !fired.current[e.key] && !(e.kind === "checkin" && st.attendance[`${e.slot.id}|${e.day}`]));
      if (due.length) { due.forEach(e => (fired.current[e.key] = now)); show(due[due.length - 1]); }
    };
    tick();
    const t = setInterval(tick, 15000);
    return () => clearInterval(t);
  }, [show]);

  const close = (m?: AttendanceMark, snooze?: boolean) => {
    stopRinging();
    if (cur && m) mark(cur.slot.id, cur.day, m);
    if (cur && snooze) { const e = { ...cur, key: `${cur.key}|z${Date.now()}` }; setTimeout(() => show(e), 5 * 6e4); }
    setCur(null);
  };

  if (!cur) return null;
  const course = s.courses.find(x => x.id === cur.slot.courseId);
  const plan = s.profile ? dayPlan(cur.day, s.slots, s.profile, s.attendance, s.prefs) : null;
  const [icon, label] = KIND[cur.kind];
  const big = cur.kind === "wake" || cur.kind === "bed" ? clock(new Date()) : cur.kind === "checkin" ? hhmm12(cur.slot.end) : hhmm12(cur.slot.start);
  const note =
    cur.kind === "class" ? describe(cur, s).body
    : cur.kind === "daybefore" && plan ? `Suggested wake-up ${clock(plan.wake)}. Leave by ${clock(plan.leave)}. In bed by ${clock(plan.bed)} for ${s.prefs.sleep} hours of sleep.`
    : cur.kind === "wake" && plan ? `Your first class starts ${clock(plan.start)}. Leave by ${clock(plan.leave)} (${s.prefs.commute} min drive).`
    : cur.kind === "bed" && plan ? `Sleep now to get ${s.prefs.sleep} hours before your ${clock(plan.wake)} alarm.` : "";
  const txt = { color: c.heroInk, textAlign: "center" as const };

  return (
    <Modal visible animationType="fade" onRequestClose={() => close()} statusBarTranslucent>
      <View style={{ flex: 1, backgroundColor: c.hero, alignItems: "center", justifyContent: "center", padding: 20 }}>
        <View style={{ width: "100%", maxWidth: 420, gap: 14 }}>
          <View style={{ flexDirection: "row", gap: 8, justifyContent: "center", alignItems: "center" }}>
            <Icon name={icon} color={c.gold} />
            <Text style={{ color: c.gold, fontWeight: "800", letterSpacing: 1.2, fontSize: 13, textTransform: "uppercase" }}>{label}</Text>
          </View>
          <Text style={[txt, { fontSize: 64, fontWeight: "800", letterSpacing: -2, fontVariant: ["tabular-nums"] }]}>{big}</Text>
          <Text style={[txt, { fontSize: 20, fontWeight: "800" }]}>{course?.code} · {course?.name}</Text>
          <View style={{ backgroundColor: "rgba(255,255,255,0.07)", borderColor: "rgba(255,255,255,0.12)", borderWidth: 1, borderRadius: 18, padding: 14, gap: 8, alignItems: "center" }}>
            <View style={{ backgroundColor: cur.slot.type === "Lab" ? c.labSoft : c.brandSoft, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 3 }}>
              <Text style={{ color: cur.slot.type === "Lab" ? c.lab : c.brand, fontWeight: "800", fontSize: 13 }}>{cur.slot.type}</Text>
            </View>
            <View style={{ flexDirection: "row", gap: 6, alignItems: "center" }}><Icon name="pin" size={16} color={c.heroInk} /><Text style={[txt, { fontWeight: "600", fontSize: 15 }]}>{cur.slot.room}</Text></View>
            <View style={{ flexDirection: "row", gap: 6, alignItems: "center" }}><Icon name="clock" size={16} color={c.heroInk} /><Text style={[txt, { fontWeight: "600", fontSize: 15 }]}>{fmtDate(at(cur.day, cur.slot.start))} · {hhmm12(cur.slot.start)}–{hhmm12(cur.slot.end)}</Text></View>
          </View>
          {note ? <Text style={{ color: c.heroMuted, textAlign: "center" }}>{note}</Text> : null}
          {cur.kind === "checkin" ? (
            <View style={{ flexDirection: "row", gap: 8 }}>
              <Big label="Attended" bg={c.ok} fg={c.onSem} onPress={() => close("attended")} />
              <Big label="Missed" bg={c.bad} fg={c.onSem} onPress={() => close("missed")} />
              <Big label="Cancelled" bg="rgba(255,255,255,0.12)" fg={c.heroInk} onPress={() => close("cancelled")} />
            </View>
          ) : (
            <View style={{ flexDirection: "row", gap: 10 }}>
              {cur.kind === "wake" || cur.kind === "class" ? <Big label="Snooze 5 min" bg="rgba(255,255,255,0.12)" fg={c.heroInk} onPress={() => close(undefined, true)} /> : null}
              <Big label={cur.kind === "wake" ? "I'm up" : "Got it"} bg={c.brand} fg={c.brandInk} onPress={() => close()} />
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

function Big({ label, bg, fg, onPress }: { label: string; bg: string; fg: string; onPress: () => void }) {
  return <Pressable onPress={onPress} style={({ pressed }) => ({ flex: 1, backgroundColor: bg, opacity: pressed ? 0.85 : 1, borderRadius: 14, paddingVertical: 15, alignItems: "center" })}>
    <Text style={{ color: fg, fontWeight: "800", fontSize: 15 }}>{label}</Text></Pressable>;
}
