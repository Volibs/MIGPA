import { Text, View } from "react-native";
import { requestAlarmPermission } from "../alarms/scheduler";
import { useStore } from "../store/store";
import { Icon } from "../ui/Icon";
import { Button, Card, Screen } from "../ui/kit";
import { useColors } from "../ui/theme";

/**
 * One-time connect step. In the finished app each "Connect" opens MIU's real sign-in page in an in-app
 * browser (Moodle: connectors/moodle.ts launchUrl; Portal: WebView session). For now it links a sample student.
 */
export default function Connect() {
  const { s, link, finishOnboarding } = useStore();
  const c = useColors();
  const step = (k: "portal" | "moodle", icon: "building" | "book", title: string, what: string) => {
    const done = !!s.links[k];
    return (
      <Card style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
        <View style={{ width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: done ? c.okSoft : c.brandSoft }}>
          <Icon name={done ? "check" : icon} color={done ? c.ok : c.brand} />
        </View>
        <View style={{ flex: 1 }}><Text style={{ fontWeight: "800", color: c.ink }}>{title}</Text><Text style={{ color: c.muted, fontSize: 13 }}>{what}</Text></View>
        {done ? <Text style={{ color: c.ok, fontWeight: "700" }}>Connected</Text> : <Button label="Connect" onPress={() => link(k)} />}
      </Card>
    );
  };
  return (
    <Screen title={`Hi ${s.user?.name.split(" ")[0] ?? ""}, let's bring your MIU accounts in.`} subtitle="Sign in to each once. After that MiGPA keeps everything up to date by itself.">
      {step("portal", "building", "Student Portal", "Timetable, rooms, credit hours, grades, payments")}
      {step("moodle", "book", "Moodle", "Assignments, quizzes, coursework marks, files")}
      <Text style={{ color: c.muted, fontSize: 13 }}>Preview build: connecting loads a sample student.</Text>
      <Button label="Continue" disabled={!s.links.portal || !s.links.moodle} onPress={async () => { await requestAlarmPermission().catch(() => false); await finishOnboarding(); }} />
    </Screen>
  );
}
