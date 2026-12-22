import { defineConfig } from "astro/config";

// Astro static output only. No SSR adapter: the public pages are prerendered
// and served by Cloudflare Workers Static Assets (see wrangler.jsonc).
export default defineConfig({
  output: "static",
  site: "https://koko.yoursmileistheremedy.workers.dev",
  build: {
    format: "directory",
    inlineStylesheets: "never",
  },
  devToolbar: {
    enabled: false,
  },
});
