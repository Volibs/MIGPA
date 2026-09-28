import { Text, View } from "react-native";
import { attendanceFor, pendingCheckins, riskTone } from "../../core/schedule";
import { useStore } from "../../store/store";
import { Card, Chip, Screen } from "../../ui/kit";
import { CheckinCard } from "../../ui/parts";
import { useColors } from "../../ui/theme";

export default function Attendance() {
  const { s } = useStore();
  const c = useColors();
  if (!s.profile) return null;
  const p = s.profile;
  return (
    <Screen title="Attendance" subtitle="Up to 25% of a course's classes can be missed. Cancelled classes don't count.">
      {pendingCheckins(s.slots, p, s.attendance).map(x => <CheckinCard key={`${x.slot.id}|${x.day}`} slot={x.slot} day={x.day} />)}
      {s.courses.map(cr => {
        const a = attendanceFor(cr.id, s.slots, p, s.attendance), t = riskTone(a);
        const fill = a.allowed ? Math.min(100, (a.missed / a.allowed) * 100) : 0;
        const cell = (v: number, k: string, color = c.ink) => (
          <View style={{ flex: 1, backgroundColor: c.surface2, borderRadius: 12, paddingVertical: 8, alignItems: "center" }}>
            <Text style={{ fontSize: 18, fontWeight: "800", color }}>{v}</Text><Text style={{ fontSize: 11, color: c.muted }}>{k}</Text></View>
        );
        return (
          <Card key={cr.id} style={{ gap: 10 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 8 }}>
              <View style={{ flex: 1 }}><Text style={{ fontWeight: "800", color: c.ink }}>{cr.code} · {cr.name}</Text><Text style={{ color: c.muted, fontSize: 13 }}>{a.total} classes this term{a.cancelled ? ` · ${a.cancelled} cancelled` : ""}</Text></View>
              <Chip label={`${a.pct.toFixed(1)}% missed`} tone={t} />
            </View>
            <View style={{ height: 8, borderRadius: 99, backgroundColor: c.surface2, overflow: "hidden" }}><View style={{ width: `${fill}%`, height: 8, backgroundColor: c[t] }} /></View>
            <View style={{ flexDirection: "row", gap: 8 }}>{cell(a.attended, "Attended")}{cell(a.missed, "Missed")}{cell(Math.max(0, a.left), "Can still miss", t === "ok" ? c.ink : c[t])}</View>
          </Card>
        );
      })}
    </Screen>
  );
}
