import type { ReactNode } from "react";
import { Pressable, ScrollView, StyleSheet, Switch, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle } from "react-native-svg";
import { Icon, type IconName } from "./Icon";
import { useColors } from "./theme";

export function Screen({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  const c = useColors(), insets = useSafeAreaInsets();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.bg }} contentContainerStyle={{ padding: 16, paddingTop: insets.top + 12, paddingBottom: 40, gap: 14, maxWidth: 560, width: "100%", alignSelf: "center" }}>
      <View>
        <Text style={{ fontSize: 26, fontWeight: "800", color: c.ink, letterSpacing: -0.6 }}>{title}</Text>
        {subtitle ? <Text style={{ fontSize: 14, fontWeight: "600", color: c.muted, marginTop: 2 }}>{subtitle}</Text> : null}
      </View>
      {children}
    </ScrollView>
  );
}

export function Card({ children, flush, style }: { children: ReactNode; flush?: boolean; style?: StyleProp<ViewStyle> }) {
  const c = useColors();
  return <View style={[{ backgroundColor: c.surface, borderRadius: 20, padding: flush ? 0 : 16, paddingHorizontal: 16, shadowColor: "#0d1733", shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 1 }, style]}>{children}</View>;
}

export function Eyebrow({ children, action }: { children: string; action?: { label: string; onPress: () => void } }) {
  const c = useColors();
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 8, marginBottom: -4 }}>
      <Text style={{ fontSize: 12, fontWeight: "700", letterSpacing: 1, textTransform: "uppercase", color: c.muted }}>{children}</Text>
      {action ? <Pressable onPress={action.onPress}><Text style={{ color: c.brand, fontWeight: "700", fontSize: 12 }}>{action.label}</Text></Pressable> : null}
    </View>
  );
}

export function Row({ icon, iconColor, title, sub, right, last, onPress }: { icon?: IconName; iconColor?: string; title: ReactNode; sub?: ReactNode; right?: ReactNode; last?: boolean; onPress?: () => void }) {
  const c = useColors();
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12, borderBottomWidth: last ? 0 : StyleSheet.hairlineWidth, borderColor: c.line }}>
      {icon ? <View style={{ width: 38, height: 38, borderRadius: 11, backgroundColor: c.surface2, alignItems: "center", justifyContent: "center" }}><Icon name={icon} color={iconColor ?? c.muted} /></View> : null}
      <View style={{ flex: 1, minWidth: 0 }}>
        {typeof title === "string" ? <Text style={{ fontWeight: "700", color: c.ink, fontSize: 15 }}>{title}</Text> : title}
        {sub ? (typeof sub === "string" ? <Text style={{ fontSize: 13, color: c.muted, marginTop: 1 }}>{sub}</Text> : sub) : null}
      </View>
      {right}
    </Pressable>
  );
}

type ChipTone = "neutral" | "lec" | "lab" | "ok" | "warn" | "bad";
export function Chip({ label, tone = "neutral" }: { label: string; tone?: ChipTone }) {
  const c = useColors();
  const map: Record<ChipTone, [string, string]> = {
    neutral: [c.surface2, c.muted], lec: [c.brandSoft, c.brand], lab: [c.labSoft, c.lab], ok: [c.okSoft, c.ok], warn: [c.warnSoft, c.warn], bad: [c.badSoft, c.bad],
  };
  const [bg, fg] = map[tone];
  return <View style={{ backgroundColor: bg, borderRadius: 99, paddingHorizontal: 9, paddingVertical: 3, alignSelf: "flex-start" }}><Text style={{ color: fg, fontSize: 12, fontWeight: "700" }}>{label}</Text></View>;
}

export function Button({ label, onPress, kind = "primary", icon, disabled }: { label: string; onPress: () => void; kind?: "primary" | "plain" | "danger"; icon?: IconName; disabled?: boolean }) {
  const c = useColors();
  const bg = kind === "primary" ? c.brand : kind === "danger" ? c.badSoft : c.surface2;
  const fg = kind === "primary" ? c.brandInk : kind === "danger" ? c.bad : c.ink;
  return (
    <Pressable onPress={onPress} disabled={disabled} style={({ pressed }) => ({ backgroundColor: bg, opacity: disabled ? 0.5 : pressed ? 0.85 : 1, borderRadius: 12, paddingVertical: 13, paddingHorizontal: 16, flexDirection: "row", gap: 8, alignItems: "center", justifyContent: "center" })}>
      {icon ? <Icon name={icon} color={fg} size={18} /> : null}
      <Text style={{ color: fg, fontWeight: "700", fontSize: 15 }}>{label}</Text>
    </Pressable>
  );
}

export function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  const c = useColors();
  return <Switch value={value} onValueChange={onChange} trackColor={{ true: c.ok, false: c.line }} thumbColor="#ffffff" />;
}

/** Row of small option pills, used instead of a dropdown so every choice is one tap away. */
export function Options<T extends string | number>({ value, options, onChange }: { value: T; options: [T, string][]; onChange: (v: T) => void }) {
  const c = useColors();
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
      {options.map(([v, l]) => {
        const on = v === value;
        return <Pressable key={String(v)} onPress={() => onChange(v)} style={{ paddingHorizontal: 11, paddingVertical: 7, borderRadius: 10, backgroundColor: on ? c.brand : c.surface2 }}>
          <Text style={{ color: on ? c.brandInk : c.ink, fontWeight: "700", fontSize: 13 }}>{l}</Text></Pressable>;
      })}
    </View>
  );
}

export function Ring({ value, label, onDark }: { value: number | null; label: string; onDark?: boolean }) {
  const c = useColors(), r = 48, C = 2 * Math.PI * r, f = value == null ? 0 : Math.max(0, Math.min(1, value / 4));
  return (
    <View style={{ width: 112, height: 112 }}>
      <Svg width={112} height={112} viewBox="0 0 112 112" style={{ transform: [{ rotate: "-90deg" }] }}>
        <Circle cx={56} cy={56} r={r} stroke={onDark ? "rgba(255,255,255,0.14)" : c.surface2} strokeWidth={10} fill="none" />
        <Circle cx={56} cy={56} r={r} stroke={c.gold} strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray={`${C * f} ${C}`} />
      </Svg>
      <View style={[StyleSheet.absoluteFill, { alignItems: "center", justifyContent: "center" }]}>
        <Text style={{ fontSize: 28, fontWeight: "800", color: onDark ? c.heroInk : c.ink, fontVariant: ["tabular-nums"] }}>{value == null ? "–" : value.toFixed(2)}</Text>
        <Text style={{ fontSize: 11, color: onDark ? c.heroMuted : c.muted }}>{label}</Text>
      </View>
    </View>
  );
}
