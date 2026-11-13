import { Pressable, Text, StyleSheet } from "react-native";
import { tokens } from "../theme/tokens.native";

type Props = {
  label: string;
  onPress: () => void;
  variant?: "primary" | "ghost";
  accessibilityLabel?: string;
};

/**
 * Native mirror of fixture-web's Button — same tokens, same hierarchy.
 * Min-height 48 keeps the ≥44pt touch-target floor (Apple HIG / WCAG 2.5.5).
 */
export default function PrimaryButton({ label, onPress, variant = "primary", accessibilityLabel }: Props) {
  const primary = variant === "primary";
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      style={({ pressed }) => [
        styles.base,
        primary ? styles.primary : styles.ghost,
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.label, primary ? styles.labelPrimary : styles.labelGhost]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: tokens.spacing["6"],
    borderRadius: tokens.radius.md,
  },
  primary: {
    backgroundColor: tokens.color.brand["500"],
  },
  ghost: {
    backgroundColor: "transparent",
  },
  pressed: {
    opacity: 0.85,
  },
  label: {
    fontSize: tokens.typography.sizes.base,
    fontWeight: "600",
  },
  labelPrimary: {
    color: "#FFFFFF",
  },
  labelGhost: {
    color: tokens.color.brand["600"],
  },
});
