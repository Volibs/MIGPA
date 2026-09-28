import { Text, View } from "react-native";
import { courseLetter, gpaSummary, minLetter, SCALES, termGpa } from "../../core/gpa";
import { useStore } from "../../store/store";
import { Card, Chip, Eyebrow, Options, Ring, Screen } from "../../ui/kit";
import { useColors } from "../../ui/theme";

const GOALS = [2.5, 2.75, 3, 3.25, 3.5, 3.75, 4];

export default function Gpa() {
  const { s, setPrefs } = useStore();
  const c = useColors();
  if (!s.profile) return null;
  const sc = s.profile.scale, goal = s.prefs.goal, g = gpaSummary(s.transcript, s.courses, sc, goal);
  const msg = g.need == null ? "All this term's grades are final."
    : g.need > 4 ? `Out of reach this term. Straight A's would bring you to ${g.best.toFixed(2)}.`
    : g.need <= 0 ? `Already secured. Your earned grades reach ${goal.toFixed(2)} whatever happens.`
    : `Average ${g.need.toFixed(2)} across this term's ${g.openCr} credits: around ${minLetter(g.need)} or better in each course.`;
  const stat = (k: string, v: string) => <View><Text style={{ color: c.muted, fontSize: 13 }}>{k}</Text><Text style={{ color: c.ink, fontWeight: "800", fontSize: 16 }}>{v}</Text></View>;
  return (
    <Screen title="GPA" subtitle={`${s.profile.faculty} · ${SCALES[sc].label} scale`}>
      <Card style={{ flexDirection: "row", gap: 16, alignItems: "center" }}>
        <Ring value={g.projected} label="Projected" />
        <View style={{ flex: 1, gap: 8 }}>{stat("Current CGPA", g.cgpa?.toFixed(2) ?? "–")}{stat("Term GPA, projected", g.term?.toFixed(2) ?? "–")}{stat("Credit hours", `${g.prevCr} earned + ${g.termCr} now`)}</View>
      </Card>
      <Card style={{ gap: 6 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" }}>
          <Text style={{ fontSize: 12, fontWeight: "700", letterSpacing: 1, color: c.muted }}>YOUR GOAL</Text>
          <Text style={{ fontSize: 34, fontWeight: "800", color: c.gold }}>{goal.toFixed(2)}</Text>
        </View>
        <Options value={goal} options={GOALS.map(v => [v, v.toFixed(2)] as [number, string])} onChange={v => setPrefs({ goal: v })} />
        <Text style={{ color: c.ink, marginTop: 6 }}>{msg}</Text>
      </Card>
      <Eyebrow>This term</Eyebrow>
      <Card flush>
        {s.courses.map((cr, i) => {
          const l = courseLetter(cr, sc);
          return (
            <View key={cr.id} style={{ flexDirection: "row", paddingVertical: 11, borderBottomWidth: i === s.courses.length - 1 ? 0 : 0.5, borderColor: c.line, alignItems: "center" }}>
              <View style={{ flex: 1 }}><Text style={{ fontWeight: "800", color: c.ink }}>{cr.code}</Text><Text style={{ color: c.muted, fontSize: 12 }}>{cr.name} · {cr.credits} cr</Text></View>
              <Text style={{ width: 70, textAlign: "right", color: c.muted }}>{cr.coursework ? `${cr.coursework[0]}/${cr.coursework[1]}` : "–"}</Text>
              <View style={{ width: 70, alignItems: "flex-end" }}><Text style={{ fontWeight: "800", color: c.ink }}>{l ?? "–"}</Text><Text style={{ fontSize: 11, color: c.muted }}>{cr.final ? "final" : l ? "on track" : ""}</Text></View>
            </View>
          );
        })}
      </Card>
      <Eyebrow>Transcript</Eyebrow>
      <Card flush>
        {[...s.transcript].reverse().map((t, i, a) => (
          <View key={t.term} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 12, borderBottomWidth: i === a.length - 1 ? 0 : 0.5, borderColor: c.line }}>
            <Text style={{ fontWeight: "700", color: c.ink }}>{t.term} <Text style={{ color: c.muted, fontWeight: "500" }}>· {t.courses.reduce((x, y) => x + y.credits, 0)} cr</Text></Text>
            <Chip label={`GPA ${termGpa(t).toFixed(2)}`} />
          </View>
        ))}
      </Card>
    </Screen>
  );
}
