/**
 * The disposer. Nothing enters a document without passing through here.
 * Every failure carries a stable code + a path (JSON-pointer-ish), the same
 * contract as the migration pipeline — evidence, not vibes.
 */

import {
  SPACING_STEPS,
  type Action,
  type ColorRef,
  type IRDocument,
  type IRNode,
  type ButtonNode,
  type InputNode,
  type NonScreenNode,
  type ScreenNode,
  type StackNode,
  type TextNode,
  type SpacingStep,
} from "./types.js";

export class IrError extends Error {
  readonly code: string;
  readonly path: string;
  constructor(code: string, path: string, message: string) {
    super(`${code} at ${path}: ${message}`);
    this.name = "IrError";
    this.code = code;
    this.path = path;
  }
}

function err(code: string, path: string, msg: string): never {
  throw new IrError(code, path, msg);
}

const PASCAL = /^[A-Z][A-Za-z0-9]{0,63}$/;
const ROUTE = /^\/([a-z0-9-]+(\/[a-z0-9-]+)*)?$/;
const SCHEME = /^[a-z][a-z0-9-]{1,31}$/;
const SNAKE = /^[a-z][a-z0-9_]{0,63}$/;
const APP_NAME = /^[A-Za-z0-9][A-Za-z0-9 &.'()-]{0,63}$/;

export function isValidRoute(route: string): boolean {
  return ROUTE.test(route);
}

const COLOR_GROUPS = {
  brand: ["500", "600", "700"],
  ink: ["400", "600", "900"],
  surface: ["base", "alt"],
  status: ["success", "warning", "danger"],
} as const;

function assertColorRef(value: unknown, path: string): ColorRef {
  if (typeof value === "string" && value.trim().startsWith("#")) {
    err("IR_COLOR_RAW_HEX", path, "raw hex is not a color — reference a palette token");
  }
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    err("IR_COLOR", path, "expected { group, shade }");
  }
  const { group, shade } = value as Record<string, unknown>;
  if (typeof group === "string" && group.startsWith("#")) {
    err("IR_COLOR_RAW_HEX", path, "raw hex is not a color — reference a palette token");
  }
  if (typeof shade === "string" && shade.startsWith("#")) {
    err("IR_COLOR_RAW_HEX", path, "raw hex is not a color — reference a palette token");
  }
  if (typeof group !== "string" || !(group in COLOR_GROUPS)) {
    err("IR_COLOR", path, `unknown palette group: ${String(group)}`);
  }
  const allowed = COLOR_GROUPS[group as keyof typeof COLOR_GROUPS] as readonly string[];
  if (typeof shade !== "string" || !allowed.includes(shade)) {
    err("IR_COLOR", path, `shade "${String(shade)}" is not in palette "${group}" (${allowed.join(", ")})`);
  }
  return { group: group as ColorRef["group"], shade: shade as never } as ColorRef;
}

function assertAction(value: unknown, path: string): Action {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    err("IR_ACTION_GRAMMAR", path, "expected { type, … } action object");
  }
  const a = value as Record<string, unknown>;
  if (a.type === "navigate") {
    if (typeof a.route !== "string" || !isValidRoute(a.route)) {
      err("IR_ACTION_GRAMMAR", path, `navigate.route must be an Expo Router path, got: ${String(a.route)}`);
    }
    return { type: "navigate", route: a.route as unknown as string };
  }
  if (a.type === "submit") {
    if (typeof a.form !== "string" || !SNAKE.test(a.form)) {
      err("IR_ACTION_GRAMMAR", path, `submit.form must be snake_case, got: ${String(a.form)}`);
    }
    return { type: "submit", form: a.form as unknown as string };
  }
  if (a.type === "custom") {
    if (typeof a.id !== "string" || !SNAKE.test(a.id)) {
      err("IR_ACTION_GRAMMAR", path, `custom.id must be snake_case, got: ${String(a.id)}`);
    }
    return { type: "custom", id: a.id as unknown as string };
  }
  err("IR_ACTION_GRAMMAR", path, `unknown action type: ${String(a.type)} (expected navigate | submit | custom)`);
}

function assertSpacing(value: unknown, path: string): SpacingStep {
  if (typeof value !== "string" || !SPACING_STEPS.includes(value as SpacingStep)) {
    err("IR_GAP", path, `gap must be a token spacing step (${SPACING_STEPS.join(", ")}), got: ${String(value)}`);
  }
  return value as SpacingStep;
}

