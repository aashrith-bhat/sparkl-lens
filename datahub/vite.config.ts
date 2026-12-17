import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icon-180.png", "icon-192.png", "icon-512.png", "icon-512-maskable.png"],
      manifest: {
        name: "SparkL Lens — Student & Educator Records",
        short_name: "SparkL Lens",
        description:
          "UID-first student lookup, redesigned student and educator profiles, marks, exams, tracker remarks, media placeholders, attendance, learning records and observations prototype for Project SparkL using simulated records.",
        theme_color: "#17352B",
        background_color: "#F6F3EC",
        display: "standalone",
        start_url: "/",
        scope: "/",
        icons: [
          { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
          { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
          {
            src: "/icon-512-maskable.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,woff2}"],
        navigateFallback: "/index.html",
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  server: { port: 5180, host: true },
  preview: { port: 4180, host: true },
});
