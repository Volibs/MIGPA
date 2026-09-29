import Svg, { Circle, Defs, LinearGradient, Polyline, Rect, Stop } from "react-native-svg";

/**
 * MiGPA mark: a gold chart-line that traces an "M" rising to the right (grades trending up), with a
 * detached dot completing "Mi". Matches the app icon in assets/. `tile` draws the rounded navy
 * background; leave it off to place the gold mark on your own surface.
 */
export function Logo({ size = 32, tile = true }: { size?: number; tile?: boolean }) {
  const r = size * 0.225;
  const inset = tile ? size * 0.2 : size * 0.06;
  const m = size - inset * 2;
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <Defs>
        <LinearGradient id="lg-bg" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#16223f" />
          <Stop offset="1" stopColor="#0d1733" />
        </LinearGradient>
        <LinearGradient id="lg-gold" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#ffca5f" />
          <Stop offset="1" stopColor="#f2a93b" />
        </LinearGradient>
      </Defs>
      {tile ? <Rect x={0} y={0} width={size} height={size} rx={r} ry={r} fill="url(#lg-bg)" /> : null}
      <Svg x={inset} y={inset} width={m} height={m} viewBox="0 0 100 100">
        <Polyline points="20,79 31,24 50,54 69,18 80,79" fill="none" stroke="url(#lg-gold)" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
        <Circle cx={86.5} cy={17} r={6.6} fill="url(#lg-gold)" />
      </Svg>
    </Svg>
  );
}
