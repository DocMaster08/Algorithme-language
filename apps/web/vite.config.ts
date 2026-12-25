import { fileURLToPath } from "node:url";
import { createHandler, accountConfig } from "./api/exercises.js";
import {
  defineConfig,
  loadEnv,
  type ViteDevServer,
  type PreviewServer,
} from "vite";

function attachAssistant(server: ViteDevServer | PreviewServer, dev = false) {
  const env = loadEnv(server.config.mode, server.config.envDir, [
    "GROQ_API_KEY",
    "GEMINI_API_KEY",
    "VITE_SUPABASE_",
  ]);
  const handler = createHandler(
    env.GROQ_API_KEY?.trim(),
    dev ? env.GEMINI_API_KEY?.trim() : undefined,
    accountConfig(env),
  );
  server.middlewares.use("/api/exercises", (req, res, next) => {
    handler(req, res).catch(next);
  });
}
export default defineConfig({
  plugins: [
    {
      name: "exercise-assistant",
      configureServer: (server) => attachAssistant(server, true),
      configurePreviewServer: (server) => attachAssistant(server),
    },
  ],
  base: "./",
  build: {
    rolldownOptions: {
      // Keep bilingual worked examples cacheable separately from the course.
      output: {
        codeSplitting: {
          groups: [
            {
              name: "lesson-applications",
              test: /learn[\\/]basics[\\/]reader[\\/](?:applications|application-kit|advanced|fac[\\/]depth[\\/]\w+)\.ts$/,
            },
            {
              name: "lesson-guides",
              test: /learn[\\/]basics[\\/](?:reader[\\/](?:\w+Guides|examples|model)|bac[\\/]programs)\.ts$/,
            },
          ],
        },
      },
      input: {
        playground: fileURLToPath(new URL("index.html", import.meta.url)),
        profile: fileURLToPath(new URL("profile.html", import.meta.url)),
        practice: fileURLToPath(new URL("practice.html", import.meta.url)),
        challenges: fileURLToPath(new URL("challenges.html", import.meta.url)),
        learn: fileURLToPath(new URL("learn.html", import.meta.url)),
      },
    },
  },
});
