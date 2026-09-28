import type { ColorValue } from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";

type Shape = { p?: string[]; c?: [number, number, number][]; r?: [number, number, number, number, number][] };
const I = {
  home: { p: ["M3 10.5 12 3l9 7.5", "M5 9.5V21h14V9.5", "M10 21v-6h4v6"] },
  calendar: { r: [[3, 4.5, 18, 16.5, 2.5]], p: ["M3 9.5h18M8 2.5v4M16 2.5v4"] },
  tasks: { r: [[3, 3, 18, 18, 5]], p: ["m8 12 3 3 5-6"] },
  target: { c: [[12, 12, 9], [12, 12, 5], [12, 12, 1.2]] },
  attend: { c: [[9, 8, 4]], p: ["M2 21a7 7 0 0 1 14 0", "m16 11 2 2 4-4"] },
  sliders: { p: ["M20 7h-9M14 17H4M4 7h3M20 17h-2"], c: [[9, 7, 2.5], [16, 17, 2.5]] },
  pin: { p: ["M12 21s7-6.1 7-11.5A7 7 0 0 0 5 9.5C5 14.9 12 21 12 21z"], c: [[12, 9.5, 2.5]] },
  clock: { c: [[12, 12, 9]], p: ["M12 7v5l3 2"] },
  alarm: { c: [[12, 13, 8]], p: ["M12 9v4l2.5 2M5 3 2 6M19 3l3 3"] },
  moon: { p: ["M20 14.5A8 8 0 1 1 9.5 4 6.5 6.5 0 0 0 20 14.5z"] },
  car: { p: ["M4 17v-4l2-5h12l2 5v4z", "M4 17h16M6.5 17v2.5M17.5 17v2.5"] },
  bell: { p: ["M6 9a6 6 0 1 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9", "M10 20a2 2 0 0 0 4 0"] },
  volume: { p: ["M4 9v6h4l5 4V5L8 9z", "M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"] },
  file: { p: ["M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z", "M14 3v5h5M9 13h6M9 17h4"] },
  wallet: { r: [[3, 6, 18, 14, 3]], p: ["M3 10h18M16 15h2", "M6 6V5a2 2 0 0 1 2-2h9"] },
  refresh: { p: ["M20 12a8 8 0 1 1-2.3-5.7L20 8", "M20 3v5h-5"] },
  check: { p: ["m5 12.5 4.5 4.5L19 7.5"] },
  shield: { p: ["M12 3 4.5 6v6c0 4.5 3.2 7.8 7.5 9 4.3-1.2 7.5-4.5 7.5-9V6z", "m9 12 2 2 4-4"] },
  book: { p: ["M4 19V5a2 2 0 0 1 2-2h14v14H6a2 2 0 0 0-2 2 2 2 0 0 0 2 2h14", "M8 7h8"] },
  building: { r: [[4, 3, 16, 18, 2]], p: ["M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1M10 21v-3h4v3"] },
  alert: { p: ["M12 3.5 2.5 20h19z", "M12 10v4.5M12 17.2v.3"] },
  play: { p: ["M7 4.5v15l12-7.5z"] },
} satisfies Record<string, Shape>;

export type IconName = keyof typeof I;
export function Icon({ name, size = 20, color }: { name: IconName; size?: number; color: ColorValue }) {
  const sh: Shape = I[name];
  const common = { stroke: color, strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none" };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {sh.r?.map(([x, y, w, h, rx], i) => <Rect key={`r${i}`} x={x} y={y} width={w} height={h} rx={rx} {...common} />)}
      {sh.c?.map(([cx, cy, r], i) => <Circle key={`c${i}`} cx={cx} cy={cy} r={r} {...common} />)}
      {sh.p?.map((d, i) => <Path key={`p${i}`} d={d} {...common} />)}
    </Svg>
  );
}
