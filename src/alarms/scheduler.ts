import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { clock, fmtDate, hhmm12 } from "../core/dates";
import { alarmEvents, dayPlan, type AlarmEvent } from "../core/schedule";
import type { State, ToneId } from "../core/types";
import { TONES, tone } from "./tones";

/**
 * Turns the timetable into real OS alarms so they ring with the app closed.
 *
 * Android: one notification channel per tone, played on the ALARM audio stream (alarm volume, rings in
 * silent mode), max importance, bypasses Do Not Disturb, shown on the lock screen. Channel sounds can't
 * change after creation, so each tone gets its own channel id.
 * iOS: custom sound per notification (≤30 s), "time sensitive" so Focus modes let it through. "Critical"
 * alerts (ring through silent mode at full volume) need Apple's critical-alerts entitlement; request it and
 * switch CRITICAL to true once approved.
 */
const CRITICAL = false;
const HORIZON_DAYS = 7;
const MAX_PENDING = 60; // iOS keeps at most 64 pending local notifications

export const channelFor = (id: ToneId) => `alarm-${id}`;

export async function setupAlarms() {
  if (Platform.OS === "web") return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
  });
  if (Platform.OS === "android") {
    for (const t of TONES) {
      await Notifications.setNotificationChannelAsync(channelFor(t.id), {
        name: `Alarm · ${t.name}`,
        description: "Class and wake-up alarms",
        importance: Notifications.AndroidImportance.MAX,
        sound: t.file,
        audioAttributes: { usage: Notifications.AndroidAudioUsage.ALARM, contentType: Notifications.AndroidAudioContentType.SONIFICATION },
        bypassDnd: true,
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
        enableVibrate: true,
        vibrationPattern: [0, 800, 400, 800, 400, 800],
      });
    }
    await Notifications.setNotificationChannelAsync("reminders", {
      name: "Reminders", importance: Notifications.AndroidImportance.HIGH, sound: "default",
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
    });
  }
}

export async function requestAlarmPermission() {
  if (Platform.OS === "web") return typeof Notification !== "undefined" && (await Notification.requestPermission()) === "granted";
  const r = await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: true, allowBadge: false, allowCriticalAlerts: true } });
  return r.granted;
}

export function describe(e: AlarmEvent, s: State) {
  const c = s.courses.find(x => x.id === e.slot.courseId);
  const code = c?.code ?? "", start = hhmm12(e.slot.start), plan = s.profile ? dayPlan(e.day, s.slots, s.profile, s.attendance, s.prefs) : null;
  switch (e.kind) {
    case "class": return { title: `${code} ${e.slot.type} at ${start}`, body: `${e.slot.room} · starts in ${s.prefs.remindBefore} min` };
    case "daybefore": return { title: `Tomorrow: ${code} ${e.slot.type} at ${start}`, body: `${e.slot.room}. Wake up at ${plan ? clock(plan.wake) : "?"}` };
    case "wake": return { title: `Wake up · ${code} ${e.slot.type} at ${start}`, body: `${e.slot.room}. Leave by ${plan ? clock(plan.leave) : "?"}` };
    case "bed": return { title: "Time for bed", body: `Alarm at ${plan ? clock(plan.wake) : "?"} for ${code} on ${fmtDate(new Date(e.at + 864e5))}` };
    default: return { title: `Did you attend ${code}?`, body: "Tap to check in" };
  }
}

/** Cancel everything and schedule the next week's alarms. Call after every sync or settings change. */
export async function rescheduleAlarms(s: State) {
  if (Platform.OS === "web" || !s.profile) return;
  await Notifications.cancelAllScheduledNotificationsAsync();
  const now = new Date(), to = new Date(+now + HORIZON_DAYS * 864e5);
  const events = alarmEvents(now, to, s.slots, s.profile, s.attendance, s.prefs).slice(0, MAX_PENDING);
  for (const e of events) {
    const loud = e.kind === "wake" || e.kind === "class";
    const t = tone(e.kind === "wake" ? s.prefs.wakeTone : s.prefs.classTone);
    const { title, body } = describe(e, s);
    await Notifications.scheduleNotificationAsync({
      identifier: e.key,
      content: {
        title, body,
        data: { key: e.key, kind: e.kind, slotId: e.slot.id, day: e.day },
        sound: loud && s.prefs.sound ? t.file : "default",
        priority: Notifications.AndroidNotificationPriority.MAX,
        interruptionLevel: loud ? (CRITICAL ? "critical" : "timeSensitive") : "active",
        vibrate: s.prefs.vibrate ? [0, 800, 400, 800] : undefined,
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: e.at, channelId: loud ? channelFor(t.id) : "reminders" },
    });
  }
}
