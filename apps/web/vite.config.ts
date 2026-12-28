import { outline } from "./src/features/learn/basics/outline-data.js";
import { readFileSync } from "node:fs";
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
      name: "course-outline",
      apply: "build",
      enforce: "pre",
      load(id) {
        if (id.endsWith("/learn/basics/outline-data.ts"))
          return "export const outline=" + JSON.stringify(outline);
      },
    },
    {
      name: "page-shell",
      transformIndexHtml: {
        order: "pre",
        handler(html) {
          const title = html.match(/<title>(.*?) ·/)![1]!;
          const french: Record<string, string> = {
            Playground: "Bac à sable",
            Learn: "Apprendre",
            Practice: "S’entraîner",
            Challenges: "Défis",
            Profile: "Profil",
            Privacy: "Confidentialité",
          };
          return html.replace("<!--launch-->", () =>
            readFileSync(new URL("./src/launch.html", import.meta.url), "utf8")
              .replace("__TITLE__", title)
              .replace("__FRENCH__", french[title] ?? title),
          );
        },
      },
    },
    {
      name: "page-preload",
      apply: "build",
      transformIndexHtml: {
        order: "post",
        handler(html, { chunk, bundle }) {
          if (!chunk || !bundle) return html;
          const files = new Set<string>();
          function include(file: string) {
            const asset = bundle?.[file];
            if (!asset || asset.type !== "chunk" || files.has(file)) return;
            files.add(file);
            asset.imports.forEach(include);
          }
          chunk.dynamicImports.forEach(include);
          return [...files]
            .filter((file) => !html.includes(file))
            .map((file) => ({
              tag: "link",
              injectTo: "head" as const,
              attrs: {
                rel: "modulepreload",
                crossorigin: true,
                href: "./" + file,
              },
            }));
        },
      },
    },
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
        privacy: fileURLToPath(new URL("privacy.html", import.meta.url)),
        profile: fileURLToPath(new URL("profile.html", import.meta.url)),
        practice: fileURLToPath(new URL("practice.html", import.meta.url)),
        challenges: fileURLToPath(new URL("challenges.html", import.meta.url)),
        learn: fileURLToPath(new URL("learn.html", import.meta.url)),
      },
    },
  },
});
