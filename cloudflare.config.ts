import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "portfolio",
    compatibilityDate: "2026-12-01",
    // Always set this: without a route or domain in this file, cf turns workers.dev
    // on by default. risu729/infra manages the hostname.
    workersDev: false,
    previewUrls: false,
  },
});
