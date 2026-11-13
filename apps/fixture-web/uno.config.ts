/**
 * UnoCSS config — the web's utility vocabulary. Values come from the SAME
 * @oneclick/design-tokens package the native app consumes: parity is compiled,
 * not eyeballed. Uno's default 0.25rem spacing base IS the 4px grid (p-6 = 24px).
 */
import { defineConfig, presetUno } from "unocss";
import { tokens } from "@oneclick/design-tokens";

const { color, typography } = tokens as unknown as {
  color: {
    brand: { 500: string; 600: string; 700: string };
    ink: { 900: string; 600: string; 400: string };
    surface: { base: string; alt: string };
    status: { success: string; warning: string; danger: string };
  };
  typography: { families: { sans: string; mono: string } };
};

export default defineConfig({
  presets: [presetUno()],
  theme: {
    colors: {
      brand: color.brand,
      ink: color.ink,
      surface: color.surface,
      status: color.status,
    },
    fontFamily: {
      sans: typography.families.sans,
      mono: typography.families.mono,
    },
  },
});
