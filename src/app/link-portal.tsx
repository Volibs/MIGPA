import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import { ActivityIndicator, Platform, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PORTAL_URL, READ_TOKEN_JS } from "../connectors/portal";
import { saveCaptures, type Capture } from "../connectors/session";
import { useStore } from "../store/store";
import { Button } from "../ui/kit";
import { useColors } from "../ui/theme";

// react-native-webview has no web build, so only pull it in on a phone.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const rnWebView = Platform.OS === "web" ? null : require("react-native-webview");
const WebView: React.ComponentType<Record<string, unknown>> | null = rnWebView?.WebView ?? null;

/**
 * Shows MIU's real portal sign-in page. The student signs in with their school Google account; MiGPA
 * reads the token the portal saves and records the portal's own data calls as the student opens their
 * Schedule, Grades and Attendance, so those become real. No password is seen.
 */
export default function LinkPortal() {
  const { linkPortal } = useStore();
  const c = useColors(), insets = useSafeAreaInsets(), router = useRouter();
  const [loading, setLoading] = useState(true);
  const [signedIn, setSignedIn] = useState(false);
  const token = useRef<string | null>(null);
  const captures = useRef<Capture[]>([]);

  const finish = async () => {
    if (token.current) await linkPortal(token.current);
    if (captures.current.length) await saveCaptures(captures.current);
    router.back();
  };

  const onMessage = (e: { nativeEvent: { data: string } }) => {
    try {
      const d = JSON.parse(e.nativeEvent.data);
      if (d.type === "token" && d.token) { token.current = String(d.token); setSignedIn(true); }
      else if (d.type === "capture" && d.url) captures.current.push({ url: String(d.url), body: String(d.body ?? ""), at: Date.now() });
    } catch { /* ignore */ }
  };

  if (!WebView) {
    return (
      <View style={{ flex: 1, backgroundColor: c.bg, paddingTop: insets.top + 40, paddingHorizontal: 20, gap: 14 }}>
        <Text style={{ color: c.ink, fontWeight: "800", fontSize: 20 }}>Open MiGPA on your phone to connect the portal</Text>
        <Text style={{ color: c.muted }}>Signing in to the Student Portal works in the phone app. On the web you can preview MiGPA with sample data.</Text>
        <Button label="Back" onPress={() => router.back()} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: c.bg, paddingTop: insets.top }}>
      <View style={{ paddingHorizontal: 14, paddingVertical: 10, gap: 6, borderBottomWidth: 1, borderBottomColor: c.line }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <Text style={{ color: c.ink, fontWeight: "800" }}>{signedIn ? "Signed in" : "Sign in to the Student Portal"}</Text>
          <Text onPress={() => router.back()} style={{ color: c.brand, fontWeight: "700", padding: 4 }}>Cancel</Text>
        </View>
        {signedIn ? <Text style={{ color: c.muted, fontSize: 13 }}>Open your Schedule, Grades and Attendance once, then tap Done so MiGPA can load them.</Text> : null}
      </View>
      <View style={{ flex: 1 }}>
        <WebView
          source={{ uri: PORTAL_URL }}
          injectedJavaScript={READ_TOKEN_JS}
          onLoadEnd={() => setLoading(false)}
          onMessage={onMessage}
        />
        {loading ? <View style={{ position: "absolute", inset: 0, alignItems: "center", justifyContent: "center", backgroundColor: c.bg }}><ActivityIndicator color={c.brand} /></View> : null}
      </View>
      {signedIn ? <View style={{ padding: 14, paddingBottom: insets.bottom + 14 }}><Button label="Done" onPress={finish} /></View> : null}
    </View>
  );
}
