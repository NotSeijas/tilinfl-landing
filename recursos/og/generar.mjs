// Genera recursos/og/og.png desde recursos/og/og.html con Chrome sin ventana.
// Uso: npm run og, y luego guardarlo como public/images/og-tilin-2027.jpg (JPG calidad ~85, ~130 KB)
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

const pagina = pathToFileURL(resolve("recursos/og/og.html")).href;
const salida = resolve("recursos/og/og.png");
execFileSync(chrome, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files", "--virtual-time-budget=3000", "--window-size=1200,630", `--screenshot=${salida}`, pagina], { stdio: "inherit" });
console.log("Listo:", salida);
