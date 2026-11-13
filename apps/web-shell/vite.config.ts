import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import UnoCSS from "@unocss/vite";

const here = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  plugins: [
    react(),
    UnoCSS({
      // SSOT: the fixture web app owns the Uno config; this shell renders it.
      configFile: resolve(here, "../fixture-web/uno.config.ts"),
    }),
  ],
  server: {
    fs: {
      // Serve the workspace: fixture-web sources + packages/design-tokens/dist
      allow: [resolve(here, "../..")],
    },
  },
  resolve: {
    dedupe: ["react", "react-dom", "react-router-dom"],
  },
});
