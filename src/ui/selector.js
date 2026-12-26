/** "Arma su pedido": peso → talla → cantidad → agregar al pedido. */
import { TILIN, PRESENTACIONES, PROMO_DESDE, tallaDe, textoRegalo } from "../data/catalogo.js";
import { FRASES_TALLA } from "../data/textos.js";
import { $, $$, el, icono as svgIcono, sinMovimiento } from "../lib/dom.js";
import { miles } from "../lib/formato.js";
import { pedido } from "../pedido/estado.js";
import { claveTilin, nombrePresentacion } from "../pedido/lineas.js";
import { agregarVarios, conPrecios, pastillasTilin, regaloPorPastillas } from "../pedido/carrito.js";
import * as mascota from "./mascota.js";

let talla = "m";
/** Cantidad elegida de cada presentación del tamaño actual (pastillas por presentación → veces). */
let elegidas = {};
/** Lo que ya hay en el pedido, para calcular promo y regalo sobre el total del tamaño. */
let enPedido = [];

const MAX = 99;

function stepper(n, nombre) {
  const cant = elegidas[n] ?? 0;
  const boton = (etiqueta, icono, delta, deshabilitar) =>
    el(
      "button",
      { type: "button", "aria-label": `${etiqueta} ${nombre}`, disabled: deshabilitar, on: { click: () => cambiarCantidad(n, delta) } },
      svgIcono(icono),
    );
  return el("div", { className: "cantidad", role: "group", "aria-label": `Cantidad de ${nombre}` }, [
    boton("Quitar", "menos", -1, cant === 0),
    el("span", { "aria-live": "polite", text: cant }),
    boton("Agregar", "mas", 1, cant >= MAX),
  ]);
}

function opcion(d, n, nombre, precio, extra, mini) {
  const cant = elegidas[n] ?? 0;
  return el("div", { className: `opcion${mini ? " opcion-mini" : ""}${cant ? " elegida" : ""}`, "data-n": n }, [
    el("span", { className: "opcion-nombre", text: nombre }, extra ? el("em", { text: extra }) : null),
    el("span", { className: "opcion-precio", text: `S/ ${miles(precio)}` }, n > 1 ? el("small", { text: `S/ ${d.promo.toFixed(2)} c/u` }) : null),
    stepper(n, nombre),
  ]);
}

function pintarOpciones() {
  const d = TILIN[talla];
  const base = [opcion(d, 1, "1 unidad", d.unidad)];
  const mayor = [];
  PRESENTACIONES.forEach((p) => {
    if (p.base) base.push(opcion(d, p.n, p.nombre, d.promo * p.n, `Ahorras S/ ${miles((d.unidad - d.promo) * p.n).replace(/\.00$/, "")}`));
    else mayor.push(opcion(d, p.n, nombrePresentacion(p), d.promo * p.n, p.regalo ? textoRegalo(p.regalo) : p.nombre, true));
  });
  $("opciones-base").replaceChildren(...base);
  $("opciones-mayor").replaceChildren(...mayor);
  pintarResumen();
}

function cambiarCantidad(n, delta) {
  elegidas[n] = Math.max(0, Math.min(MAX, (elegidas[n] ?? 0) + delta));
  pintarOpciones();
  const foco = $("opciones").querySelector(`[data-n="${n}"] button:${delta > 0 ? "last-of-type" : "first-of-type"}`);
  if (foco && !foco.disabled) foco.focus();
  else $("opciones").querySelector(`[data-n="${n}"] button:not([disabled])`)?.focus();
}

const seleccion = () =>
  Object.entries(elegidas)
    .filter(([, cant]) => cant > 0)
    .map(([n, cant]) => ({ clave: claveTilin(talla, Number(n)), cant }));

