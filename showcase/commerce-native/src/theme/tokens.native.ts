// AUTO-GENERATED from tokens/tokens.json — do not edit. Run: npm run tokens
export const tokens = {
  "$description": "Single source of truth for the OneClick design system. DTCG-flavored. Consumed by a Style-Dictionary-style emission (src/emit.mjs) into web CSS variables and native TS objects.",
  "color": {
    "brand": {
      "500": "#6C4CF1",
      "600": "#5A3DE0",
      "700": "#4A31C7"
    },
    "ink": {
      "400": "#8A8699",
      "600": "#3F3B52",
      "900": "#0F0D1A"
    },
    "surface": {
      "base": "#FFFFFF",
      "alt": "#F6F5FA"
    },
    "status": {
      "success": "#0E9F6E",
      "warning": "#C2410C",
      "danger": "#DC2626"
    },
    "showcase": {
      "$description": "Deliberate showcase palette for the pinned vercel/commerce fork (Tailwind values, light theme). Added 2026-11-14 per the DR-4 deliberate-token contract; not the OneClick product palette. Fork is MIT; values are Tailwind CSS defaults.",
      "accent": "#2563EB",
      "ink": "#171717",
      "muted": "#737373",
      "line": "#E5E5E5",
      "subtle": "#D4D4D4",
      "panel": "#F5F5F5",
      "bg": "#FAFAFA"
    }
  },
  "spacing": {
    "0": 0,
    "1": 4,
    "2": 8,
    "3": 12,
    "4": 16,
    "5": 20,
    "6": 24,
    "8": 32,
    "10": 40,
    "12": 48,
    "16": 64,
    "20": 80,
    "24": 96
  },
  "radius": {
    "sm": 6,
    "md": 10,
    "lg": 16,
    "full": 9999
  },
  "shadowNative": {
    "sm": {
      "shadowOffset": {
        "width": 0,
        "height": 1
      },
      "shadowOpacity": 0.08,
      "shadowRadius": 2,
      "elevation": 2
    },
    "md": {
      "shadowOffset": {
        "width": 0,
        "height": 4
      },
      "shadowOpacity": 0.12,
      "shadowRadius": 12,
      "elevation": 6
    },
    "lg": {
      "shadowOffset": {
        "width": 0,
        "height": 12
      },
      "shadowOpacity": 0.16,
      "shadowRadius": 32,
      "elevation": 12
    }
  },
  "typography": {
    "families": {
      "sans": "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      "mono": "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace"
    },
    "sizes": {
      "xs": 12,
      "sm": 14,
      "base": 16,
      "lg": 18,
      "xl": 20,
      "2xl": 24,
      "3xl": 30,
      "4xl": 36
    },
    "weights": {
      "regular": 400,
      "medium": 500,
      "semibold": 600,
      "bold": 700
    },
    "lineHeights": {
      "tight": 1.2,
      "normal": 1.5,
      "relaxed": 1.7
    }
  },
  "shadow": {
    "sm": "0 1px 2px rgba(15, 13, 26, 0.08)",
    "md": "0 4px 12px rgba(15, 13, 26, 0.12)",
    "lg": "0 12px 32px rgba(15, 13, 26, 0.16)"
  },
  "motion": {
    "duration": {
      "fast": 120,
      "normal": 200,
      "slow": 320
    },
    "easing": {
      "standard": "cubic-bezier(0.2, 0, 0, 1)"
    },
    "reducedMotion": 0
  }
} as const;
export type Tokens = typeof tokens;
export default tokens;
