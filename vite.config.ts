import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { defineConfig, loadEnv, type Plugin } from "vite";

/**
 * GA4 injection.
 *
 * The measurement ID has exactly one home: VITE_GA_ID in .env (see
 * .env.example — one line, paste the id). This plugin replaces the marker in
 * index.html with the gtag snippet only when a real G- id is configured. With
 * no id, the marker becomes a plain comment: no placeholder ends up in the
 * HTML, and nothing ever requests googletagmanager.com.
 */
const GA_MARKER = "<!-- GA4:INJECT -->";
const GA_ID_PATTERN = /^G-[A-Z0-9]{4,}$/;

function ga4(measurementId: string): Plugin {
  return {
    name: "ga4-inject",
    transformIndexHtml(html) {
      if (!html.includes(GA_MARKER)) return html;

      const snippet = measurementId
        ? [
            `<script async src="https://www.googletagmanager.com/gtag/js?id=${measurementId}"></script>`,
            "<script>",
            "window.dataLayer = window.dataLayer || [];",
            "function gtag(){dataLayer.push(arguments);}",
            'gtag("js", new Date());',
            `gtag("config", "${measurementId}", { anonymize_ip: true });`,
            "</script>",
          ].join("\n    ")
        : "<!-- GA4 off: no VITE_GA_ID configured -->";

      return html.replace(GA_MARKER, snippet);
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const gaId = (env.VITE_GA_ID ?? "").trim();

  // Fail the build on a half-filled id instead of silently shipping a
  // placeholder (the old G-XXXXXXXXXX behaviour).
  if (gaId && (!GA_ID_PATTERN.test(gaId) || /X{4,}/.test(gaId))) {
    throw new Error(
      `VITE_GA_ID="${gaId}" is not a GA4 measurement ID (it looks like G-ABCD1234XY). ` +
        "Leave it empty to ship without analytics.",
    );
  }

  return {
    plugins: [react(), tailwindcss(), ga4(gaId)],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
      dedupe: ["react", "react/jsx-runtime", "react-dom", "react-dom/client"],
    },
    build: {
      target: "esnext",
      sourcemap: false,
      rollupOptions: {
        /**
         * Multi-page build. Static hosts (Netlify, Vercel, nginx, Apache) serve
         * the matching .html for each route; `404.html` is the conventional
         * not-found fallback on nearly every host.
         */
        input: {
          main: path.resolve(__dirname, "index.html"),
          thanks: path.resolve(__dirname, "thanks.html"),
          privacy: path.resolve(__dirname, "privacy.html"),
          terms: path.resolve(__dirname, "terms.html"),
          "404": path.resolve(__dirname, "404.html"),
        },
        output: {
          manualChunks: {
            "react-vendor": ["react", "react-dom"],
            motion: ["framer-motion"],
          },
        },
      },
    },
    server: {
      host: true,
      port: 5199,
      hmr: { overlay: false },
    },
  };
});
