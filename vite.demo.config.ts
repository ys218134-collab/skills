import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { viteSingleFile } from "vite-plugin-singlefile";

// Standalone single-file build for sharing the alert widget demo outside this
// environment (e.g. emailing a client). Not part of the app's normal build —
// use `vite build --config vite.demo.config.ts`.
export default defineConfig({
  plugins: [react(), tailwindcss(), viteSingleFile()],
  build: {
    outDir: "dist-demo",
    assetsInlineLimit: 100_000_000,
    cssCodeSplit: false,
  },
});
