import { defineConfig, triggers } from "cf/config";

export default defineConfig({
  worker: {
    name: "portfolio",
    compatibilityDate: "2026-12-01",
    // A route instead of a Custom Domain: infra declares the apex DNS record, and a Custom
    // Domain would replace it. Pin takuk.me by ID so that a deployment does not look the
    // zone up by name.
    triggers: [triggers.fetch({ pattern: "takuk.me/*", zone: "e5f785a1c55a37a4b7c65ee832002237" })],
    workersDev: false,
    previewUrls: false,
  },
});
