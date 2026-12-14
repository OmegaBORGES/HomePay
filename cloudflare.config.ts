import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "homekey",
    compatibilityDate: "2026-11-01",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "./worker/index.ts",
    assets: {
      notFoundHandling: "single-page-application",
      runWorkerFirst: ["/api/*"],
    },
    observability: {
      enabled: true,
    },
    env: {
      SUPABASE_URL: bindings.secret(),
      SUPABASE_ANON_KEY: bindings.secret(),
      ANTHROPIC_API_KEY: bindings.secret(),
    },
  },
});
