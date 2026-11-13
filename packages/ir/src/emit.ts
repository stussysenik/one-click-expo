/**
 * IR → Expo Router screen source. Deterministic: same document, byte-identical
 * output, every time. No heuristics, no guessing — the IR is already valid,
 * the token contract is already typed, this is a pure projection.
 */

import type { Action, IRDocument, IRNode, ScreenNode, StackNode, TextNode } from "./types.js";

export interface EmittedFile {
  /** Project-relative path, e.g. "app/settings/index.tsx". */
  path: string;
  content: string;
}

export function screenPath(route: string): string {
  if (route === "/") return "app/index.tsx";
  const segments = route.split("/").filter(Boolean);
  return `app/${segments.join("/")}/index.tsx`;
}

function assetPrefix(route: string): string {
  const depth = route === "/" ? 0 : route.split("/").filter(Boolean).length;
  return "../".repeat(depth + 1);
}

const INDENT = "  ";

/** JSON string for interpolation into emitted output, with `<` unicode-escaped — user data never breaks the JSX grammar. */
const jsString = (value: string) => JSON.stringify(value).replace(/</g, "\\u003C");

function indent(lines: string[], level: number): string[] {
  const pad = INDENT.repeat(level);
  return lines.map((line) => (line.length === 0 ? line : pad + line));
}

const VARIANT_STYLE: Record<NonNullable<TextNode["variant"]>, { size: string; weight: string }> = {
  title: { size: "xl", weight: "700" },
  body: { size: "base", weight: "400" },
  caption: { size: "xs", weight: "400" },
  label: { size: "sm", weight: "600" },
};

/** `["group"]["shade"]` — spread directly after `tokens.color`. */
function colorExpr(color?: TextNode["color"]): string {
  if (!color) return '["ink"]["900"]';
  return `["${color.group}"]["${color.shade}"]`;
}

function nodeNeedsRouter(node: IRNode): boolean {
  if (node.kind === "button") return node.action.type === "navigate";
  if (node.kind === "screen" || node.kind === "stack") return node.children.some(nodeNeedsRouter);
  return false;
}

function nodeUsesSubmit(node: IRNode): boolean {
  if (node.kind === "button") return node.action.type === "submit";
  if (node.kind === "screen" || node.kind === "stack") return node.children.some(nodeUsesSubmit);
  return false;
}

function nodeUsesCustom(node: IRNode): boolean {
  if (node.kind === "button") return node.action.type === "custom";
  if (node.kind === "screen" || node.kind === "stack") return node.children.some(nodeUsesCustom);
  return false;
}

function emitNode(node: IRNode, route: string): string[] {
  switch (node.kind) {
    case "screen":
      return node.children.flatMap((child) => emitNode(child, route));
    case "stack":
      return emitStack(node, route);
    case "text":
      return emitText(node);
    case "button":
      return emitButton(node);
    case "image":
      return emitImage(node, route);
    case "input":
      return emitInput(node);
  }
}

function emitStack(node: StackNode, route: string): string[] {
  const direction = node.direction === "horizontal" ? "row" : "column";
  const alignItems = node.align === "start" ? "flexStart" : node.align === "center" ? "center" : "stretch";
  const styleParts = [
    `flexDirection: "${direction}"`,
    `alignItems: "${alignItems}"`,
    ...(node.gap !== undefined ? [`gap: tokens.spacing["${node.gap}"]`] : []),
  ];
  const children = node.children.flatMap((child) => emitNode(child, route));
  return [`<View style={{ ${styleParts.join(", ")} }}>`, ...indent(children, 1), "</View>"];
}

function emitText(node: TextNode): string[] {
  const variant = node.variant ?? "body";
  const preset = VARIANT_STYLE[variant];
  const parts = [
    `fontSize: tokens.typography.sizes["${preset.size}"]`,
    `fontWeight: "${node.weight ?? preset.weight}"`,
    `color: tokens.color${colorExpr(node.color)}`,
    ...(node.align ? [`textAlign: "${node.align === "start" ? "left" : node.align === "end" ? "right" : "center"}"`] : []),
  ];
  return [`<Text style={{ ${parts.join(", ")} }}>{${jsString(node.value)}}</Text>`];
}

