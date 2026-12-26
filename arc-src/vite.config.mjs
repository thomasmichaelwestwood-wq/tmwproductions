import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// ThreeUI bundles optional variants of the arc that this site never shows.
// Swapping them for an empty module keeps about 1 MB of unused files out of /hero-arc.
const skipUnusedVariants = {
  name: "skip-unused-arc-variants",
  enforce: "pre",
  resolveId(source, importer) {
    if (importer?.includes("/predictive-arc/") && /\/(neuform-isolated|ribbon-field)\//.test(source)) {
      return "\0unused-arc-variant";
    }
  },
  load(id) {
    if (id === "\0unused-arc-variant") return "export {};";
  },
};

// Builds plain JS/CSS with fixed filenames that static HTML pages can link to.
export default defineConfig({
  base: "./",
  plugins: [skipUnusedVariants, react()],
  build: {
    outDir: "../hero-arc",
    emptyOutDir: true,
    rollupOptions: {
      input: fileURLToPath(new URL("./hero-arc.tsx", import.meta.url)),
      output: {
        entryFileNames: "hero-arc.js",
        chunkFileNames: "chunks/[name].js",
        assetFileNames: "[name][extname]",
      },
    },
  },
});
