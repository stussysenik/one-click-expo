/**
 * IR → complete Expo Router app tree ("the Create-mode projection").
 *
 * emitDocument (packages/ir) renders screens; this package renders the project
 * around them: root layout, package.json, app.json, tsconfig, babel/metro,
 * gitignore, README. Deterministic end to end — same IR document, same bytes.
 * Nothing is guessed: app identity comes from doc.app, routes from the screens.
 */
import { realpathSync } from "node:fs";
import { buildDocument, emitDocument, type IRDocument } from "@oneclick/ir";
import type { EmittedFile } from "@oneclick/ir";

export interface EmitAppOptions {
  /** Absolute path to the @oneclick/design-tokens package root (for the file: dependency). */
  designTokensPath: string;
}

export interface EmittedApp {
  files: EmittedFile[];
}

const HEADER = `/** GENERATED from the OneClick IR — do not edit. Edits belong in the IR; this app is a projection of it. */`;

function layoutFile(doc: IRDocument): string {
  const lines: string[] = [
    HEADER,
    `import { Stack } from "expo-router";`,
    `import { StatusBar } from "expo-status-bar";`,
    `import { tokens } from "@oneclick/design-tokens";`,
    ``,
    `export default function RootLayout() {`,
    `  return (`,
    `    <>`,
    `      <StatusBar style="dark" />`,
    `      <Stack`,
    `        screenOptions={{`,
    `          headerStyle: { backgroundColor: tokens.color["surface"]["base"] },`,
    `          headerShadowVisible: false,`,
    `          headerTintColor: tokens.color["ink"]["900"],`,
    `        }}`,
    `      />`,
    `    </>`,
    `  );`,
    `}`,
    ``,
  ];
  void doc;
  return lines.join("\n");
}

function packageJson(doc: IRDocument, designTokensPath: string): string {
  const deps: Record<string, string> = {
    "@oneclick/design-tokens": `file:${designTokensPath}`,
    expo: "~58.0.25",
    "expo-constants": "~58.0.16",
    "expo-linking": "~58.0.17",
    "expo-router": "~58.0.31",
    "expo-secure-store": "~58.0.3",
    "expo-status-bar": "~58.0.5",
    react: "19.3.1",
    "react-dom": "19.3.1",
    "react-native": "0.88.1",
    "react-native-safe-area-context": "^5.11.1",
    "react-native-screens": "^4.30.1",
    "react-native-web": "^0.21.4",
  };
  const pkg = {
    name: `@oneclick-emitted/${doc.app.scheme}`,
    version: "0.1.0",
    private: true,
    main: "expo-router/entry",
    scripts: {
      start: "expo start",
      ios: "expo run:ios",
      android: "expo run:android",
      typecheck: "tsc --noEmit",
    },
    dependencies: deps,
    devDependencies: {
      "@types/react": "^19.1.0",
      typescript: "~5.9.3",
    },
  };
  return JSON.stringify(pkg, null, 2) + "\n";
}

function appJson(doc: IRDocument): string {
  const app = {
    expo: {
      name: doc.app.name,
      slug: doc.app.scheme,
      version: "1.0.0",
      orientation: "portrait",
      scheme: doc.app.scheme,
      userInterfaceStyle: "light",
      newArchEnabled: true,
      ios: { supportsTablet: true, bundleIdentifier: `app.oneclick.${doc.app.scheme.replace(/-/g, "")}` },
      android: { package: `app.oneclick.${doc.app.scheme.replace(/-/g, "")}` },
      web: { bundler: "metro", output: "static" },
      plugins: ["expo-router"],
      extra: { eas: { projectId: "" } },
    },
  };
  return JSON.stringify(app, null, 2) + "\n";
}

function metroConfig(designTokensPath: string): string {
  const real = realpathSync(designTokensPath);
  return `// GENERATED — Metro wiring for the file: design-tokens dependency (npm symlinks outside this root).
const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const projectRoot = __dirname;
const tokensRealPath = ${JSON.stringify(real)};

const config = getDefaultConfig(projectRoot);

config.watchFolders = [tokensRealPath];
config.resolver.nodeModulesPaths = [
  path.join(projectRoot, "node_modules"),
  tokensRealPath,
];

module.exports = config;
`;
}

function tsconfig(): string {
  return JSON.stringify(
    {
      extends: "expo/tsconfig.base",
      compilerOptions: { strict: true, resolveJsonModule: true },
      include: ["**/*.ts", "**/*.tsx", ".expo/types/**/*.ts"],
    },
    null,
    2,
  ) + "\n";
}

function babelConfig(): string {
  return `module.exports = function (api) {
  api.cache(true);
  return {
    presets: ["babel-preset-expo"],
  };
};
`;
}

function gitignore(): string {
  return ["node_modules/", ".expo/", "dist/", "web-build/", "expo-env.d.ts", "ios/", "android/", ""].join("\n");
}

function readme(doc: IRDocument): string {
  return [
    `# ${doc.app.name}`,
    ``,
    `Generated from the OneClick IR — edit the IR, re-emit, never hand-edit these files.`,
    ``,
    `- scheme: \`${doc.app.scheme}\``,
    `- screens: ${doc.screens.map((s) => `\`${s.route}\``).join(", ")}`,
    ``,
    `Run: \`npm install && npm run start\``,
    ``,
  ].join("\n");
}

/** Emit the complete app tree for a document that passed buildDocument validation. */
export function emitApp(doc: IRDocument, options: EmitAppOptions): EmittedApp {
  const screens = emitDocument(doc);
  const files: EmittedFile[] = [
    { path: "app/_layout.tsx", content: layoutFile(doc) },
    ...screens,
    { path: "package.json", content: packageJson(doc, options.designTokensPath) },
    { path: "app.json", content: appJson(doc) },
    { path: "tsconfig.json", content: tsconfig() },
    { path: "babel.config.js", content: babelConfig() },
    { path: "metro.config.js", content: metroConfig(options.designTokensPath) },
    { path: ".gitignore", content: gitignore() },
    { path: "README.md", content: readme(doc) },
  ];
  return { files };
}

export { buildDocument };
