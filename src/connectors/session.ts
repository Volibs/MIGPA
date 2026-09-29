import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

/** Raw portal API responses the WebView recorded during the student's own session, kept so the
 * timetable/grades/attendance can be mapped exactly. Not secret on their own, so plain storage is fine. */
const CAPTURE_KEY = "migpa.portalCaptures";
export interface Capture { url: string; body: string; at: number }

export async function saveCaptures(list: Capture[]): Promise<void> {
  try { await AsyncStorage.setItem(CAPTURE_KEY, JSON.stringify(list.slice(-40))); } catch { /* ignore */ }
}
export async function getCaptures(): Promise<Capture[]> {
  try { const r = await AsyncStorage.getItem(CAPTURE_KEY); return r ? JSON.parse(r) as Capture[] : []; } catch { return []; }
}

/**
 * Small key/value store for the tokens the connectors get after the student signs in.
 * On a phone these live in the OS keychain (expo-secure-store); on web they fall back to
 * localStorage. We only ever keep tokens the student's own sign-in produced, never a password.
 */
const web = Platform.OS === "web";

export async function getToken(key: string): Promise<string | null> {
  try {
    if (web) return globalThis.localStorage?.getItem(`migpa.${key}`) ?? null;
    return await SecureStore.getItemAsync(key);
  } catch { return null; }
}

export async function setToken(key: string, value: string): Promise<void> {
  try {
    if (web) globalThis.localStorage?.setItem(`migpa.${key}`, value);
    else await SecureStore.setItemAsync(key, value);
  } catch { /* ignore: the app still works, it just re-asks to sign in */ }
}

export async function clearToken(key: string): Promise<void> {
  try {
    if (web) globalThis.localStorage?.removeItem(`migpa.${key}`);
    else await SecureStore.deleteItemAsync(key);
  } catch { /* ignore */ }
}
