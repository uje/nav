import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vite";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";
import vercel from "@sveltejs/adapter-vercel";
import cloudflare from "@sveltejs/adapter-cloudflare";

export default defineConfig({
  plugins: [
    sveltekit({
      preprocess: vitePreprocess(),
      adapter: process.env.DEPLOY_TARGET === "cloudflare"
        ? cloudflare()
        : vercel({ runtime: "nodejs24.x" }),
    }),
  ],
});
