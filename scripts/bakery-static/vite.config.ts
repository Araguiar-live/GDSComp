import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "../..");
const srcDir = resolve(repoRoot, "src");

/** Static Ease & Co. page for Render. The playground MPA stays on its own config. */
export default defineConfig({
  root: here,
  publicDir: resolve(repoRoot, "public"),
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: [{ find: /^@\//, replacement: `${srcDir}/` }],
  },
  build: {
    outDir: resolve(repoRoot, "bakery-dist"),
    emptyOutDir: true,
  },
});
