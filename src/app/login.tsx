import { useState } from "react";
import { Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useStore } from "../store/store";
import { Icon } from "../ui/Icon";
import { Button } from "../ui/kit";
import { useColors } from "../ui/theme";

const DOMAIN = "miuegypt.edu.eg";

/** name2501857@miuegypt.edu.eg → { name: "Name", id: "2501857" } */
export function parseSchoolEmail(email: string) {
  email = email.trim().toLowerCase();
  if (!email.endsWith("@" + DOMAIN)) return null;
  const local = email.split("@")[0], m = local.match(/^([a-z._-]+?)(\d{5,})$/);
  return { email, id: m ? m[2] : "", name: (m ? m[1] : local).replace(/[._-]+/g, " ").replace(/\b\w/g, ch => ch.toUpperCase()) };
}

export default function Login() {
  const { signIn } = useStore();
  const c = useColors(), insets = useSafeAreaInsets();
  const [email, setEmail] = useState(""), [err, setErr] = useState("");
  // TODO(google-signin): use expo-auth-session's Google provider with hd=miuegypt.edu.eg once OAuth client IDs exist;
  // the backend must verify the ID token's signature, audience and hd claim.
  const demo = () => signIn({ ...parseSchoolEmail(`david2501857@${DOMAIN}`)!, via: "demo" });
  const submit = () => {
    const u = parseSchoolEmail(email);
    if (u) signIn({ ...u, via: "demo" }); else setErr(`Use your school email ending in @${DOMAIN}.`);
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.hero, paddingTop: insets.top + 48, paddingHorizontal: 20 }}>
      <View style={{ maxWidth: 440, width: "100%", alignSelf: "center", gap: 28 }}>
        <View style={{ gap: 12 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <View style={{ width: 30, height: 30, borderRadius: 9, backgroundColor: c.gold, alignItems: "center", justifyContent: "center" }}><Text style={{ fontWeight: "800", color: "#0d1733" }}>Mi</Text></View>
            <Text style={{ color: c.heroInk, fontWeight: "800", fontSize: 22 }}>MiGPA</Text>
          </View>
          <Text style={{ color: c.heroInk, fontSize: 32, fontWeight: "800", letterSpacing: -1, marginTop: 24 }}>Your whole semester in one place.</Text>
          <Text style={{ color: c.heroMuted, fontSize: 15 }}>Timetable, rooms, grades, attendance, deadlines and payments from the MIU portal and Moodle.</Text>
        </View>
        <View style={{ backgroundColor: c.surface, borderRadius: 20, padding: 20, gap: 12 }}>
          <Button label="Continue with Google" kind="plain" onPress={demo} />
          <Text style={{ textAlign: "center", color: c.faint, fontSize: 12, letterSpacing: 1 }}>OR SCHOOL EMAIL</Text>
          <TextInput value={email} onChangeText={setEmail} placeholder={`name2501857@${DOMAIN}`} placeholderTextColor={c.faint} autoCapitalize="none" keyboardType="email-address"
            style={{ backgroundColor: c.surface2, color: c.ink, borderRadius: 12, padding: 12, fontSize: 15 }} onSubmitEditing={submit} />
          <Button label="Continue" onPress={submit} />
          {err ? <Text style={{ color: c.bad, fontSize: 13 }}>{err}</Text> : null}
          <View style={{ flexDirection: "row", gap: 8 }}><Icon name="shield" size={16} color={c.ok} /><Text style={{ flex: 1, color: c.muted, fontSize: 12 }}>MiGPA never asks for your portal or Moodle password. Only @{DOMAIN} accounts can sign in.</Text></View>
        </View>
      </View>
    </View>
  );
}
