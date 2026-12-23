import { $ } from "../lib/dom.js";

let temporizador;

/** Mensaje corto arriba de la pantalla ("Agregado a tu pedido"). */
export function avisar(texto) {
  const caja = $("aviso");
  if (!caja) return;
  caja.textContent = texto;
  caja.classList.add("ver");
  clearTimeout(temporizador);
  temporizador = setTimeout(() => caja.classList.remove("ver"), 2000);
}
