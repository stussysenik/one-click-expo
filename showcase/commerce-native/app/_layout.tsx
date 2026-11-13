import React from "react";
import { Ionicons } from "@expo/vector-icons";
import { Stack, router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { CartProvider, useCart } from "../src/context/CartContext";
import { tokens } from "../src/theme/tokens.native";

/**
 * Fork navbar analogue: ▲-triangle wordmark (left) + cart with quantity badge (right).
 * The upstream SVG logo is not ported (RN has no SVG without react-native-svg);
 * the wordmark is set in the token type ramp instead — see docs/audit-summary.md.
 */
function HeaderTitle() {
  return (
    <View style={styles.wordmarkWrap} accessibilityLabel="OneClick Commerce">
      <Text style={styles.wordmarkTriangle}>▲</Text>
      <Text style={styles.wordmarkText}>ONECLICK COMMERCE</Text>
    </View>
  );
}

function CartHeaderButton() {
  const { cart } = useCart();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Open cart"
      hitSlop={8}
      onPress={() => router.push("/cart")}
      style={styles.cartButton}
    >
      <Ionicons name="cart-outline" size={22} color={tokens.color.showcase.ink} />
      {cart.totalQuantity > 0 ? (
        <View style={styles.badge} accessibilityLabel={`${cart.totalQuantity} items in cart`}>
          <Text style={styles.badgeText}>{cart.totalQuantity}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = {
  wordmarkWrap: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: tokens.spacing["2"],
  },
  wordmarkTriangle: {
    fontSize: tokens.typography.sizes.sm,
    color: tokens.color.showcase.ink,
  },
  wordmarkText: {
    fontSize: tokens.typography.sizes.xs,
    fontWeight: "600" as const,
    letterSpacing: 2,
    color: tokens.color.showcase.ink,
  },
  cartButton: {
    padding: tokens.spacing["2"],
    position: "relative" as const,
  },
  badge: {
    position: "absolute" as const,
    top: 0,
    right: 0,
    minWidth: 20,
    height: 20,
    borderRadius: tokens.radius.full,
    backgroundColor: tokens.color.showcase.accent,
    alignItems: "center" as const,
    justifyContent: "center" as const,
    paddingHorizontal: tokens.spacing["1"],
  },
  badgeText: {
    color: tokens.color.surface.base,
    fontSize: tokens.typography.sizes.xs,
    fontWeight: "600" as const,
  },
};

export default function RootLayout() {
  return (
    <CartProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: tokens.color.showcase.bg },
          headerShadowVisible: false,
          headerTitle: () => <HeaderTitle />,
          headerTitleAlign: "center",
          headerRight: () => <CartHeaderButton />,
          contentStyle: { backgroundColor: tokens.color.showcase.bg },
        }}
      />
    </CartProvider>
  );
}
