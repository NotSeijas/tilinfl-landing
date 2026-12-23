/** Cabecera, menú de celular, abanico de cajas de la portada y enlaces antiguos. */
import { $, $$, sinMovimiento } from "../lib/dom.js";
import { fijarPeso } from "./selector.js";
import * as panel from "./panel-pedido.js";
import * as mascota from "./mascota.js";

export function alternarMenu(forzar) {
  const menu = $("menu");
  const abrir = forzar ?? !menu.classList.contains("abierto");
  menu.classList.toggle("abierto", abrir);
  menu.setAttribute("aria-hidden", String(!abrir));
  menu.inert = !abrir;
  const btn = $("btn-menu");
  btn.setAttribute("aria-expanded", String(abrir));
  btn.setAttribute("aria-label", abrir ? "Cerrar menú" : "Abrir menú");
  $("cabecera").classList.toggle("con-fondo", abrir || scrollY > 20);
  document.body.classList.toggle("sin-scroll", abrir);
  mascota.esconder(abrir);
}

function alDesplazar() {
  const cabecera = $("cabecera");
  const abanico = $("abanico");
  let pendiente = false;
  const correr = () => {
    pendiente = false;
    if (!$("menu").classList.contains("abierto")) cabecera.classList.toggle("con-fondo", scrollY > 20);
    abanico?.classList.toggle("abre", scrollY > 40 && scrollY < innerHeight * 1.2);
  };
  addEventListener(
    "scroll",
    () => {
      if (pendiente) return;
      pendiente = true;
      requestAnimationFrame(correr);
    },
    { passive: true },
  );
  correr();
}

/** Las cajas de la portada llevan al selector con su talla ya elegida. */
function cajasPortada() {
  $$(".abanico .caja").forEach((b) =>
    b.addEventListener("click", () => {
      fijarPeso(Number(b.dataset.peso), false);
      $("elegir").scrollIntoView({ behavior: sinMovimiento() ? "auto" : "smooth" });
    }),
  );
}

/** Enlaces viejos compartidos por WhatsApp: #carrito y #productos. */
export function rutear() {
  if (location.hash === "#carrito") {
    panel.abrir();
    history.replaceState(null, "", location.pathname);
  } else if (location.hash === "#productos") $("elegir")?.scrollIntoView();
}

export function iniciarNavegacion() {
  $("menu").inert = true;
  $("btn-menu").addEventListener("click", () => alternarMenu());
  $("menu").addEventListener("click", (e) => e.target.closest("a") && alternarMenu(false));
  addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    panel.cerrar();
    if ($("menu").classList.contains("abierto")) alternarMenu(false);
  });
  addEventListener("hashchange", rutear);
  alDesplazar();
  cajasPortada();
}
