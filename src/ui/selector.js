/** "Arma su regalo": peso → talla → cantidad → agregar al pedido. */
import { TILIN, PRESENTACIONES, tallaDe } from "../data/catalogo.js";
import { FRASES_TALLA } from "../data/textos.js";
import { $, $$, el, sinMovimiento } from "../lib/dom.js";
import { miles } from "../lib/formato.js";
import { pedido } from "../pedido/estado.js";
import { claveTilin, nombrePresentacion } from "../pedido/lineas.js";
import * as mascota from "./mascota.js";

let talla = "m";
let cantidad = 6;

function opcion(d, n, nombre, precio, extra, mini) {
  const input = el("input", { type: "radio", name: "cantidad", value: n, checked: n === cantidad, on: { change: () => (cantidad = n) } });
  return el("label", { className: mini ? "opcion opcion-mini" : "opcion" }, [
    input,
    el("span", { className: "opcion-nombre", text: nombre }, extra ? el("em", { text: extra }) : null),
    el("span", { className: "opcion-precio", text: `S/ ${miles(precio)}` }, n > 1 ? el("small", { text: `S/ ${d.promo.toFixed(2)} c/u` }) : null),
  ]);
}

function pintarOpciones(d) {
  const base = [opcion(d, 1, "1 unidad", d.unidad)];
  const mayor = [];
  PRESENTACIONES.forEach((p) => {
    if (p.base) base.push(opcion(d, p.n, p.nombre, d.promo * p.n, `Ahorras S/ ${miles((d.unidad - d.promo) * p.n).replace(/\.00$/, "")}`));
    else mayor.push(opcion(d, p.n, nombrePresentacion(p), d.promo * p.n, p.regalo || p.nombre, true));
  });
  $("opciones-base").replaceChildren(...base);
  $("opciones-mayor").replaceChildren(...mayor);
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
  pintarOpciones(d);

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
  $("res-agregar").addEventListener("click", () => pedido.agregar(claveTilin(talla, cantidad)));
  pintarPeso(false);
}
