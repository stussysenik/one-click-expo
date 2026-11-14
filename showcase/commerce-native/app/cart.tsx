import React from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { Link, Stack, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useCart } from "../src/context/CartContext";
import { formatPrice } from "../src/lib/price";
import { tokens } from "../src/theme/tokens.native";

/**
 * Cart route — native counterpart of the fork's cart modal (components/cart/modal.tsx).
 * A full-screen route replaces the drawer on mobile; same line math, same totals shape.
 */
export default function CartScreen() {
  const { cart, updateItem } = useCart();
  const router = useRouter();

  const isEmpty = cart.lines.length === 0;

  return (
    <>
      <Stack.Screen options={{ title: "My Cart" }} />
      {isEmpty ? (
        <View style={styles.empty}>
          <Ionicons name="cart-outline" size={56} color={tokens.color.showcase.muted} />
          <Text style={styles.emptyTitle}>Your cart is empty.</Text>
          <Link href="/"><Text style={styles.emptyLink}>Continue shopping</Text></Link>
        </View>
      ) : (
        <View style={styles.container}>
          <FlatList
            data={cart.lines}
            keyExtractor={(line) => line.merchandiseId}
            contentContainerStyle={styles.list}
            renderItem={({ item }) => (
              <View style={styles.row}>
                <Image
                  source={{ uri: item.imageUrl }}
                  accessibilityLabel={item.imageAlt}
                  contentFit="cover"
                  style={styles.thumb}
                />
                <View style={styles.rowBody}>
                  <Pressable onPress={() => router.push(`/product/${item.productHandle}`)} accessibilityRole="link">
                    <Text style={styles.rowTitle} numberOfLines={2}>{item.title}</Text>
                  </Pressable>
                  {item.variantTitle && item.variantTitle !== "Default Title" ? (
                    <Text style={styles.rowVariant}>{item.variantTitle}</Text>
                  ) : null}
                  <View style={styles.rowFooter}>
                    <View style={styles.stepper}>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Decrease quantity"
                        hitSlop={6}
                        onPress={() => updateItem(item.merchandiseId, "minus")}
                        style={styles.stepperButton}
                      >
                        <Ionicons name="remove" size={16} color={tokens.color.showcase.ink} />
                      </Pressable>
                      <Text style={styles.stepperQty}>{item.quantity}</Text>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Increase quantity"
                        hitSlop={6}
                        onPress={() => updateItem(item.merchandiseId, "plus")}
                        style={styles.stepperButton}
                      >
                        <Ionicons name="add" size={16} color={tokens.color.showcase.ink} />
                      </Pressable>
                    </View>
                    <Text style={styles.rowPrice}>
                      {formatPrice(item.totalAmount, item.unitPrice.currencyCode)}
                    </Text>
                  </View>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${item.title} from cart`}
                  hitSlop={6}
                  onPress={() => updateItem(item.merchandiseId, "delete")}
                  style={styles.deleteButton}
                >
                  <Ionicons name="close" size={18} color={tokens.color.showcase.ink} />
                </Pressable>
              </View>
            )}
          />

          <View style={styles.summary}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Taxes</Text>
              <Text style={styles.summaryValue}>{formatPrice("0.00", cart.currencyCode)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Shipping</Text>
              <Text style={styles.summaryValue}>Calculated at checkout</Text>
            </View>
            <View style={[styles.summaryRow, styles.summaryTotalRow]}>
              <Text style={styles.summaryTotalLabel}>Total</Text>
              <Text style={styles.summaryTotalValue}>
                {formatPrice(cart.subtotalAmount, cart.currencyCode)}
              </Text>
            </View>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Proceed to Checkout"
            onPress={() => router.push("/checkout")}
            style={styles.checkoutButton}
          >
            <Text style={styles.checkoutButtonText}>Proceed to Checkout</Text>
          </Pressable>
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: tokens.spacing["4"],
    gap: tokens.spacing["4"],
  },
  list: {
    gap: tokens.spacing["4"],
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: tokens.spacing["4"],
    padding: tokens.spacing["8"],
  },
  emptyTitle: {
    fontSize: tokens.typography.sizes["2xl"],
    fontWeight: "700",
    color: tokens.color.showcase.ink,
  },
  emptyLink: {
    color: tokens.color.showcase.accent,
    fontWeight: "600",
    fontSize: tokens.typography.sizes.base,
    padding: tokens.spacing["2"],
  },
  row: {
    flexDirection: "row",
    gap: tokens.spacing["3"],
    borderBottomWidth: 1,
    borderBottomColor: tokens.color.showcase.subtle,
    paddingBottom: tokens.spacing["4"],
  },
  thumb: {
    width: 64,
    height: 64,
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.showcase.line,
    backgroundColor: tokens.color.showcase.panel,
  },
  rowBody: {
    flex: 1,
    gap: tokens.spacing["1"],
  },
  rowTitle: {
    fontSize: tokens.typography.sizes.base,
    color: tokens.color.showcase.ink,
    lineHeight: 20,
  },
  rowVariant: {
    fontSize: tokens.typography.sizes.sm,
    color: tokens.color.showcase.muted,
  },
  rowFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: tokens.spacing["2"],
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing["3"],
    borderWidth: 1,
    borderColor: tokens.color.showcase.line,
    borderRadius: tokens.radius.full,
    paddingHorizontal: tokens.spacing["3"],
    paddingVertical: tokens.spacing["1"],
  },
  stepperButton: {
    padding: tokens.spacing["1"],
  },
  stepperQty: {
    minWidth: 20,
    textAlign: "center",
    fontSize: tokens.typography.sizes.sm,
    color: tokens.color.showcase.ink,
  },
  rowPrice: {
    fontSize: tokens.typography.sizes.sm,
    color: tokens.color.showcase.ink,
  },
  deleteButton: {
    alignSelf: "flex-start",
    borderWidth: 1,
    borderColor: tokens.color.showcase.line,
    borderRadius: tokens.radius.md,
    padding: tokens.spacing["2"],
  },
  summary: {
    borderTopWidth: 1,
    borderTopColor: tokens.color.showcase.line,
    paddingTop: tokens.spacing["4"],
    gap: tokens.spacing["2"],
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: tokens.color.showcase.panel,
    paddingVertical: tokens.spacing["2"],
  },
  summaryLabel: {
    fontSize: tokens.typography.sizes.sm,
    color: tokens.color.showcase.muted,
  },
  summaryValue: {
    fontSize: tokens.typography.sizes.base,
    color: tokens.color.showcase.ink,
  },
  summaryTotalRow: {
    borderBottomWidth: 0,
  },
  summaryTotalLabel: {
    fontSize: tokens.typography.sizes.base,
    fontWeight: "600",
    color: tokens.color.showcase.ink,
  },
  summaryTotalValue: {
    fontSize: tokens.typography.sizes.base,
    fontWeight: "700",
    color: tokens.color.showcase.ink,
  },
  checkoutButton: {
    borderRadius: tokens.radius.full,
    backgroundColor: tokens.color.showcase.accent,
    alignItems: "center",
    paddingVertical: tokens.spacing["4"],
  },
  checkoutButtonText: {
    color: tokens.color.surface.base,
    fontSize: tokens.typography.sizes.sm,
    fontWeight: "600",
  },
});
