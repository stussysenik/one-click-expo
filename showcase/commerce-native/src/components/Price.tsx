import React from "react";
import { Text, type TextProps, type TextStyle, type StyleProp } from "react-native";
import { formatPrice } from "../lib/price";
import { tokens } from "../theme/tokens.native";

/** Port of the fork's components/price.tsx — currency text, narrowSymbol. */
export function Price({
  amount,
  currencyCode = "USD",
  style,
  ...rest
}: {
  amount: string;
  currencyCode?: string;
  style?: StyleProp<TextStyle>;
} & TextProps) {
  return (
    <Text style={[styles.base, style]} {...rest}>
      {formatPrice(amount, currencyCode)}
    </Text>
  );
}

const styles = {
  base: {
    color: tokens.color.showcase.ink,
    fontSize: tokens.typography.sizes.sm,
  } as const,
};