function assertString(value: unknown, code: string, path: string, min: number, max: number, label: string): string {
  if (typeof value !== "string") err(code, path, `${label} must be a string`);
  const v = (value as string).trim();
  if (v.length < min || v.length > max) err(code, path, `${label} must be ${min}–${max} chars, got ${v.length}`);
  return v;
}

function assertNode(value: unknown, path: string): NonScreenNode {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    err("IR_SHAPE", path, "expected node object");
  }
  const n = value as Record<string, unknown>;
  switch (n.kind) {
    case "screen":
      err("IR_NODE_KIND", path, "screens may not nest inside screens");
      break;
    case "stack": {
      if (n.direction !== "vertical" && n.direction !== "horizontal") {
        err("IR_STACK_DIRECTION", path, `direction must be vertical|horizontal, got: ${String(n.direction)}`);
      }
      const out: StackNode = {
        kind: "stack",
        direction: n.direction as "vertical" | "horizontal",
        children: assertChildren(n.children, `${path}.children`),
      };
      if (n.gap !== undefined) out.gap = assertSpacing(n.gap, `${path}.gap`);
      if (n.align !== undefined) {
        if (n.align !== "start" && n.align !== "center" && n.align !== "stretch") {
          err("IR_ALIGN", path, `align must be start|center|stretch, got: ${String(n.align)}`);
        }
        out.align = n.align as "start" | "center" | "stretch";
      }
      return out;
    }
    case "text": {
      const textNode: TextNode = {
        kind: "text",
        value: assertString(n.value, "IR_TEXT_VALUE", `${path}.value`, 1, 500, "text value"),
      };
      if (n.variant !== undefined) {
        if (n.variant !== "title" && n.variant !== "body" && n.variant !== "caption" && n.variant !== "label") {
          err("IR_TEXT_VARIANT", path, `variant must be title|body|caption|label, got: ${String(n.variant)}`);
        }
        textNode.variant = n.variant as never;
      }
      if (n.color !== undefined) textNode.color = assertColorRef(n.color, `${path}.color`);
      if (n.weight !== undefined) {
        if (n.weight !== 400 && n.weight !== 500 && n.weight !== 600 && n.weight !== 700) {
          err("IR_WEIGHT", path, `weight must be 400|500|600|700, got: ${String(n.weight)}`);
        }
        textNode.weight = n.weight as never;
      }
      if (n.align !== undefined) {
        if (n.align !== "start" && n.align !== "center" && n.align !== "end") {
          err("IR_ALIGN", path, `align must be start|center|end, got: ${String(n.align)}`);
        }
        textNode.align = n.align as never;
      }
      return textNode;
    }
    case "button": {
      const button: ButtonNode = {
        kind: "button",
        label: assertString(n.label, "IR_BUTTON_LABEL", `${path}.label`, 1, 60, "button label"),
        action: assertAction(n.action, `${path}.action`),
      };
      if (n.intent !== undefined) {
        if (n.intent !== "primary" && n.intent !== "secondary" && n.intent !== "destructive") {
          err("IR_INTENT", path, `intent must be primary|secondary|destructive, got: ${String(n.intent)}`);
        }
        button.intent = n.intent as never;
      }
      return button;
    }
    case "image": {
      const src = assertString(n.src, "IR_IMAGE_SRC", `${path}.src`, 8, 200, "image src");
      if (!/^asset:[a-z0-9-]+\.(png|jpe?g|webp)$/i.test(src)) {
        err("IR_IMAGE_SRC", path, `image src must be "asset:<name>.<png|jpg|jpeg|webp>", got: ${src}`);
      }
      const alt = assertString(n.alt, "IR_IMAGE_ALT", `${path}.alt`, 1, 200, "image alt");
      return { kind: "image", src, alt };
    }
    case "input": {
      const name = assertString(n.name, "IR_INPUT_NAME", `${path}.name`, 1, 64, "input name");
      if (!SNAKE.test(name)) err("IR_INPUT_NAME", path, `input name must be snake_case, got: ${name}`);
      const input: InputNode = {
        kind: "input",
        name,
        label: assertString(n.label, "IR_INPUT_LABEL", `${path}.label`, 1, 120, "input label"),
      };
      if (n.type !== undefined) {
        if (n.type !== "text" && n.type !== "email" && n.type !== "number") {
          err("IR_INPUT_TYPE", path, `input type must be text|email|number, got: ${String(n.type)}`);
        }
        input.type = n.type as never;
      }
      if (n.required !== undefined) {
        if (typeof n.required !== "boolean") err("IR_SHAPE", path, "input.required must be boolean");
        input.required = n.required;
      }
      return input;
    }
    default:
      err("IR_NODE_KIND", path, `unknown node kind: ${String(n.kind)}`);
  }
}

