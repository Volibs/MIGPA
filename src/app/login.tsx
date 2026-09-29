import { useState } from "react";
import { ActivityIndicator, Pressable, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { parseSchoolEmail, SCHOOL_DOMAIN } from "../core/email";
import { useStore } from "../store/store";
import { Icon } from "../ui/Icon";
import { Button } from "../ui/kit";
import { useColors } from "../ui/theme";
import { Logo } from "../ui/Logo";

export { parseSchoolEmail } from "../core/email";

export default function Login() {
  const { signIn, linkMoodle } = useStore();
  const c = useColors(), insets = useSafeAreaInsets();
  const [email, setEmail] = useState(""), [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  // Real MIU sign-in. Moodle is MIU's Google single sign-on, so this signs you in for real and links
  // Moodle in one step; you just connect the Portal afterwards. Shows the reason if MIU refuses.
  const google = async () => {
    setErr(""); setBusy(true);
    try {
      const r = await linkMoodle();
      if (!r.ok && r.error) setErr(r.error);
      // On success the store sets the real user and the Gate moves us on; a closed sheet just returns here.
    } catch {
      setErr("Couldn't reach MIU sign-in. Check your connection and try again.");
    } finally { setBusy(false); }
  };

  const submit = () => {
    const u = parseSchoolEmail(email);
    if (u) signIn({ ...u, via: "demo" }); else setErr(`Use your school email ending in @${SCHOOL_DOMAIN}.`);
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.hero, paddingTop: insets.top + 48, paddingHorizontal: 20 }}>
      <View style={{ maxWidth: 440, width: "100%", alignSelf: "center", gap: 28 }}>
        <View style={{ gap: 12 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <Logo size={34} />
            <Text style={{ color: c.heroInk, fontWeight: "800", fontSize: 22 }}>MiGPA</Text>
          </View>
          <Text style={{ color: c.heroInk, fontSize: 32, fontWeight: "800", letterSpacing: -1, marginTop: 24 }}>Your whole semester in one place.</Text>
          <Text style={{ color: c.heroMuted, fontSize: 15 }}>Timetable, rooms, grades, attendance, deadlines and payments from the MIU portal and Moodle.</Text>
        </View>
        <View style={{ backgroundColor: c.surface, borderRadius: 20, padding: 20, gap: 12 }}>
          <Button label={busy ? "Opening MIU sign-in…" : "Continue with your MIU account"} onPress={google} disabled={busy} />
          {busy ? <ActivityIndicator color={c.brand} /> : null}
          <Text style={{ textAlign: "center", color: c.faint, fontSize: 12, letterSpacing: 1 }}>OR SCHOOL EMAIL</Text>
          <TextInput value={email} onChangeText={setEmail} placeholder={`name2501857@${SCHOOL_DOMAIN}`} placeholderTextColor={c.faint} autoCapitalize="none" keyboardType="email-address"
            style={{ backgroundColor: c.surface2, color: c.ink, borderRadius: 12, padding: 12, fontSize: 15 }} onSubmitEditing={submit} />
          <Button label="Continue with email" kind="plain" onPress={submit} />
          {err ? <Text style={{ color: c.bad, fontSize: 13 }}>{err}</Text> : null}
          <View style={{ flexDirection: "row", gap: 8 }}><Icon name="shield" size={16} color={c.ok} /><Text style={{ flex: 1, color: c.muted, fontSize: 12 }}>MiGPA never asks for your portal or Moodle password. Only @{SCHOOL_DOMAIN} accounts can sign in.</Text></View>
        </View>
        <Pressable onPress={() => signIn({ ...parseSchoolEmail(`david2501857@${SCHOOL_DOMAIN}`)!, via: "demo" })} style={{ paddingVertical: 4 }}>
          <Text style={{ color: c.heroMuted, fontSize: 13, textAlign: "center" }}>Just exploring? Preview with sample data</Text>
        </Pressable>
      </View>
    </View>
  );
}
