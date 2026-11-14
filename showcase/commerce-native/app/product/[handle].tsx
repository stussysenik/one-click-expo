import React, { useState } from "react";
import { Dimensions, FlatList, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { Link, Stack, useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { findProduct, plainDescription, relatedProducts } from "../../src/lib/catalog";
import { tokens } from "../../src/theme/tokens.native";
import { Price } from "../../src/components/Price";
import { GridTileImage } from "../../src/components/GridTileImage";
import { useCart } from "../../src/context/CartContext";

const WINDOW_WIDTH = Dimensions.get("window").width;
const GALLERY_WIDTH = WINDOW_WIDTH - tokens.spacing["8"];

/**
 * Product detail route — native counterpart of `app/product/[handle]/page.tsx`.
 * Deliberate deltas: JSON-LD and generateMetadata drop (web-only); HTML description
 * renders as plain text; URL-searchParam variant state becomes local state;
 * after add-to-cart the app navigates to /cart (the fork auto-opens its cart modal).
 */
export default function ProductPage() {
  const { handle } = useLocalSearchParams<{ handle: string }>();
  const product = findProduct(handle);
  const router = useRouter();
  const { addItem } = useCart();

  const variants = product?.variants ?? [];
  const [selectedVariantId, setSelectedVariantId] = useState<string | undefined>(
    () => (variants.length === 1 ? variants[0]?.id : undefined),
  );
  const [imageIndex, setImageIndex] = useState(0);

  if (!product) {
    return (
      <View style={styles.missing}>
        <Stack.Screen options={{ title: "Not found" }} />
        <Text style={styles.missingTitle}>Product not found</Text>
        <Text style={styles.missingBody}>No product matches “{handle ?? ""}”.</Text>
        <Link href="/"><Text style={styles.missingLink}>Back to shop</Text></Link>
      </View>
    );
  }

  const images = product.images.slice(0, 5);
  const multiOption = product.options.length > 1 || (product.options[0]?.values.length ?? 0) > 1;
  const selectedVariant = variants.find((v) => v.id === selectedVariantId);
  const canAdd = product.availableForSale && (!multiOption || !!selectedVariant);
  const singleVariantId = variants.length === 1 ? variants[0]?.id : undefined;
  const effectiveVariantId = selectedVariantId ?? singleVariantId;

  const selectOption = (optionName: string, value: string) => {
    const current: Record<string, string> = {};
    for (const o of selectedVariant?.selectedOptions ?? []) current[o.name] = o.value;
    current[optionName] = value;
    const match = variants.find((v) =>
      Object.entries(current).every(
        ([name, val]) => v.selectedOptions.find((o) => o.name === name)?.value === val,
      ),
    );
    if (match) setSelectedVariantId(match.id);
  };

  const related = relatedProducts(product.id, 4);

  return (
    <>
      <Stack.Screen options={{ title: product.title }} />
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.panel}>
          <View style={styles.galleryWrap}>
            <FlatList
              data={images}
              keyExtractor={(item, i) => `${item.url}-${i}`}
              horizontal
              pagingEnabled
              snapToInterval={GALLERY_WIDTH}
              decelerationRate="fast"
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={(e) => {
                setImageIndex(Math.round(e.nativeEvent.contentOffset.x / GALLERY_WIDTH));
              }}
              renderItem={({ item }) => (
                <Image
                  source={{ uri: item.url }}
                  accessibilityLabel={item.altText ?? product.title}
                  contentFit="contain"
                  transition={tokens.motion.duration.normal}
                  style={{ width: GALLERY_WIDTH, height: 296 }}
                />
              )}
            />
            {images.length > 1 ? (
              <View style={styles.dots}>
                {images.map((img, i) => (
                  <View key={img.url} style={[styles.dot, i === imageIndex && styles.dotActive]} />
                ))}
              </View>
            ) : null}
          </View>

          <View style={styles.details}>
            <View style={styles.titleBlock}>
              <Text style={styles.title} selectable>{product.title}</Text>
              <Price
                amount={product.priceRange.maxVariantPrice.amount}
                currencyCode={product.priceRange.maxVariantPrice.currencyCode}
                style={styles.pricePill}
              />
            </View>

            {multiOption ? (
              <View style={styles.optionsBlock}>
                {product.options.map((option) => (
                  <View key={option.id}>
                    <Text style={styles.optionName}>{option.name.toUpperCase()}</Text>
                    <View style={styles.chipRow}>
                      {option.values.map((value) => {
                        const isActive = selectedVariant?.selectedOptions.some(
                          (o) => o.name === option.name && o.value === value,
                        );
                        return (
                          <Pressable
                            key={value}
                            accessibilityRole="button"
                            accessibilityLabel={`${option.name}: ${value}`}
                            onPress={() => selectOption(option.name, value)}
                            style={[styles.chip, isActive && styles.chipActive]}
                          >
                            <Text style={[styles.chipText, isActive && styles.chipTextActive]}>{value}</Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                ))}
              </View>
            ) : null}

            <Text style={styles.description}>{plainDescription(product.description)}</Text>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={!product.availableForSale ? "Out of stock" : "Add to cart"}
              disabled={!canAdd}
              onPress={() => {
                if (!effectiveVariantId) return;
                addItem(product, effectiveVariantId);
                router.push("/cart");
              }}
              style={[styles.addButton, !canAdd && styles.addButtonDisabled]}
            >
              {canAdd ? <Ionicons name="add" size={20} color={tokens.color.surface.base} /> : null}
              <Text style={styles.addButtonText}>
                {!product.availableForSale ? "Out Of Stock" : "Add To Cart"}
              </Text>
            </Pressable>
          </View>
        </View>

        {related.length > 0 ? (
          <View style={styles.relatedBlock}>
            <Text style={styles.relatedTitle}>Related Products</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.relatedRow}>
              {related.map((p) => (
                <View key={p.id} style={styles.relatedTile}>
                  <GridTileImage product={p} />
                </View>
              ))}
            </ScrollView>
          </View>
        ) : null}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: tokens.spacing["4"],
    gap: tokens.spacing["6"],
  },
  panel: {
    backgroundColor: tokens.color.surface.base,
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.showcase.line,
    padding: tokens.spacing["4"],
    gap: tokens.spacing["6"],
  },
  galleryWrap: {
    gap: tokens.spacing["2"],
  },
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    gap: tokens.spacing["2"],
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: tokens.radius.full,
    backgroundColor: tokens.color.showcase.line,
  },
  dotActive: {
    backgroundColor: tokens.color.showcase.accent,
  },
  details: {
    gap: tokens.spacing["4"],
  },
  titleBlock: {
    gap: tokens.spacing["3"],
    paddingBottom: tokens.spacing["6"],
    borderBottomWidth: 1,
    borderBottomColor: tokens.color.showcase.line,
  },
  title: {
    fontSize: tokens.typography.sizes["4xl"],
    fontWeight: "500",
    color: tokens.color.showcase.ink,
    lineHeight: 40,
  },
  pricePill: {
    alignSelf: "flex-start",
    overflow: "hidden",
    backgroundColor: tokens.color.showcase.accent,
    color: tokens.color.surface.base,
    borderRadius: tokens.radius.full,
    paddingVertical: tokens.spacing["2"],
    paddingHorizontal: tokens.spacing["3"],
    fontSize: tokens.typography.sizes.sm,
    fontWeight: "600",
  },
  optionsBlock: {
    gap: tokens.spacing["6"],
  },
  optionName: {
    fontSize: tokens.typography.sizes.sm,
    letterSpacing: 1,
    color: tokens.color.showcase.ink,
    marginBottom: tokens.spacing["3"],
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: tokens.spacing["3"],
  },
  chip: {
    minWidth: 48,
    minHeight: 32,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: tokens.radius.full,
    paddingHorizontal: tokens.spacing["3"],
    backgroundColor: tokens.color.showcase.panel,
    borderWidth: 1,
    borderColor: tokens.color.showcase.line,
  },
  chipActive: {
    borderColor: tokens.color.showcase.accent,
    borderWidth: 2,
  },
  chipText: {
    fontSize: tokens.typography.sizes.sm,
    color: tokens.color.showcase.ink,
  },
  chipTextActive: {
    fontWeight: "600",
  },
  description: {
    fontSize: tokens.typography.sizes.sm,
    lineHeight: 20,
    color: tokens.color.ink[600],
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: tokens.spacing["2"],
    borderRadius: tokens.radius.full,
    backgroundColor: tokens.color.showcase.accent,
    paddingVertical: tokens.spacing["4"],
  },
  addButtonDisabled: {
    opacity: 0.6,
  },
  addButtonText: {
    color: tokens.color.surface.base,
    fontSize: tokens.typography.sizes.base,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  relatedBlock: {
    gap: tokens.spacing["3"],
  },
  relatedTitle: {
    fontSize: tokens.typography.sizes["2xl"],
    fontWeight: "700",
    color: tokens.color.showcase.ink,
  },
  relatedRow: {
    gap: tokens.spacing["3"],
    paddingBottom: tokens.spacing["2"],
  },
  relatedTile: {
    width: 160,
    height: 160,
  },
  missing: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: tokens.spacing["3"],
    padding: tokens.spacing["8"],
  },
  missingTitle: {
    fontSize: tokens.typography.sizes["2xl"],
    fontWeight: "700",
    color: tokens.color.showcase.ink,
  },
  missingBody: {
    color: tokens.color.showcase.muted,
  },
  missingLink: {
    color: tokens.color.showcase.accent,
    fontWeight: "600",
    padding: tokens.spacing["2"],
  },
});