function emitButton(node: { kind: "button"; label: string; intent?: string; action: Action }): string[] {
  const intent = node.intent ?? "primary";
  const palette =
    intent === "primary"
      ? { bg: '["brand"]["500"]', fg: '["surface"]["base"]' }
      : intent === "secondary"
        ? { bg: '["surface"]["alt"]', fg: '["ink"]["600"]' }
        : { bg: '["status"]["danger"]', fg: '["surface"]["base"]' };
  const onPress =
    node.action.type === "navigate"
      ? `onPress={() => router.push(${jsString(node.action.route)})}`
      : node.action.type === "submit"
        ? `onPress={() => submitForm(${jsString(node.action.form)})}`
        : `onPress={() => customAction(${jsString(node.action.id)})}`;
  return [
    `<Pressable ${onPress} accessibilityRole="button" style={{ minHeight: 48, alignItems: "center", justifyContent: "center", paddingHorizontal: tokens.spacing["6"], borderRadius: tokens.radius.md, backgroundColor: tokens.color${palette.bg} }}>`,
    ...indent(
      [`<Text style={{ fontSize: tokens.typography.sizes["base"], fontWeight: "600", color: tokens.color${palette.fg} }}>{${jsString(node.label)}}</Text>`],
      1,
    ),
    `</Pressable>`,
  ];
}

function emitImage(node: { kind: "image"; src: string; alt: string }, route: string): string[] {
  const file = node.src.slice("asset:".length);
  const requirePath = `${assetPrefix(route)}assets/${file}`;
  return [`<Image source={require(${jsString(requirePath)})} accessibilityLabel={${jsString(node.alt)}} style={{ width: "100%", aspectRatio: 16 / 9 }} />`];
}

function emitInput(node: { kind: "input"; name: string; label: string; type?: string; required?: boolean }): string[] {
  const label = node.required ? `${node.label} (required)` : node.label;
  const keyboard =
    node.type === "email"
      ? ' keyboardType="email-address" autoCapitalize="none"'
      : node.type === "number"
        ? ' keyboardType="number-pad"'
        : "";
  const style =
    'style={{ minHeight: 48, borderWidth: 1, borderColor: tokens.color["surface"]["alt"], borderRadius: tokens.radius.md, paddingHorizontal: tokens.spacing["4"], fontSize: tokens.typography.sizes["base"], color: tokens.color["ink"]["900"] }}';
  return [`<TextInput${keyboard} placeholder={${jsString(label)}} accessibilityLabel={${jsString(label)}} ${style} />`];
}

function renderScreen(doc: IRDocument, screen: ScreenNode): string {
  const usesRouter = screen.children.some(nodeNeedsRouter);
  const usesSubmit = screen.children.some(nodeUsesSubmit);
  const usesCustom = screen.children.some(nodeUsesCustom);
  const children = screen.children.flatMap((node) => emitNode(node, screen.route));

  const parts: string[] = [
    `/**`,
    ` * GENERATED from the OneClick IR — do not edit. Edits belong in the IR; this file is a projection of it.`,
    ` * App: ${doc.app.name} (${doc.app.scheme}) · Screen: ${screen.name} · Route: ${screen.route}`,
    ` */`,
    `import { Image, Pressable, Text, TextInput, View } from "react-native";`,
  ];
  if (usesRouter) parts.push(`import { useRouter } from "expo-router";`);
  parts.push(`import { tokens } from "@oneclick/design-tokens";`);
  parts.push(``);
  parts.push(`export default function ${screen.name}() {`);
  if (usesRouter) parts.push(`  const router = useRouter();`);
  if (usesSubmit) parts.push(`  const submitForm = (form: string) => { /* B3: wire submit:<form> to a mutation */ void form; };`);
  if (usesCustom) parts.push(`  const customAction = (id: string) => { /* B3: wire custom:<id> to a handler */ void id; };`);
  parts.push(`  return (`);
  parts.push(`    <View style={{ flex: 1, padding: tokens.spacing["6"], backgroundColor: tokens.color["surface"]["base"], gap: tokens.spacing["4"] }}>`);
  parts.push(...indent(children, 3));
  parts.push(`    </View>`);
  parts.push(`  );`);
  parts.push(`}`);
  parts.push(``);
  return parts.join("\n");
}

export function emitDocument(doc: IRDocument): EmittedFile[] {
  return doc.screens.map((screen) => ({
    path: screenPath(screen.route),
    content: renderScreen(doc, screen),
  }));
}
