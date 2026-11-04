import tailwindcss from "@tailwindcss/vite";
import process from "node:process";
import { localFontFaces } from "./build/font-glyphs";

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2024-11-01",
  devtools: { enabled: process.env.NODE_ENV === "development" },
  // Keep shared font declarations in a cacheable stylesheet.
  features: { inlineStyles: false },
  routeRules: {
    "/": { prerender: true },
    "/blog": { prerender: true },
    "/blog/**": { prerender: true },
    "/desktop/**": {
      headers: {
        "cache-control": "public,max-age=86400,stale-while-revalidate=604800",
      },
    },
    "/mobile/**": {
      headers: {
        "cache-control": "public,max-age=86400,stale-while-revalidate=604800",
      },
    },
    "/icon/**": {
      headers: {
        "cache-control": "public,max-age=86400,stale-while-revalidate=604800",
      },
    },
    "/avatar/**": {
      headers: {
        "cache-control": "public,max-age=86400,stale-while-revalidate=604800",
      },
    },
  },
  nitro: {
    compressPublicAssets: true,
    prerender: { crawlLinks: true, routes: ["/", "/blog"] },
  },

  // 網站 meta 設定
  app: {
    head: {
      title: "體驗營最終任務 - 個人品牌網站",
      htmlAttrs: {
        lang: "zh-Hant",
      },
    },
  },
  modules: [
    "@nuxt/fonts",
    "@nuxt/content",
    "nuxt-clarity-analytics",
    "nuxt-gtag",
    "nuxt-aos",
  ],

  gtag: {
    id: "G-HJH56CLEWZ",
  },

  fonts: {
    families: await localFontFaces(new URL(".", import.meta.url)),
  },

  css: ["~/assets/css/main.css", "~/assets/css/fonts.css"],

  vite: {
    plugins: [tailwindcss()],
  },

  aos: {
    duration: 750,
    offset: 0,
    easing: "ease-out-quart",
    once: true,
  },

  runtimeConfig: {
    clarityId: process.env.NUXT_CLARITY_ID || "",
  },
});
