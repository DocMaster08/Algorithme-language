import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  build: {
    rolldownOptions: {
      input: {
        playground: fileURLToPath(new URL("index.html", import.meta.url)),
        practice: fileURLToPath(new URL("practice.html", import.meta.url)),
        challenges: fileURLToPath(new URL("challenges.html", import.meta.url)),
        learn: fileURLToPath(new URL("learn.html", import.meta.url)),
      },
    },
  },
});
