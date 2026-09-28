import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { ago, at, clock, fmtDate, hhmm12, rel, ymd } from "../../core/dates";
import { gpaSummary } from "../../core/gpa";
import { attendanceFor, nextPlan, pendingCheckins, riskTone, weekNo } from "../../core/schedule";
import { useStore } from "../../store/store";
import { Icon } from "../../ui/Icon";
import { Card, Chip, Eyebrow, Ring, Row, Screen } from "../../ui/kit";
import { CheckinCard, TaskRow } from "../../ui/parts";
import { useColors } from "../../ui/theme";

export default function Today() {
  const { s } = useStore();
  const c = useColors(), router = useRouter();
  const [now, setNow] = useState(new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(t); }, []);
  if (!s.profile) return null;
  const p = s.profile;
  const g = gpaSummary(s.transcript, s.courses, p.scale, s.prefs.goal);
  const pend = pendingCheckins(s.slots, p, s.attendance, now);
  const plan = nextPlan(s.slots, p, s.attendance, s.prefs, now);
  const next = (() => {
    for (let i = 0; i < 8; i++) {
      const d = new Date(now); d.setDate(d.getDate() + i); const k = ymd(d);
      const hit = s.slots.filter(x => x.day === d.getDay() && s.attendance[`${x.id}|${k}`] !== "cancelled" && at(k, x.end) > now).sort((a, b) => a.start.localeCompare(b.start))[0];
      if (hit) return { slot: hit, day: k };
    }
    return null;
  })();
  const due = s.tasks.filter(t => !t.done).sort((a, b) => a.due.localeCompare(b.due)).slice(0, 3);
  const risky = s.courses.map(cr => ({ cr, a: attendanceFor(cr.id, s.slots, p, s.attendance, now) })).filter(x => riskTone(x.a) !== "ok");
  const unpaid = s.payments.filter(x => !x.paid).sort((a, b) => a.due.localeCompare(b.due));
  const h = now.getHours(), hello = h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";

  return (
    <Screen title={`${hello}, ${s.user?.name.split(" ")[0]}`} subtitle={`${p.term} · Week ${weekNo(p)} of ${p.weeks} · ${p.major}`}>
      {pend[0] ? <CheckinCard slot={pend[0].slot} day={pend[0].day} /> : null}

      <Eyebrow>Next class</Eyebrow>
      {next ? (() => {
        const cr = s.courses.find(x => x.id === next.slot.courseId)!, start = at(next.day, next.slot.start), live = start <= now;
        return (
          <Card style={{ flexDirection: "row", gap: 14 }}>
            <View style={{ minWidth: 70, borderRightWidth: 1, borderColor: c.line, justifyContent: "center", alignItems: "center", paddingRight: 12 }}>
              <Text style={{ fontSize: 20, fontWeight: "800", color: c.ink }}>{hhmm12(next.slot.start).split(" ")[0]}</Text>
              <Text style={{ color: c.muted, fontSize: 12 }}>{hhmm12(next.slot.start).split(" ")[1]}</Text>
            </View>
            <View style={{ flex: 1, gap: 5 }}>
              <Text style={{ fontWeight: "800", fontSize: 16, color: c.ink }}>{cr.code} · {cr.name}</Text>
              <View style={{ flexDirection: "row", gap: 6 }}><Chip label={next.slot.type} tone={next.slot.type === "Lab" ? "lab" : "lec"} /><Chip label={live ? "Happening now" : next.day === ymd(now) ? rel(+start, +now) : fmtDate(start)} tone={live ? "ok" : "neutral"} /></View>
              <View style={{ flexDirection: "row", gap: 6, alignItems: "center" }}><Icon name="pin" size={16} color={c.muted} /><Text style={{ color: c.muted }}>{next.slot.room}</Text></View>
            </View>
          </Card>
        );
      })() : <Card><Text style={{ color: c.muted, textAlign: "center" }}>No more classes this week.</Text></Card>}

      {plan && s.prefs.wake ? (
        <Card flush>
          <Text style={{ fontSize: 11, fontWeight: "700", letterSpacing: 0.8, color: c.muted, paddingTop: 12, textTransform: "uppercase" }}>
            {plan.day === ymd(now) ? "Today" : fmtDate(plan.start)} · first class at {clock(plan.start)}
          </Text>
          {plan.bed > now ? <Row icon="moon" title={clock(plan.bed)} sub={`In bed by · ${s.prefs.sleep} h sleep`} /> : null}
          <Row icon="alarm" title={clock(plan.wake)} sub={`Suggested wake-up · ${s.prefs.ready} min to get ready`} />
          <Row icon="car" title={clock(plan.leave)} sub={`Leave home by · ${s.prefs.commute} min drive`} last />
        </Card>
      ) : null}

      <View style={{ backgroundColor: c.hero, borderRadius: 20, padding: 18, flexDirection: "row", gap: 18, alignItems: "center" }}>
        <Ring value={g.projected} label="Projected CGPA" onDark />
        <View style={{ flex: 1, flexDirection: "row", flexWrap: "wrap", rowGap: 10 }}>
          {[["Goal", s.prefs.goal.toFixed(2)], ["Term GPA", g.term?.toFixed(2) ?? "–"], ["Credits earned", String(g.prevCr)], ["Credits now", String(g.termCr)]].map(([k, v]) => (
            <View key={k} style={{ width: "50%" }}><Text style={{ color: c.heroMuted, fontSize: 12 }}>{k}</Text><Text style={{ color: c.heroInk, fontSize: 17, fontWeight: "800" }}>{v}</Text></View>
          ))}
        </View>
      </View>

      <Eyebrow>Attendance</Eyebrow>
      <Card flush>
        {risky.length ? risky.map(({ cr, a }, i) => (
          <Row key={cr.id} icon="alert" iconColor={c[riskTone(a)]} title={`${cr.code} · missed ${a.missed} of ${a.total}`} sub={a.left > 0 ? `${a.left} more absence${a.left > 1 ? "s" : ""} allowed` : "Limit reached. Talk to your advisor."}
            right={<Chip label={`${a.pct.toFixed(0)}%`} tone={riskTone(a)} />} last={i === risky.length - 1} />
        )) : <Row icon="check" iconColor={c.ok} title="All courses are within the 25% limit" last />}
      </Card>

      <Eyebrow action={{ label: "See all", onPress: () => router.navigate("/tasks") }}>Due soon</Eyebrow>
      <Card flush>{due.map((t, i) => <TaskRow key={t.id} t={t} last={i === due.length - 1} />)}</Card>

      {unpaid.length ? <><Eyebrow>Payments</Eyebrow><Card flush>{unpaid.map((x, i) => (
        <Row key={x.title} icon="wallet" title={x.title} sub={`EGP ${x.amount.toLocaleString("en-US")} · due ${fmtDate(new Date(x.due))}`} right={<Chip label={rel(+new Date(x.due))} tone={+new Date(x.due) - +now < 7 * 864e5 ? "warn" : "neutral"} />} last={i === unpaid.length - 1} />
      ))}</Card></> : null}

      {s.materials.length ? <><Eyebrow>New course files</Eyebrow><Card flush>{s.materials.slice(0, 4).map((m, i) => (
        <Row key={m.title} icon="file" title={m.title} sub={`${m.course} · added ${fmtDate(new Date(m.added))}`} last={i === Math.min(3, s.materials.length - 1)} />
      ))}</Card></> : null}

      <Text style={{ textAlign: "center", color: c.faint, fontSize: 11, fontWeight: "600" }}>Portal synced {ago(s.links.portal?.at)} · Moodle synced {ago(s.links.moodle?.at)}</Text>
    </Screen>
  );
}
