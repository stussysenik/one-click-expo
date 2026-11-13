import { View, StyleSheet, type ViewProps } from "react-native";
import { tokens } from "../theme/tokens.native";

/** Native mirror of fixture-web's Card — token radius, token spacing, token shadow. */
export default function Card({ style, ...rest }: ViewProps) {
  return <View style={[styles.card, style]} {...rest} />;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: tokens.color.surface.base,
    borderRadius: tokens.radius.lg,
    padding: tokens.spacing["6"],
    gap: tokens.spacing["3"],
    ...tokens.shadowNative.md,
  },
});
