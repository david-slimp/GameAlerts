import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  server: {
    port: 8008,
    strictPort: true,
  },
  build: {
    sourcemap: false,
  },
});
