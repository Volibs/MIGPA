import { Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { setupAlarms } from "../alarms/scheduler";
import { StoreProvider, useStore } from "../store/store";
import { AlarmHost } from "../ui/AlarmHost";
import { useColors } from "../ui/theme";

function Gate() {
  const { s, ready } = useStore();
  const segments = useSegments(), router = useRouter(), c = useColors();

  useEffect(() => { setupAlarms().catch(() => {}); }, []);
  useEffect(() => {
    if (!ready) return;
    const where = segments[0];
    if (!s.user) { if (where !== "login") router.replace("/login"); }
    else if (!s.onboarded) { if (where !== "connect") router.replace("/connect"); }
    else if (where === "login" || where === "connect") router.replace("/");
  }, [ready, s.user, s.onboarded, segments, router]);

  return (
    <>
      <StatusBar style={c.bg === "#f3f5fa" ? "dark" : "light"} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg } }} />
      <AlarmHost />
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <Gate />
      </StoreProvider>
    </SafeAreaProvider>
  );
}
