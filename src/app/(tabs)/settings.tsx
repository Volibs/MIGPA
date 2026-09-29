import { useEffect, useState } from "react";
import { Platform, Pressable, Share, Text, View } from "react-native";
import { startRinging, stopRinging } from "../../alarms/player";
import { requestAlarmPermission } from "../../alarms/scheduler";
import { getCaptures } from "../../connectors/session";
import { TONES } from "../../alarms/tones";
import { ago, clock, fmtDate } from "../../core/dates";
import { alarmEvents, nextPlan } from "../../core/schedule";
import type { Prefs, ToneId } from "../../core/types";
import { useStore } from "../../store/store";
import { previewAlarm } from "../../ui/AlarmHost";
import { Icon } from "../../ui/Icon";
import { Button, Card, Chip, Eyebrow, Options, Row, Screen, Toggle } from "../../ui/kit";
import { useColors } from "../../ui/theme";
import { useNow } from "../../ui/useNow";

const mins = (m: number) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60}` : ""}`);

export default function Settings() {
  const { s, setPrefs, sync, unlink, signOut } = useStore();
  const c = useColors(), now = useNow();
  const [captures, setCaptures] = useState(0);
  useEffect(() => { getCaptures().then(x => setCaptures(x.length)); }, [s.links.portal]);
  const sendCapture = async () => {
    const x = await getCaptures();
    if (x.length) await Share.share({ message: JSON.stringify(x) }).catch(() => {});
  };
  if (!s.profile || !s.user) return null;
  const pr = s.prefs, p = s.profile, plan = nextPlan(s.slots, p, s.attendance, pr, new Date(now));
  const set = <K extends keyof Prefs>(k: K) => (v: Prefs[K]) => setPrefs({ [k]: v } as Partial<Prefs>);
  const upcoming = alarmEvents(new Date(now), new Date(now + 3 * 864e5), s.slots, p, s.attendance, pr).filter(e => e.kind !== "checkin").slice(0, 6);
  const KIND = { class: "Class reminder", daybefore: "Day before", wake: "Wake up", bed: "Bedtime", checkin: "" } as const;

  const tonePicker = (key: "wakeTone" | "classTone") => (
    <View style={{ gap: 6, marginTop: 8 }}>
      {TONES.map(t => {
        const on = pr[key] === t.id;
        return (
          <Pressable key={t.id} onPress={() => { set(key)(t.id as ToneId); startRinging(t.id, { ...pr, [key]: t.id }, 3); }}
            style={{ flexDirection: "row", alignItems: "center", gap: 10, padding: 10, borderRadius: 12, backgroundColor: on ? c.brandSoft : c.surface2 }}>
            <Icon name={on ? "check" : "play"} size={16} color={on ? c.brand : c.muted} />
            <View style={{ flex: 1 }}><Text style={{ fontWeight: "700", color: c.ink }}>{t.name}</Text><Text style={{ fontSize: 12, color: c.muted }}>{t.note}</Text></View>
          </Pressable>
        );
      })}
    </View>
  );

  return (
    <Screen title="Settings">
      <Card style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
        <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: c.brand, alignItems: "center", justifyContent: "center" }}><Text style={{ color: c.brandInk, fontWeight: "800", fontSize: 18 }}>{s.user.name[0]}</Text></View>
        <View style={{ flex: 1 }}><Text style={{ fontWeight: "800", fontSize: 17, color: c.ink }}>{s.user.name}</Text><Text style={{ color: c.muted, fontSize: 13 }}>{s.user.id} · {p.major}</Text><Text style={{ color: c.muted, fontSize: 13 }}>{p.faculty} · Advisor {p.advisor}</Text></View>
      </Card>

      <Eyebrow>Class alarms</Eyebrow>
      <Card flush>
        <Row icon="bell" title="Before each lecture and lab" sub={<><Text style={{ color: c.muted, fontSize: 13 }}>Full-screen alarm with the room, start time and type</Text>
          <Options value={pr.remindBefore} options={[5, 10, 15, 20, 30].map(m => [m, `${m} min`] as [number, string])} onChange={set("remindBefore")} /></>} />
        <Row icon="calendar" title="A day before my first class" sub="24 h before each day's first class" right={<Toggle value={pr.dayBefore} onChange={set("dayBefore")} />} />
        <Row icon="attend" title="Check-in after class" sub="Asks Attended, Missed or Cancelled" right={<Chip label="On" tone="ok" />} last />
      </Card>

      <Eyebrow>Wake-up alarm</Eyebrow>
      <Card flush>
        <Row icon="alarm" title="Suggested wake-up alarm" sub="From your first class, drive and sleep goal" right={<Toggle value={pr.wake} onChange={set("wake")} />} last={!pr.wake} />
        {pr.wake ? <>
          <Row icon="car" title="Drive to campus" sub={<Options value={pr.commute} options={[15, 20, 30, 45, 60, 75, 90, 120].map(m => [m, mins(m)] as [number, string])} onChange={set("commute")} />} />
          <Row icon="clock" title="Getting ready" sub={<Options value={pr.ready} options={[15, 30, 45, 60, 90].map(m => [m, mins(m)] as [number, string])} onChange={set("ready")} />} />
          <Row icon="moon" title="Sleep goal" sub={<Options value={pr.sleep} options={[6, 7, 7.5, 8, 9].map(h => [h, `${h} h`] as [number, string])} onChange={set("sleep")} />} />
          <Row icon="moon" title="Bedtime reminder" right={<Toggle value={pr.bedtime} onChange={set("bedtime")} />} last={!plan} />
          {plan ? <View style={{ backgroundColor: c.surface2, borderRadius: 12, padding: 12, marginBottom: 14 }}>
            <Text style={{ color: c.muted, fontSize: 13 }}>{fmtDate(plan.start)}: first class {clock(plan.start)} − {pr.commute} min drive − {pr.ready} min ready = <Text style={{ fontWeight: "800", color: c.ink }}>wake {clock(plan.wake)}</Text>. In bed by <Text style={{ fontWeight: "800", color: c.ink }}>{clock(plan.bed)}</Text> for {pr.sleep} h.</Text>
          </View> : null}
        </> : null}
      </Card>

      <Eyebrow>Sound</Eyebrow>
      <Card flush>
        <Row icon="volume" title="Alarm sound" right={<Toggle value={pr.sound} onChange={set("sound")} />} last={!pr.sound} />
        {pr.sound ? <>
          <Row icon="alarm" title="Wake-up tone" sub={tonePicker("wakeTone")} />
          <Row icon="bell" title="Class tone" sub={tonePicker("classTone")} />
          <Row icon="volume" title={`Volume · ${pr.volume}%`} sub={<Options value={pr.volume} options={[25, 50, 75, 100].map(v => [v, `${v}%`] as [number, string])} onChange={v => { set("volume")(v); startRinging(pr.wakeTone, { ...pr, volume: v }, 2); }} />} />
          <Row icon="volume" title="Maximum loudness" sub={Platform.OS === "web" ? "Compresses the tone so it plays at full power the whole time" : "Plays on the alarm channel at full alarm volume, even in silent mode"} right={<Toggle value={pr.boost} onChange={set("boost")} />} />
          <Row icon="alarm" title="Gradually get louder" sub="Starts quiet, full volume after 30 s" right={<Toggle value={pr.ramp} onChange={set("ramp")} />} />
          <Row icon="attend" title="Vibrate" right={<Toggle value={pr.vibrate} onChange={set("vibrate")} />} last />
        </> : null}
      </Card>

      <Eyebrow>Coming up</Eyebrow>
      <Card flush>
        {upcoming.map(e => {
          const cr = s.courses.find(x => x.id === e.slot.courseId);
          return <Row key={e.key} icon={e.kind === "bed" ? "moon" : e.kind === "daybefore" ? "calendar" : "alarm"} title={`${fmtDate(new Date(e.at))}, ${clock(new Date(e.at))}`} sub={`${KIND[e.kind]} · ${cr?.code} ${e.slot.type.toLowerCase()}`} />;
        })}
        <View style={{ paddingVertical: 12, gap: 8 }}>
          <Button label="Test an alarm" kind="plain" icon="alarm" onPress={() => plan && previewAlarm({ key: `test|${Date.now()}`, kind: "wake", at: Date.now(), slot: plan.first, day: plan.day })} />
          <Button label="Allow alarms on this device" kind="plain" icon="bell" onPress={() => { requestAlarmPermission(); stopRinging(); }} />
        </View>
      </Card>

      <Eyebrow>Appearance</Eyebrow>
      <Card><Options value={pr.theme} options={[["system", "System"], ["light", "Light"], ["dark", "Dark"]]} onChange={set("theme")} /></Card>

      <Eyebrow>MIU accounts</Eyebrow>
      <Card flush>
        {(["portal", "moodle"] as const).map(k => (
          <Row key={k} icon={k === "portal" ? "building" : "book"} title={k === "portal" ? "Student Portal" : "Moodle"} sub={s.links[k] ? `Synced ${ago(s.links[k]?.at)}` : "Not connected"}
            right={s.links[k] ? <Pressable onPress={() => unlink(k)}><Text style={{ color: c.bad, fontWeight: "700" }}>Disconnect</Text></Pressable> : null} />
        ))}
        <View style={{ paddingVertical: 12 }}><Button label="Sync now" kind="plain" icon="refresh" onPress={sync} /></View>
      </Card>

      {captures > 0 ? <Card>
        <Row icon="building" title="Finish portal setup" sub="Send the schedule and grades MiGPA recorded so real portal data can be switched on" last />
        <View style={{ paddingTop: 10 }}><Button label="Send portal data" kind="plain" icon="refresh" onPress={sendCapture} /></View>
      </Card> : null}

      <Button label="Sign out" kind="danger" onPress={signOut} />
    </Screen>
  );
}
