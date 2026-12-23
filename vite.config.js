import { defineConfig } from "vite";
import { resolve } from "node:path";

/**
 * Política de seguridad de contenido (CSP). GitHub Pages no permite cabeceras
 * HTTP propias, así que va como <meta> en cada página del build.
 * - Sin 'unsafe-inline' ni 'unsafe-eval': solo scripts y estilos propios.
 * - Google: gtag de Google Ads y el mapa embebido.
 * En desarrollo no se aplica (Vite inyecta estilos en línea para recargar en caliente).
 */
const GOOGLE_ADS = [
  "https://www.googletagmanager.com",
  "https://www.googleadservices.com",
  "https://googleads.g.doubleclick.net",
  "https://*.doubleclick.net",
  "https://www.google.com",
  "https://www.google.com.pe",
];

const CSP = [
  "default-src 'self'",
  `script-src 'self' ${GOOGLE_ADS.join(" ")}`,
  "style-src 'self'",
  "font-src 'self'",
  `img-src 'self' data: ${GOOGLE_ADS.join(" ")}`,
  "media-src 'self'",
  `connect-src 'self' ${GOOGLE_ADS.join(" ")} https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com`,
  "frame-src https://www.google.com https://*.doubleclick.net https://www.googletagmanager.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
  "upgrade-insecure-requests",
].join("; ");

const politicaSeguridad = () => ({
  name: "politica-seguridad",
  apply: "build",
  transformIndexHtml: (html) => html.replace("<head>", `<head>\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />`),
});

export default defineConfig({
  plugins: [politicaSeguridad()],
  build: {
    target: "es2020",
    assetsInlineLimit: 0, // nada en data: dentro del CSS/JS, todo como archivo
    rollupOptions: {
      input: {
        inicio: resolve(import.meta.dirname, "index.html"),
        catalogo: resolve(import.meta.dirname, "catalogo/index.html"),
      },
    },
  },
  test: {
    environment: "jsdom",
  },
});
