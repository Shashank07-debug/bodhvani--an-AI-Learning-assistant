import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg", "icons/icon-192.svg", "icons/icon-512.svg"],
      manifest: {
        name: "Bodhvani",
        short_name: "Bodhvani",
        description: "Voice-first Socratic learning in 11 Indian languages.",
        theme_color: "#0C0E14",
        background_color: "#0C0E14",
        display: "standalone",
        orientation: "portrait-primary",
        start_url: "/",
        scope: "/",
        icons: [
          {
            src: "icons/icon-192.svg",
            sizes: "192x192",
            type: "image/svg+xml",
            purpose: "any",
          },
          {
            src: "icons/icon-512.svg",
            sizes: "512x512",
            type: "image/svg+xml",
            purpose: "any maskable",
          },
        ],
      },
      workbox: {
        // Precache only the lean app shell & icons — NEVER the ~3.5 MB lazy Mermaid/diagram chunks.
        globPatterns: ["**/*.{js,css,html,svg,png,woff2}"],
        globIgnores: [
          "**/og-image.png",
          "**/mermaid*.js",
          "**/cytoscape*.js",
          "**/cynefin*.js",
          "**/katex*.js",
          "**/cose-bilkent*.js",
          "**/d3-scale*.js",
          "**/dagre*.js",
          "**/layout-*.js",
          "**/swimlanes*.js",
          "**/channel-*.js",
          "**/chunk-*.js",
          "**/sizeCapture-*.js",
          "**/*Diagram*.js",
          "**/*-definition-*.js",
        ],
        navigateFallback: "/index.html",
        navigateFallbackDenylist: [/^\/api\//],
        runtimeCaching: [
          {
            // Never cache authenticated API responses or external API calls
            urlPattern: ({ url }) =>
              url.pathname.startsWith("/api/") ||
              url.hostname.includes("bodhvani.duckdns.org"),
            handler: "NetworkOnly",
          },
          {
            // Cache lazy Mermaid/diagram assets only after the user actually opens a diagram
            urlPattern: ({ url }) =>
              url.pathname.startsWith("/assets/") &&
              /(mermaid|cytoscape|cynefin|katex|Diagram|definition|dagre|cose-bilkent|swimlanes)/i.test(
                url.pathname,
              ),
            handler: "CacheFirst",
            options: {
              cacheName: "bodhvani-diagrams-runtime",
              expiration: {
                maxEntries: 60,
                maxAgeSeconds: 60 * 60 * 24 * 14,
              },
            },
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    proxy: {
      "/api": {
        target: "https://bodhvani.duckdns.org",
        changeOrigin: true,
        configure: (proxy) => {
          proxy.on("proxyReq", (req) => req.removeHeader("origin"));
        },
      },
    },
    port: 5173,
    strictPort: true,
  },
  preview: {
    port: 5173,
    strictPort: true,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          "react-vendor": ["react", "react-dom", "react-router-dom"],
          "query-vendor": ["@tanstack/react-query", "zustand", "zod"],
          "gsap-vendor": ["gsap"],
        },
      },
    },
  },
});
