import { ScrollView, View, Text, Alert, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { tokens } from "../src/theme/tokens.native";
import Card from "../src/components/Card";
import PrimaryButton from "../src/components/PrimaryButton";

const TIERS = [
  { name: "Fidelity Audit", price: "$500", blurb: "Screen bucketing, token extraction, feasibility report. Credited toward build.", featured: false },
  { name: "Core Migration", price: "$5,000–$15,000", blurb: "Full Expo app, 1:1 design system, native navigation, store-ready builds.", featured: true },
  { name: "Full SWE Handoff", price: "$15,000–$30,000", blurb: "Core migration + docs, test suite, CI/CD, 30-day support.", featured: false },
] as const;

/** Pricing — native strangle of fixture-web's `/pricing`. */
export default function Pricing() {
  return (
    <SafeAreaView style={styles.safe} edges={["bottom"]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.headline}>Same design system. Native feel.{"\n"}Owned source.</Text>
        <Text style={styles.sub}>Not a wrapper. Not a rewrite. A fidelity migration.</Text>

        {TIERS.map((tier) => (
          <Card key={tier.name} style={tier.featured ? styles.featured : undefined}>
            {tier.featured ? <Text style={styles.badge}>MOST POPULAR</Text> : null}
            <Text style={styles.tierName}>{tier.name}</Text>
            <Text style={styles.price}>{tier.price}</Text>
            <Text style={styles.blurb}>{tier.blurb}</Text>
            <PrimaryButton
              label={tier.featured ? "Book the audit" : "Start with the audit"}
              variant={tier.featured ? "primary" : "ghost"}
              onPress={() =>
                Alert.alert(
                  "Fidelity Audit",
                  "We will reach out within one business day with the audit checklist and a fixed-price quote.",
                )
              }
            />
          </Card>
        ))}

        <Text style={styles.footnote}>
          Retainers from $1,200/mo cover OTA updates, OS bumps and feature parity.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: tokens.color.surface.alt },
  content: { padding: tokens.spacing["6"], gap: tokens.spacing["5"] },
  headline: {
    fontSize: tokens.typography.sizes["3xl"],
    lineHeight: Math.round(tokens.typography.sizes["3xl"] * tokens.typography.lineHeights.tight),
    fontWeight: "700",
    color: tokens.color.ink["900"],
  },
  sub: { fontSize: tokens.typography.sizes.lg, color: tokens.color.ink["600"] },
  featured: { borderWidth: 2, borderColor: tokens.color.brand["600"] },
  badge: {
    alignSelf: "flex-start",
    fontSize: tokens.typography.sizes.xs,
    fontWeight: "700",
    letterSpacing: 1,
    color: tokens.color.brand["700"],
  },
  tierName: { fontSize: tokens.typography.sizes.xl, fontWeight: "600", color: tokens.color.ink["900"] },
  price: { fontSize: tokens.typography.sizes["2xl"], fontWeight: "700", color: tokens.color.ink["900"] },
  blurb: { fontSize: tokens.typography.sizes.sm, color: tokens.color.ink["600"] },
  footnote: { fontSize: tokens.typography.sizes.xs, color: tokens.color.ink["400"] },
});
