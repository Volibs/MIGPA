import { Pressable, Text, View } from "react-native";
import { at, fmtDate, hhmm12, rel } from "../core/dates";
import type { Slot, Task } from "../core/types";
import { useStore } from "../store/store";
import { Icon } from "./Icon";
import { Chip } from "./kit";
import { useColors } from "./theme";
import { useNow } from "./useNow";

export function CheckinCard({ slot, day }: { slot: Slot; day: string }) {
  const { s, mark } = useStore();
  const c = useColors(), cr = s.courses.find(x => x.id === slot.courseId);
  const btn = (label: string, m: "attended" | "missed" | "cancelled", bg: string, fg: string) => (
    <Pressable onPress={() => mark(slot.id, day, m)} style={{ flex: 1, backgroundColor: bg, borderRadius: 12, paddingVertical: 11, alignItems: "center" }}>
      <Text style={{ color: fg, fontWeight: "700" }}>{label}</Text></Pressable>
  );
  return (
    <View style={{ backgroundColor: c.surface, borderRadius: 20, padding: 16, borderWidth: 1.5, borderColor: c.gold, gap: 4 }}>
      <Text style={{ fontWeight: "800", fontSize: 16, color: c.ink }}>Did you attend {cr?.code} {slot.type.toLowerCase()}?</Text>
      <View style={{ flexDirection: "row", gap: 6, alignItems: "center" }}><Icon name="clock" size={16} color={c.muted} /><Text style={{ color: c.muted, fontSize: 13 }}>{fmtDate(at(day, slot.start))}, {hhmm12(slot.start)} · {slot.room}</Text></View>
      <View style={{ flexDirection: "row", gap: 8, marginTop: 10 }}>
        {btn("Attended", "attended", c.ok, c.onSem)}{btn("Missed", "missed", c.bad, c.onSem)}{btn("Cancelled", "cancelled", c.surface2, c.ink)}
      </View>
    </View>
  );
}

export function TaskRow({ t, last }: { t: Task; last?: boolean }) {
  const { s, update } = useStore();
  const c = useColors(), now = useNow(), cr = s.courses.find(x => x.id === t.courseId), due = +new Date(t.due);
  const toggle = () => update(st => ({ ...st, tasks: st.tasks.map(x => (x.id === t.id ? { ...x, done: !x.done } : x)) }));
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12, borderBottomWidth: last ? 0 : 0.5, borderColor: c.line }}>
      <Pressable onPress={toggle} accessibilityLabel="Mark done" style={{ width: 24, height: 24, borderRadius: 8, borderWidth: 2, borderColor: t.done ? c.ok : c.line, backgroundColor: t.done ? c.ok : "transparent", alignItems: "center", justifyContent: "center" }}>
        {t.done ? <Icon name="check" size={14} color={c.onSem} /> : null}
      </Pressable>
      <View style={{ flex: 1 }}>
        <Text style={{ fontWeight: "700", color: t.done ? c.faint : c.ink, textDecorationLine: t.done ? "line-through" : "none" }}>{t.title}</Text>
        <Text style={{ color: c.muted, fontSize: 13 }}>{[cr?.code, t.kind, fmtDate(new Date(t.due))].filter(Boolean).join(" · ")}</Text>
      </View>
      {!t.done ? <Chip label={rel(due, now)} tone={due < now ? "bad" : due - now < 864e5 ? "warn" : "neutral"} /> : null}
    </View>
  );
}
