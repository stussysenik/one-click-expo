/**
 * The closed algebra. Every node kind here is the ENTIRE vocabulary —
 * anything else is rejected at construction, not at review.
 * A document built by `buildDocument` is deep-frozen.
 */

/** Numeric spacing step; must be a step present in the token SSOT. */
export type SpacingStep = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "8" | "10" | "12" | "16" | "20" | "24";

export const SPACING_STEPS: readonly SpacingStep[] = ["0", "1", "2", "3", "4", "5", "6", "8", "10", "12", "16", "20", "24"];

/** Semantic palette refs, closed per group — never raw hex. */
export type ColorRef =
  | { group: "brand"; shade: "500" | "600" | "700" }
  | { group: "ink"; shade: "400" | "600" | "900" }
  | { group: "surface"; shade: "base" | "alt" }
  | { group: "status"; shade: "success" | "warning" | "danger" };

export type Action =
  | { type: "navigate"; route: string }
  | { type: "submit"; form: string }
  | { type: "custom"; id: string };

export type TextVariant = "title" | "body" | "caption" | "label";
export type FontWeight = 400 | 500 | 600 | 700;
export type TextAlign = "start" | "center" | "end";

export interface ScreenNode {
  kind: "screen";
  /** PascalCase component name, e.g. "Settings". */
  name: string;
  /** Expo Router path without extension, e.g. "/", "/settings", "/tab/home". */
  route: string;
  children: IRNode[];
}

export interface StackNode {
  kind: "stack";
  direction: "vertical" | "horizontal";
  gap?: SpacingStep;
  align?: "start" | "center" | "stretch";
  children: IRNode[];
}

export interface TextNode {
  kind: "text";
  value: string;
  variant?: TextVariant;
  color?: ColorRef;
  weight?: FontWeight;
  align?: TextAlign;
}

export type ButtonIntent = "primary" | "secondary" | "destructive";

export interface ButtonNode {
  kind: "button";
  label: string;
  intent?: ButtonIntent;
  action: Action;
}

export interface ImageNode {
  kind: "image";
  /** Local asset reference, e.g. "asset:hero.png". http(s) and data URIs are rejected. */
  src: string;
  /** Required — the a11y floor is compiled, not remembered. */
  alt: string;
}

export interface InputNode {
  kind: "input";
  /** snake_case machine name, e.g. "email". */
  name: string;
  /** Human label, e.g. "Email address". */
  label: string;
  type?: "text" | "email" | "number";
  required?: boolean;
}

/** Everything a screen may contain. Screens may not nest inside screens. */
export type IRNode = ScreenNode | StackNode | TextNode | ButtonNode | ImageNode | InputNode;

export type NonScreenNode = Exclude<IRNode, ScreenNode>;

export interface IRDocument {
  version: 1;
  app: {
    /** Display name, e.g. "Acme Field Service". */
    name: string;
    /** URL scheme, e.g. "acmefield". */
    scheme: string;
  };
  screens: ScreenNode[];
}
