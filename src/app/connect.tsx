import { useRouter } from "expo-router";
import { useState } from "react";
import { Platform, Pressable, Text, View } from "react-native";
import { requestAlarmPermission } from "../alarms/scheduler";
import { useStore } from "../store/store";
import { Icon } from "../ui/Icon";
import { Button, Card, Screen } from "../ui/kit";
import { useColors } from "../ui/theme";

/**
 * One-time connect step. Moodle opens MIU's real sign-in; the Portal opens MIU's real page in a WebView.
 * Neither ever sees a password. A "sample data" option lets the web preview run without an account.
 */
export default function Connect() {
  const { s, linkMoodle, linkSample, finishOnboarding } = useStore();
  const c = useColors(), router = useRouter();
  const [busy, setBusy] = useState<"portal" | "moodle" | null>(null);
  const [err, setErr] = useState("");

  const connect = async (k: "portal" | "moodle") => {
    setBusy(k); setErr("");
    try {
      if (k === "moodle") {
        const r = await linkMoodle();
        if (!r.ok && r.error) setErr(r.error);
      } else router.push("/link-portal");
    } catch {
      setErr("Couldn't reach MIU sign-in. Check your connection and try again.");
    } finally { setBusy(null); }
  };

  const step = (k: "portal" | "moodle", icon: "building" | "book", title: string, what: string) => {
    const done = !!s.links[k];
    return (
      <Card style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
        <View style={{ width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: done ? c.okSoft : c.brandSoft }}>
          <Icon name={done ? "check" : icon} color={done ? c.ok : c.brand} />
        </View>
        <View style={{ flex: 1 }}><Text style={{ fontWeight: "800", color: c.ink }}>{title}</Text><Text style={{ color: c.muted, fontSize: 13 }}>{what}</Text></View>
        {done ? <Text style={{ color: c.ok, fontWeight: "700" }}>Connected</Text> : <Button label={busy === k ? "Opening…" : "Connect"} onPress={() => connect(k)} />}
      </Card>
    );
  };

  return (
    <Screen title={`Hi ${s.user?.name.split(" ")[0] ?? ""}, let's bring your MIU accounts in.`} subtitle="Sign in to each once, on MIU's own pages. MiGPA never sees your password.">
      {step("portal", "building", "Student Portal", "Timetable, rooms, credit hours, grades, payments")}
      {step("moodle", "book", "Moodle", "Assignments, quizzes, coursework marks, files")}
      {err ? <Text style={{ color: c.bad, fontSize: 13, paddingHorizontal: 4 }}>{err}</Text> : null}
      <Button label="Continue" disabled={!s.links.portal || !s.links.moodle} onPress={async () => { await requestAlarmPermission().catch(() => false); await finishOnboarding(); }} />
      <Pressable onPress={() => { linkSample("portal"); linkSample("moodle"); }} style={{ paddingVertical: 8 }}>
        <Text style={{ color: c.muted, fontSize: 13, textAlign: "center" }}>
          {Platform.OS === "web" ? "Preview with sample data" : "Just exploring? Load sample data instead"}
        </Text>
      </Pressable>
    </Screen>
  );
}
