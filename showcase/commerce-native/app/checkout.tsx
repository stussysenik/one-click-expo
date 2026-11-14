import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Link, Stack } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useCart } from "../src/context/CartContext";
import { formatPrice } from "../src/lib/price";
import { tokens } from "../src/theme/tokens.native";

/**
 * Checkout — STUB, explicitly labeled. Upstream vercel/commerce hands off to
 * Shopify's hosted checkout; there is no web checkout page to migrate. The audit
 * score excludes this screen by design (see docs/audit-summary.md): no payment
 * is processed and no order is created.
 */
export default function CheckoutStub() {
  const { cart } = useCart();
  const [placed, setPlaced] = useState(false);

  return (
    <>
      <Stack.Screen options={{ title: "Checkout (stub)" }} />
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.banner} accessibilityRole="alert">
          <Ionicons name="alert-circle" size={22} color={tokens.color.status.warning} />
          <View style={styles.bannerBody}>
            <Text style={styles.bannerTitle}>STUB — not a real checkout</Text>
            <Text style={styles.bannerText}>
              This screen exists to complete the migration demo. No payment is processed and no
              order is created. Upstream vercel/commerce hands off to Shopify-hosted checkout.
            </Text>
          </View>
        </View>

        {placed ? (
          <View style={styles.confirmation}>
            <Ionicons name="checkmark-circle" size={56} color={tokens.color.status.success} />
            <Text style={styles.confirmationTitle}>Order #DEMO-0001 (stub)</Text>
            <Text style={styles.confirmationText}>
              Nothing was charged and no order was created. This is a labeled migration demo.
            </Text>
            <Link href="/"><Text style={styles.confirmationLink}>Back to shop</Text></Link>
          </View>
        ) : (
          <View style={styles.panel}>
            <Text style={styles.panelTitle}>Order summary</Text>
            {cart.lines.map((line) => (
              <View key={line.merchandiseId} style={styles.lineRow}>
                <Text style={styles.lineText} numberOfLines={1}>
                  {line.quantity}× {line.title}
                </Text>
                <Text style={styles.lineText}>
                  {formatPrice(line.totalAmount, line.unitPrice.currencyCode)}
                </Text>
              </View>
            ))}
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>
                {formatPrice(cart.subtotalAmount, cart.currencyCode)}
              </Text>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Complete order (stub)"
              onPress={() => setPlaced(true)}
              style={styles.completeButton}
            >
              <Text style={styles.completeButtonText}>Complete order (stub)</Text>
            </Pressable>
            <Text style={styles.finePrint}>
              Demo only — clicking completes the screen flow, not a purchase.
            </Text>
          </View>
        )}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: tokens.spacing["4"],
    gap: tokens.spacing["4"],
  },
  banner: {
    flexDirection: "row",
    gap: tokens.spacing["3"],
    alignItems: "flex-start",
    backgroundColor: tokens.color.surface.alt,
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.status.warning,
    padding: tokens.spacing["4"],
  },
  bannerBody: {
    flex: 1,
    gap: tokens.spacing["1"],
  },
  bannerTitle: {
    fontWeight: "700",
    color: tokens.color.status.warning,
    fontSize: tokens.typography.sizes.sm,
    letterSpacing: 0.5,
  },
  bannerText: {
    color: tokens.color.ink[600],
    fontSize: tokens.typography.sizes.sm,
    lineHeight: 20,
  },
  panel: {
    backgroundColor: tokens.color.surface.base,
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.showcase.line,
    padding: tokens.spacing["4"],
    gap: tokens.spacing["3"],
  },
  panelTitle: {
    fontSize: tokens.typography.sizes.lg,
    fontWeight: "600",
    color: tokens.color.showcase.ink,
    marginBottom: tokens.spacing["1"],
  },
  lineRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: tokens.spacing["4"],
    borderBottomWidth: 1,
    borderBottomColor: tokens.color.showcase.panel,
    paddingVertical: tokens.spacing["2"],
  },
  lineText: {
    flex: 1,
    fontSize: tokens.typography.sizes.sm,
    color: tokens.color.showcase.ink,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: tokens.spacing["2"],
  },
  totalLabel: {
    fontSize: tokens.typography.sizes.base,
    fontWeight: "600",
    color: tokens.color.showcase.ink,
  },
  totalValue: {
    fontSize: tokens.typography.sizes.base,
    fontWeight: "700",
    color: tokens.color.showcase.ink,
  },
  completeButton: {
    marginTop: tokens.spacing["2"],
    borderRadius: tokens.radius.full,
    backgroundColor: tokens.color.showcase.accent,
    alignItems: "center",
    paddingVertical: tokens.spacing["4"],
  },
  completeButtonText: {
    color: tokens.color.surface.base,
    fontSize: tokens.typography.sizes.sm,
    fontWeight: "600",
  },
  finePrint: {
    textAlign: "center",
    fontSize: tokens.typography.sizes.xs,
    color: tokens.color.showcase.muted,
  },
  confirmation: {
    alignItems: "center",
    gap: tokens.spacing["4"],
    padding: tokens.spacing["8"],
  },
  confirmationTitle: {
    fontSize: tokens.typography.sizes["2xl"],
    fontWeight: "700",
    color: tokens.color.showcase.ink,
  },
  confirmationText: {
    textAlign: "center",
    color: tokens.color.showcase.muted,
    lineHeight: 20,
  },
  confirmationLink: {
    color: tokens.color.showcase.accent,
    fontWeight: "600",
    padding: tokens.spacing["2"],
  },
});
