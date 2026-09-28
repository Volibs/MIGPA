import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from "expo-audio";
import { Vibration } from "react-native";
import type { Prefs, ToneId } from "../core/types";
import { tone } from "./tones";

/**
 * Plays an alarm tone on a loop while the alarm screen is showing (Android, iOS).
 * Plays even with the ring/silent switch on, and stops other audio.
 * The files are already mastered at full scale ("Blast" is ~0 dBFS RMS), so volume 100% is the device's max.
 */
let player: AudioPlayer | null = null;
let rampTimer: ReturnType<typeof setInterval> | null = null;
let stopTimer: ReturnType<typeof setTimeout> | null = null;

export async function startRinging(id: ToneId, prefs: Prefs, previewSecs?: number) {
  stopRinging();
  if (!prefs.sound) return;
  await setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: "doNotMix" }).catch(() => {});
  const p = createAudioPlayer(tone(id).asset);
  player = p;
  p.loop = true;
  const target = prefs.volume / 100;
  if (prefs.ramp && !previewSecs) {
    let v = target * 0.1;
    p.volume = v;
    rampTimer = setInterval(() => { v = Math.min(target, v + target * 0.03); p.volume = v; if (v >= target && rampTimer) clearInterval(rampTimer); }, 1000);
  } else p.volume = target;
  p.play();
  if (prefs.vibrate && !previewSecs) Vibration.vibrate([0, 800, 400], true);
  if (previewSecs) stopTimer = setTimeout(stopRinging, previewSecs * 1000);
}

export function setRingVolume(pct: number) { if (player) player.volume = pct / 100; }

export function stopRinging() {
  if (rampTimer) clearInterval(rampTimer);
  if (stopTimer) clearTimeout(stopTimer);
  rampTimer = stopTimer = null;
  Vibration.cancel();
  if (player) { try { player.pause(); player.remove(); } catch {} player = null; }
}
