import { ScrollView, View, Text, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { tokens } from "../src/theme/tokens.native";
import PrimaryButton from "../src/components/PrimaryButton";
import Card from "../src/components/Card";

/**
 * Home — the strangled native rewrite of fixture-web's `/`.
 * Same hierarchy, same tokens, native gestures. This is what the
 * pipeline's audit report describes as "NATIVE" mode.
 */
export default function Home() {
  const router = useRouter();
  return (
    <SafeAreaView style={styles.safe} edges={["bottom"]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.brandRow}>
          <View style={styles.mark}>
            <Text style={styles.markText}>A</Text>
          </View>
          <Text style={styles.brandName}>Acme</Text>
        </View>

        <View style={styles.hero}>
          <Text style={styles.headline}>Subscription analytics,{"\n"}without the spreadsheet.</Text>
          <Text style={styles.sub}>
            Acme watches every trial, renewal and churn signal across your Stripe account — and tells you what to do next.
          </Text>
          <View style={styles.ctaRow}>
            <PrimaryButton label="See pricing" onPress={() => router.push("/pricing")} />
            <PrimaryButton label="DOM boundary demo" variant="ghost" onPress={() => router.push("/dom-demo")} />
          </View>
          <View style={styles.pill}>
            <Text style={styles.pillText}>Trusted by 400+ SaaS teams</Text>
          </View>
        </View>

        <Card>
          <Text style={styles.cardTitle}>MRR $128,400</Text>
          <Text style={styles.cardBody}>+8.2% vs last month · 41 trials converting · 3 at-risk accounts flagged this week</Text>
        </Card>

        <Text style={styles.footnote}>
          Brand tokens compiled from packages/design-tokens — the same source the web app reads.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: tokens.color.surface.alt },
  content: {
    padding: tokens.spacing["6"],
    gap: tokens.spacing["6"],
  },
  brandRow: { flexDirection: "row", alignItems: "center", gap: tokens.spacing["2"] },
  mark: {
    width: 36,
    height: 36,
    borderRadius: tokens.radius.full,
    backgroundColor: tokens.color.brand["500"],
    alignItems: "center",
    justifyContent: "center",
  },
  markText: { color: "#FFFFFF", fontWeight: "700", fontSize: tokens.typography.sizes.lg },
  brandName: { fontSize: tokens.typography.sizes.xl, fontWeight: "700", color: tokens.color.ink["900"] },
  hero: { gap: tokens.spacing["4"], paddingTop: tokens.spacing["4"] },
  headline: {
    fontSize: tokens.typography.sizes["4xl"],
    lineHeight: Math.round(tokens.typography.sizes["4xl"] * tokens.typography.lineHeights.tight),
    fontWeight: "700",
    color: tokens.color.ink["900"],
  },
  sub: {
    fontSize: tokens.typography.sizes.lg,
    lineHeight: Math.round(tokens.typography.sizes.lg * tokens.typography.lineHeights.normal),
    color: tokens.color.ink["600"],
  },
  ctaRow: { flexDirection: "row", gap: tokens.spacing["3"], flexWrap: "wrap", marginTop: tokens.spacing["2"] },
  pill: {
    alignSelf: "flex-start",
    backgroundColor: tokens.color.surface.base,
    borderRadius: tokens.radius.full,
    paddingVertical: tokens.spacing["1"],
    paddingHorizontal: tokens.spacing["3"],
  },
  pillText: { fontSize: tokens.typography.sizes.xs, color: tokens.color.ink["400"] },
  cardTitle: { fontSize: tokens.typography.sizes["2xl"], fontWeight: "700", color: tokens.color.ink["900"] },
  cardBody: { fontSize: tokens.typography.sizes.sm, color: tokens.color.ink["600"] },
  footnote: { fontSize: tokens.typography.sizes.xs, color: tokens.color.ink["400"] },
});
