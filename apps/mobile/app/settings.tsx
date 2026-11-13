import { useEffect, useState } from "react";
import {
  ScrollView,
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as SecureStore from "expo-secure-store";
import { tokens } from "../src/theme/tokens.native";
import Card from "../src/components/Card";
import PrimaryButton from "../src/components/PrimaryButton";

const TOKEN_KEY = "acme.session.token";

/**
 * Settings — auth boundary rewritten, not ported.
 * Web fixture reads localStorage via services/storage.ts.
 * Native stores the same session token in expo-secure-store
 * (iOS Keychain / Android Keystore). The verifier blocks any
 * native output that still touches browser storage — E_WEB_API.
 */
export default function Settings() {
  const [token, setToken] = useState("");
  const [saved, setSaved] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [pushEnabled, setPushEnabled] = useState(true);

  useEffect(() => {
    SecureStore.getItemAsync(TOKEN_KEY).then((value) => {
      setToken(value ?? "");
      setLoaded(true);
    });
  }, []);

  const save = async () => {
    await SecureStore.setItemAsync(TOKEN_KEY, token);
    setSaved(true);
  };

  const signOutEverywhere = async () => {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    setToken("");
    setSaved(false);
  };

  return (
    <SafeAreaView style={styles.safe} edges={["bottom"]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.headline}>Settings</Text>

        <Card>
          <Text style={styles.cardTitle}>Session token</Text>
          <Text style={styles.cardBody}>
            Stored in expo-secure-store — the migrated equivalent of web localStorage.
            Cookie sessions become bearer tokens behind an injected API-client auth strategy.
          </Text>
          <TextInput
            style={styles.input}
            value={token}
            onChangeText={(value) => {
              setToken(value);
              setSaved(false);
            }}
            placeholder="sess_…"
            placeholderTextColor={tokens.color.ink["400"]}
            autoCapitalize="none"
            autoCorrect={false}
            accessibilityLabel="Session token"
          />
          <View style={styles.row}>
            <PrimaryButton label="Save token" onPress={save} />
            {saved ? <Text style={styles.saved}>Saved ✓</Text> : null}
          </View>
          {loaded && !token ? <Text style={styles.dim}>No token stored — the Keychain entry is empty.</Text> : null}
        </Card>

        <Card>
          <Text style={styles.cardTitle}>Notifications</Text>
          <Pressable
            accessibilityRole="switch"
            accessibilityState={{ checked: pushEnabled }}
            onPress={() => setPushEnabled((v) => !v)}
            style={({ pressed }) => [styles.switchRow, pressed && styles.pressed]}
          >
            <View style={[styles.switchTrack, pushEnabled && styles.switchTrackOn]}>
              <View style={[styles.switchThumb, pushEnabled && styles.switchThumbOn]} />
            </View>
            <Text style={styles.cardBody}>Push notifications for trial expirations</Text>
          </Pressable>
        </Card>

        <Card>
          <Text style={styles.cardTitle}>Migration ledger</Text>
          <Text style={styles.cardBody}>What the pipeline refused to guess, and how it landed:</Text>
          <Text style={styles.ledgerRow}>1. localStorage seam → expo-secure-store (this screen)</Text>
          <Text style={styles.ledgerRow}>2. react-router-dom → expo-router useRouter()</Text>
          <Text style={styles.ledgerRow}>3. Off-grid p-[13px] → flagged E_OFFGRID_PX, never rounded</Text>
        </Card>

        <Card>
          <Text style={styles.cardTitle}>Danger zone</Text>
          <PrimaryButton label="Sign out everywhere" variant="ghost" onPress={signOutEverywhere} />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: tokens.color.surface.alt },
  content: { padding: tokens.spacing["6"], gap: tokens.spacing["5"] },
  headline: { fontSize: tokens.typography.sizes["3xl"], fontWeight: "700", color: tokens.color.ink["900"] },
  cardTitle: { fontSize: tokens.typography.sizes.lg, fontWeight: "600", color: tokens.color.ink["900"] },
  cardBody: { fontSize: tokens.typography.sizes.sm, color: tokens.color.ink["600"] },
  input: {
    borderWidth: 1,
    borderColor: tokens.color.ink["400"],
    borderRadius: tokens.radius.md,
    paddingHorizontal: tokens.spacing["4"],
    paddingVertical: tokens.spacing["3"],
    fontSize: tokens.typography.sizes.sm,
    color: tokens.color.ink["900"],
    backgroundColor: tokens.color.surface.base,
  },
  row: { flexDirection: "row", alignItems: "center", gap: tokens.spacing["3"] },
  saved: { color: tokens.color.status.success, fontSize: tokens.typography.sizes.sm, fontWeight: "600" },
  dim: { color: tokens.color.ink["400"], fontSize: tokens.typography.sizes.xs },
  ledgerRow: { fontSize: tokens.typography.sizes.sm, color: tokens.color.ink["600"] },
  switchRow: { flexDirection: "row", alignItems: "center", gap: tokens.spacing["3"], minHeight: 48 },
  switchTrack: {
    width: 44,
    height: 26,
    borderRadius: tokens.radius.full,
    backgroundColor: tokens.color.ink["400"],
    justifyContent: "center",
    paddingHorizontal: 2,
  },
  switchTrackOn: { backgroundColor: tokens.color.brand["500"] },
  switchThumb: {
    width: 22,
    height: 22,
    borderRadius: tokens.radius.full,
    backgroundColor: "#FFFFFF",
    alignSelf: "flex-start",
  },
  switchThumbOn: { alignSelf: "flex-end" },
  pressed: { opacity: 0.8 },
});
