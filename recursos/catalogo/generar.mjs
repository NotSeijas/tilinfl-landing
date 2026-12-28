// Genera public/catalogo/catalogo-tilin-fl.pdf desde recursos/catalogo/catalogo.html con Chrome sin ventana.
// Uso: npm run catalogo   (necesita npm install para las fuentes de node_modules/@fontsource)
// Después, las imágenes de /catalogo (pagina-N.webp y portada.jpg) se sacan de ese PDF.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const candidatos = [
  process.env.CHROME,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/usr/bin/google-chrome",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].filter(Boolean);
const chrome = candidatos.find((c) => existsSync(c));
if (!chrome) throw new Error("No encontré Chrome ni Edge. Define la variable CHROME con su ruta.");

const pagina = pathToFileURL(resolve("recursos/catalogo/catalogo.html")).href;
const salida = resolve("public/catalogo/catalogo-tilin-fl.pdf");
execFileSync(
  chrome,
  [
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--allow-file-access-from-files",
    "--virtual-time-budget=5000",
    "--no-pdf-header-footer",
    `--print-to-pdf=${salida}`,
    pagina,
  ],
  { stdio: "inherit" },
);
console.log("Listo:", salida);
