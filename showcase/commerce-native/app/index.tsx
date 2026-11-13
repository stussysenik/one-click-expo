import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { CATALOG, featuredProducts } from "../src/lib/catalog";
import { tokens } from "../src/theme/tokens.native";
import { GridTileImage } from "../src/components/GridTileImage";
import { Stack } from "expo-router";

/**
 * Catalog grid route — native counterpart of the fork's `app/page.tsx`
 * (ThreeItemGrid hero + product carousel). Featured row mirrors the hidden
 * "hidden-homepage-featured-items" collection semantics (latest updatedAt).
 */
export default function Index() {
  const featured = featuredProducts(3);
  const [first, second, third] = featured;

  return (
    <>
      <Stack.Screen options={{ title: "ONECLICK COMMERCE" }} />
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.hero}>
          {first ? (
            <View style={styles.heroFull}>
              <GridTileImage product={first} labelPosition="center" />
            </View>
          ) : null}
          <View style={styles.heroRow}>
            {second ? (
              <View style={styles.heroHalf}>
                <GridTileImage product={second} />
              </View>
            ) : null}
            {third ? (
              <View style={styles.heroHalf}>
                <GridTileImage product={third} />
              </View>
            ) : null}
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          decelerationRate="fast"
          snapToInterval={264}
          contentContainerStyle={styles.carousel}
        >
          {CATALOG.map((product) => (
            <View key={product.id} style={styles.carouselTile}>
              <GridTileImage product={product} />
            </View>
          ))}
        </ScrollView>

        <View style={styles.footer}>
          <View style={styles.footerRule} />
          <Text style={styles.footerText}>
            OneClick Expo showcase — a migration of the pinned vercel/commerce
            fork (MIT). Catalog data is fictional demo content.
          </Text>
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: tokens.spacing["4"],
    gap: tokens.spacing["4"],
  },
  hero: {
    gap: tokens.spacing["4"],
  },
  heroFull: {
    width: "100%",
    aspectRatio: 1,
  },
  heroRow: {
    flexDirection: "row",
    gap: tokens.spacing["4"],
  },
  heroHalf: {
    flex: 1,
    aspectRatio: 1,
  },
  carousel: {
    gap: tokens.spacing["4"],
    paddingVertical: tokens.spacing["2"],
    paddingRight: tokens.spacing["4"],
  },
  carouselTile: {
    width: 248,
    height: 248,
  },
  footer: {
    paddingVertical: tokens.spacing["4"],
  },
  footerRule: {
    height: 1,
    backgroundColor: tokens.color.showcase.line,
    marginBottom: tokens.spacing["3"],
  },
  footerText: {
    fontSize: tokens.typography.sizes.xs,
    color: tokens.color.showcase.muted,
    textAlign: "center",
    lineHeight: 16,
  },
});