function assertChildren(value: unknown, path: string): NonScreenNode[] {
  if (!Array.isArray(value)) err("IR_SHAPE", path, "children must be an array");
  if (value.length < 1 || value.length > 50) err("IR_SHAPE", path, `children must have 1–50 nodes, got ${value.length}`);
  return value.map((child, i) => assertNode(child, `${path}[${i}]`));
}

function assertScreen(value: unknown, path: string): ScreenNode {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    err("IR_SHAPE", path, "expected screen object");
  }
  const s = value as Record<string, unknown>;
  if (s.kind !== "screen") err("IR_NODE_KIND", path, `expected kind "screen", got: ${String(s.kind)}`);
  const name = assertString(s.name, "IR_SCREEN_NAME", `${path}.name`, 1, 64, "screen name");
  if (!PASCAL.test(name)) err("IR_SCREEN_NAME", path, `screen name must be PascalCase, got: ${name}`);
  const route = assertString(s.route, "IR_ROUTE", `${path}.route`, 1, 100, "screen route");
  if (!isValidRoute(route)) err("IR_ROUTE", path, `route must be an Expo Router path like "/" or "/settings", got: ${route}`);
  return { kind: "screen", name, route, children: assertChildren(s.children, `${path}.children`) };
}

/** Deep-freeze a built document. Mutation after construction throws in strict mode. */
function deepFreeze<T>(value: T): T {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    for (const key of Object.keys(value)) deepFreeze((value as Record<string, unknown>)[key]);
    Object.freeze(value);
  }
  return value;
}

/**
 * Validate an unknown JSON-ish value into a frozen IRDocument.
 * This is the only way in — LLM output, fixture files, hand-written IR all
 * pass through here, and all fail with IrError(code, path).
 */
export function buildDocument(input: unknown): IRDocument {
  if (input === null || typeof input !== "object" || Array.isArray(input)) {
    err("IR_SHAPE", "/", "document must be an object");
  }
  const d = input as Record<string, unknown>;
  if (d.version !== 1) err("IR_VERSION", "/version", `unsupported IR version: ${String(d.version)} (expected 1)`);
  if (d.app === null || typeof d.app !== "object" || Array.isArray(d.app)) err("IR_SHAPE", "/app", "app must be an object");
  const app = d.app as Record<string, unknown>;
  const appName = assertString(app.name, "IR_APP_NAME", "/app/name", 1, 64, "app name");
  if (!APP_NAME.test(appName)) err("IR_APP_NAME", "/app/name", `app name has illegal characters: ${appName}`);
  const scheme = assertString(app.scheme, "IR_SCHEME", "/app/scheme", 2, 32, "app scheme");
  if (!SCHEME.test(scheme)) err("IR_SCHEME", "/app/scheme", `scheme must be lowercase alphanumeric/dash, got: ${scheme}`);
  if (!Array.isArray(d.screens)) err("IR_SHAPE", "/screens", "screens must be an array");
  if (d.screens.length < 1 || d.screens.length > 100) err("IR_SHAPE", "/screens", `screens must have 1–100 entries, got ${d.screens.length}`);
  const screens = d.screens.map((s, i) => assertScreen(s, `/screens[${i}]`));
  const seenRoutes = new Set<string>();
  const seenNames = new Set<string>();
  for (const screen of screens) {
    if (seenRoutes.has(screen.route)) err("IR_ROUTE_DUPLICATE", `/screens`, `duplicate route: ${screen.route}`);
    if (seenNames.has(screen.name)) err("IR_SCREEN_DUPLICATE", `/screens`, `duplicate screen name: ${screen.name}`);
    seenRoutes.add(screen.route);
    seenNames.add(screen.name);
  }
  return deepFreeze({ version: 1, app: { name: appName, scheme }, screens });
}
