import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";

const config = {
  preprocess: vitePreprocess(),
  kit: {
    alias: {
      "@/*": "./path/to/lib/*",
      "$routes/*": "src/routes/*",
    },
  },
};

export default config;
