import { fileURLToPath } from "node:url";
import { createHandler } from "./api/exercises.js";
import {
  defineConfig,
  loadEnv,
  type ViteDevServer,
  type PreviewServer,
} from "vite";

function attachAssistant(server: ViteDevServer | PreviewServer) {
  const env = loadEnv(server.config.mode, server.config.envDir, "GROQ_API_KEY");
  const handler = createHandler(env.GROQ_API_KEY?.trim());
  server.middlewares.use("/api/exercises", (req, res, next) => {
    handler(req, res).catch(next);
  });
}
export default defineConfig({
  plugins: [
    {
      name: "exercise-assistant",
      configureServer: attachAssistant,
      configurePreviewServer: attachAssistant,
    },
  ],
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
