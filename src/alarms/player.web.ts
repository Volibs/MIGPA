import type { Prefs, ToneId } from "../core/types";
import { tone } from "./tones";

/**
 * Web / desktop player. Uses Web Audio so the "Maximum loudness" option can run the tone through a
 * compressor + hard clipper, which keeps it at full scale the whole time.
 */
let ctx: AudioContext | null = null;
let src: AudioBufferSourceNode | null = null;
let gain: GainNode | null = null;
let stopTimer: ReturnType<typeof setTimeout> | null = null;
const buffers: Partial<Record<ToneId, AudioBuffer>> = {};

async function load(id: ToneId) {
  if (buffers[id]) return buffers[id]!;
  const res = await fetch(tone(id).asset as unknown as string);
  const buf = await ctx!.decodeAudioData(await res.arrayBuffer());
  return (buffers[id] = buf);
}

export async function startRinging(id: ToneId, prefs: Prefs, previewSecs?: number) {
  stopRinging();
  if (!prefs.sound) return;
  ctx = ctx ?? new AudioContext();
  await ctx.resume();
  const buffer = await load(id);
  const s = ctx.createBufferSource(); s.buffer = buffer; s.loop = true;
  const g = ctx.createGain();
  let out: AudioNode = g;
  if (prefs.boost) {
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -40; comp.knee.value = 0; comp.ratio.value = 20; comp.attack.value = 0.001; comp.release.value = 0.05;
    const makeup = ctx.createGain(); makeup.gain.value = 6;
    const clip = ctx.createWaveShaper(), curve = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) curve[i] = Math.max(-1, Math.min(1, (i / 511.5 - 1) * 3));
    clip.curve = curve;
    g.connect(comp).connect(makeup).connect(clip);
    out = clip;
  }
  out.connect(ctx.destination);
  const target = prefs.volume / 100, now = ctx.currentTime;
  if (prefs.ramp && !previewSecs) { g.gain.setValueAtTime(target * 0.1, now); g.gain.linearRampToValueAtTime(target, now + 30); }
  else g.gain.setValueAtTime(target, now);
  s.connect(g); s.start();
  src = s; gain = g;
  if (prefs.vibrate && !previewSecs) navigator.vibrate?.([800, 400, 800, 400, 800]);
  if (previewSecs) stopTimer = setTimeout(stopRinging, previewSecs * 1000);
}

export function setRingVolume(pct: number) { if (gain && ctx) gain.gain.setValueAtTime(pct / 100, ctx.currentTime); }

export function stopRinging() {
  if (stopTimer) clearTimeout(stopTimer);
  stopTimer = null;
  try { src?.stop(); } catch {}
  src = null; gain = null;
  navigator.vibrate?.(0);
}
