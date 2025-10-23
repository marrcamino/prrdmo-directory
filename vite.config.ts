import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import path from "path";

// https://vite.dev/config/
export default defineConfig({
  resolve: {
    alias: {
      $lib: path.resolve("./src/lib"),
      $routes: path.resolve("./src/routes"),
    },
  },
  server: {
    watch: {
      ignored: [
        "**/db.sqlite", // ignore file
        "**/api/**", // ignore everything inside "api" folder
      ],
    },
  },

  base: "./",
  build: {
    chunkSizeWarningLimit: 2000, // E ignore ra ang warning kay portable raman ni na web app
    rollupOptions: {
      output: {
        manualChunks: undefined, // disables code splitting
      },
    },
  },
  plugins: [
    tailwindcss(),
    svelte(),
    {
      name: "clean-and-reorder-html",
      apply: "build",
      transformIndexHtml(html) {
        // remove crossorigin and type="module"
        html = html
          .replace(/\s*crossorigin(="anonymous")?/g, "")
          .replace(/\s*type="module"/g, "");

        // find the <script> tag automatically (with its src)
        const scriptMatch = html.match(
          /<script\b[^>]*src="([^"]+)"[^>]*><\/script>/i
        );
        if (!scriptMatch) return html; // no script found, nothing to move

        const scriptTag = scriptMatch[0]; // full <script>...</script>

        // remove the original script tag
        html = html.replace(scriptTag, "");

        // insert it after <div id="app">
        html = html.replace(
          /(<div\s+id=["']app["'][^>]*><\/div>)/i,
          `$1\n\t\t${scriptTag
            .replace(/\s*type="module"/, "")
            .replace(/\s*crossorigin(="anonymous")?/, "")}`
        );

        return html;
      },
    },
  ],
});
