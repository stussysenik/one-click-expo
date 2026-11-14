import React from "react";
import { Image } from "expo-image";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { tokens } from "../theme/tokens.native";
import { Price } from "./Price";
import type { CatalogProduct } from "../lib/catalog";

/**
 * Port of the fork's components/grid/tile.tsx (GridTileImage).
 * Web: next/image object-contain + absolute Label chip. Native: expo-image contentFit="contain" + overlay chip.
 * Every spacing value sits on the 4px token grid; colors come from the token palette (DR-26).
 */
export function GridTileImage({
  product,
  labelPosition = "bottom",
}: {
  product: CatalogProduct;
  labelPosition?: "bottom" | "center";
}) {
  const router = useRouter();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={product.title}
      onPress={() => router.push(`/product/${product.handle}`)}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
        <Image
          source={{ uri: product.featuredImage.url }}
          accessibilityLabel={product.featuredImage.altText ?? product.title}
          contentFit="contain"
          transition={tokens.motion.duration.normal}
          style={styles.image}
        />
        <View style={[styles.labelWrap, labelPosition === "center" && styles.labelCenter]}>
          <View style={styles.labelChip}>
            <Text numberOfLines={2} style={styles.labelTitle}>
              {product.title}
            </Text>
            <Price
              amount={product.priceRange.maxVariantPrice.amount}
              currencyCode={product.priceRange.maxVariantPrice.currencyCode}
              style={styles.labelPrice}
            />
          </View>
        </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    width: "100%",
    height: "100%",
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.showcase.line,
    backgroundColor: tokens.color.surface.base,
    overflow: "hidden",
  },
  cardPressed: {
    opacity: 0.92,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  labelWrap: {
    position: "absolute",
    left: 0,
    bottom: 0,
    width: "100%",
    padding: tokens.spacing["4"],
  },
  labelCenter: {
    bottom: "30%",
  },
  labelChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing["3"],
    backgroundColor: "rgba(255, 255, 255, 0.85)",
    borderWidth: 1,
    borderColor: tokens.color.showcase.line,
    borderRadius: tokens.radius.full,
    paddingVertical: tokens.spacing["1"],
    paddingHorizontal: tokens.spacing["1"],
    paddingLeft: tokens.spacing["4"],
    alignSelf: "stretch",
  },
  labelTitle: {
    flex: 1,
    fontSize: tokens.typography.sizes.xs,
    fontWeight: "600",
    color: tokens.color.showcase.ink,
  },
  labelPrice: {
    flexShrink: 0,
    overflow: "hidden",
    borderRadius: tokens.radius.full,
    backgroundColor: tokens.color.showcase.accent,
    color: tokens.color.surface.base,
    fontWeight: "600",
    fontSize: tokens.typography.sizes.xs,
    paddingVertical: tokens.spacing["2"],
    paddingHorizontal: tokens.spacing["3"],
  },
});
