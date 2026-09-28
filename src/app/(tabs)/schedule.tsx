import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { at, DAYS, hhmm12, WEEK, weekStart, ymd } from "../../core/dates";
import { weekNo } from "../../core/schedule";
import { useStore } from "../../store/store";
import { Icon } from "../../ui/Icon";
import { Card, Chip, Screen } from "../../ui/kit";
import { useColors } from "../../ui/theme";

export default function Schedule() {
  const { s } = useStore();
  const c = useColors(), now = new Date(), sat = weekStart(now);
  const [day, setDay] = useState(now.getDay() === 5 ? 6 : now.getDay());
  if (!s.profile) return null;
  const dateOf = (d: number) => { const x = new Date(sat); x.setDate(x.getDate() + WEEK.indexOf(d)); return x; };
  const k = ymd(dateOf(day));
  const slots = s.slots.filter(x => x.day === day).sort((a, b) => a.start.localeCompare(b.start));
  return (
    <Screen title="Schedule" subtitle={`Week ${weekNo(s.profile)} of ${s.profile.weeks} · alarm ${s.prefs.remindBefore} min before each class`}>
      <View style={{ flexDirection: "row", gap: 6 }}>
        {WEEK.map(d => (
          <Pressable key={d} onPress={() => setDay(d)} style={{ flex: 1, alignItems: "center", paddingVertical: 8, borderRadius: 14, backgroundColor: d === day ? c.brand : c.surface }}>
            <Text style={{ fontWeight: "700", color: d === day ? c.brandInk : c.muted }}>{DAYS[d]}</Text>
            <Text style={{ fontSize: 11, color: d === day ? c.brandInk : c.muted }}>{dateOf(d).getDate()}</Text>
          </Pressable>
        ))}
      </View>
      {slots.length ? slots.map(sl => {
        const cr = s.courses.find(x => x.id === sl.courseId)!, st = s.attendance[`${sl.id}|${k}`], past = at(k, sl.end) < now;
        return (
          <View key={sl.id} style={{ flexDirection: "row", gap: 12 }}>
            <View style={{ width: 58, alignItems: "flex-end", paddingTop: 14 }}>
              <Text style={{ fontWeight: "800", color: c.ink }}>{hhmm12(sl.start).split(" ")[0]}</Text>
              <Text style={{ fontSize: 12, color: c.muted }}>{hhmm12(sl.start).split(" ")[1]}</Text>
            </View>
            <Card style={{ flex: 1, gap: 6, borderLeftWidth: 4, borderLeftColor: sl.type === "Lab" ? c.lab : c.brand, opacity: past || st === "cancelled" ? 0.55 : 1 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 8 }}>
                <View style={{ flex: 1 }}><Text style={{ fontWeight: "800", color: c.ink }}>{cr.code} · {cr.name}</Text><Text style={{ color: c.muted, fontSize: 13 }}>{cr.instructor}</Text></View>
                <Chip label={sl.type} tone={sl.type === "Lab" ? "lab" : "lec"} />
              </View>
              <View style={{ flexDirection: "row", gap: 6, alignItems: "center" }}><Icon name="pin" size={16} color={c.muted} /><Text style={{ color: c.muted }}>{sl.room}</Text></View>
              <View style={{ flexDirection: "row", gap: 6, alignItems: "center" }}>
                <Icon name="clock" size={16} color={c.muted} /><Text style={{ color: c.muted }}>{hhmm12(sl.start)} – {hhmm12(sl.end)}</Text>
                {st ? <View style={{ marginLeft: "auto" }}><Chip label={st[0].toUpperCase() + st.slice(1)} tone={st === "attended" ? "ok" : st === "missed" ? "bad" : "neutral"} /></View> : null}
              </View>
            </Card>
          </View>
        );
      }) : <Card><Text style={{ color: c.muted, textAlign: "center" }}>No classes on {DAYS[day]}.</Text></Card>}
    </Screen>
  );
}
