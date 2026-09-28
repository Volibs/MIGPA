import { useColorScheme } from "react-native";
import { useStore } from "../store/store";

const light = {
  bg: "#f3f5fa", surface: "#ffffff", surface2: "#eef1f8", ink: "#0d1733", muted: "#5d6886", faint: "#8e98b3", line: "#e2e6f0",
  brand: "#2446d8", brandInk: "#ffffff", brandSoft: "#e7ecff", hero: "#0d1733", hero2: "#1b2a57", heroInk: "#ffffff", heroMuted: "#aeb8d6",
  gold: "#f2a93b", ok: "#13875a", okSoft: "#e1f4ea", warn: "#b86e00", warnSoft: "#fff1d9", bad: "#c9362b", badSoft: "#fde6e3",
  lab: "#0e7c86", labSoft: "#dff3f4", onSem: "#ffffff",
};
const dark: typeof light = {
  ...light,
  bg: "#0a0f1f", surface: "#121a31", surface2: "#19223d", ink: "#e9edf8", muted: "#9aa5c4", faint: "#6f7a99", line: "#232d4a",
  brand: "#6f8cff", brandInk: "#0a0f1f", brandSoft: "#1c2753", hero: "#16204a", hero2: "#22306a",
  ok: "#3fc28a", okSoft: "#10301f", warn: "#f0a93a", warnSoft: "#33260c", bad: "#ff6b5e", badSoft: "#3a1512", lab: "#3cc3cf", labSoft: "#0f3034", onSem: "#08120d",
};
export type Colors = typeof light;

export function useColors(): Colors {
  const system = useColorScheme();
  const { s } = useStore();
  const mode = s.prefs.theme === "system" ? system ?? "light" : s.prefs.theme;
  return mode === "dark" ? dark : light;
}