/** Resumen en vivo: pastillas, total con promo y regalo según lo que ya hay en el pedido. */
function pintarResumen() {
  const d = TILIN[talla];
  const sel = seleccion();
  const caja = $("opciones-resumen");
  $("res-agregar").disabled = !sel.length;
  if (!sel.length) {
    caja.replaceChildren(el("span", { className: "resumen-vacio", text: "Elige cuántas quieres llevar con los botones + y −." }));
    return;
  }
  const lineas = conPrecios(agregarVarios(enPedido, sel));
  const claves = new Set(sel.map((x) => x.clave));
  let pastillas = 0;
  let total = 0;
  let promo = false;
  let sueltas = 0;
  lineas
    .filter((l) => claves.has(l.clave))
    .forEach((l) => {
      const cant = sel.find((x) => x.clave === l.clave).cant;
      pastillas += l.unidades * cant;
      total += l.precio * cant;
      if (l.unidades === 1) {
        sueltas += cant;
        promo = promo || l.promo;
      }
    });
  const enTotal = pastillasTilin(lineas);
  const regalo = regaloPorPastillas(enTotal);
  const notas = [];
  if (promo) notas.push(el("span", { className: "resumen-promo", text: `Precio por mayor aplicado: S/ ${d.promo.toFixed(2)} c/u` }));
  else if (sueltas && enTotal < PROMO_DESDE)
    notas.push(
      el("span", {
        className: "resumen-pista",
        text: `Desde ${PROMO_DESDE} pastillas (puedes combinar tamaños) pagas S/ ${d.promo.toFixed(2)} c/u. Te faltan ${PROMO_DESDE - enTotal}.`,
      }),
    );
  if (regalo) notas.push(el("span", { className: "resumen-regalo", text: `Bonificación: ${textoRegalo(regalo)} (tú eliges el tamaño)` }));
  caja.replaceChildren(
    el("span", { className: "resumen-total" }, [
      el("span", { text: `${pastillas} ${pastillas === 1 ? "pastilla" : "pastillas"}` }),
      el("strong", { text: `S/ ${miles(total)}` }),
    ]),
    ...notas,
  );
}

function agregarSeleccion() {
  const sel = seleccion();
  if (!sel.length) return;
  pedido.agregarVarios(sel);
  elegidas = {};
  pintarOpciones();
}

function mostrarTalla(t, anima = true) {
  const d = TILIN[t];
  const cambio = t !== talla;
  talla = t;
  $$(".tallas button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.talla === t)));
  $("resultado").dataset.talla = t;
  $("res-nombre").textContent = d.titulo;
  $("res-rango").textContent = d.rango;
  $("res-flu").textContent = d.flu;
  $("res-sil").textContent = d.sil;
  if (cambio) elegidas = {};
  pintarOpciones();

  const img = $("res-img");
  const poner = () => {
    img.src = d.img;
    img.alt = `Caja de ${d.titulo}`;
  };
  if (cambio && anima && !sinMovimiento()) {
    img.classList.add("cambia");
    setTimeout(() => {
      poner();
      requestAnimationFrame(() => img.classList.remove("cambia"));
    }, 180);
  } else poner();

  if (cambio) mascota.decir(FRASES_TALLA[t], "mira");
}

function pintarPeso(anima = true) {
  const rango = $("peso");
  const kg = Number(rango.value);
  rango.style.setProperty("--pct", `${((kg - rango.min) / (rango.max - rango.min)) * 100}%`);
  $("peso-numero").querySelector("b").textContent = Number.isInteger(kg) ? kg : kg.toFixed(1);
  mostrarTalla(tallaDe(kg), anima);
}

export function fijarPeso(kg, anima = true) {
  $("peso").value = kg;
  pintarPeso(anima);
}

export function iniciarSelector() {
  $("peso").addEventListener("input", () => pintarPeso());
  $$(".tallas button").forEach((b) => b.addEventListener("click", () => fijarPeso(Number(b.dataset.peso))));
  $("res-agregar").addEventListener("click", agregarSeleccion);
  pedido.suscribir(({ items }) => {
    enPedido = items;
    pintarResumen();
  });
  pintarPeso(false);
}
