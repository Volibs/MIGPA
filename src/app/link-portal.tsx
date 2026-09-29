import { useRouter } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Platform, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PORTAL_URL, READ_TOKEN_JS } from "../connectors/portal";
import { useStore } from "../store/store";
import { Button } from "../ui/kit";
import { useColors } from "../ui/theme";

// react-native-webview has no web build, so only pull it in on a phone.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const rnWebView = Platform.OS === "web" ? null : require("react-native-webview");
const WebView: React.ComponentType<Record<string, unknown>> | null = rnWebView?.WebView ?? null;

/** Shows MIU's real portal sign-in page. When the student signs in, we read the token the portal saves. */
export default function LinkPortal() {
  const { linkPortal } = useStore();
  const c = useColors(), insets = useSafeAreaInsets(), router = useRouter();
  const [loading, setLoading] = useState(true);

  const done = async (token: string) => { await linkPortal(token); router.back(); };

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
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 12 }}>
        <Text style={{ color: c.ink, fontWeight: "800" }}>Sign in to the Student Portal</Text>
        <Text onPress={() => router.back()} style={{ color: c.brand, fontWeight: "700", padding: 4 }}>Cancel</Text>
      </View>
      <View style={{ flex: 1 }}>
        <WebView
          source={{ uri: PORTAL_URL }}
          injectedJavaScript={READ_TOKEN_JS}
          onLoadEnd={() => setLoading(false)}
          onMessage={(e: { nativeEvent: { data: string } }) => {
            try { const d = JSON.parse(e.nativeEvent.data); if (d.token) done(String(d.token)); } catch { /* ignore */ }
          }}
        />
        {loading ? <View style={{ position: "absolute", inset: 0, alignItems: "center", justifyContent: "center", backgroundColor: c.bg }}><ActivityIndicator color={c.brand} /></View> : null}
      </View>
    </View>
  );
}
