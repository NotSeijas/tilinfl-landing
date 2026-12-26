/**
 * Panel "Tu pedido": hoja inferior en celular, panel lateral en PC.
 * Pinta las líneas, el total, los números de ventas y el botón de WhatsApp.
 */
import { NUMEROS_VENTAS } from "../config.js";
import { $, $$, el, icono, reanimar } from "../lib/dom.js";
import { solesMiles, telefono } from "../lib/formato.js";
import { pedido } from "../pedido/estado.js";
import { mensajePedido, enlaceWhatsApp } from "../pedido/whatsapp.js";
import { registrarConversion } from "../analitica.js";
import { avisar } from "./aviso.js";
import * as mascota from "./mascota.js";
import { AL_AGREGAR } from "../data/textos.js";

let ultimoFoco = null;
let actual = { lineas: [], total: 0, cuenta: 0 };

function filaLinea(l) {
  const nombre = el(
    "span",
    { className: "item-nombre", text: l.nombre },
    l.promo ? el("span", { className: "item-promo", text: "Precio por mayor desde 6 unidades" }) : null,
  );
  const boton = (etiqueta, nombreIcono, delta) =>
    el("button", { type: "button", "aria-label": etiqueta, on: { click: () => pedido.cambiar(l.clave, delta) } }, icono(nombreIcono));
  return el("li", {}, [
    nombre,
    el("span", { className: "item-precio", text: solesMiles(l.subtotal) }),
    el("div", { className: "cantidad" }, [
      boton("Quitar uno", "menos", -1),
      el("span", { "aria-live": "polite", text: l.cant }),
      boton("Agregar uno", "mas", 1),
    ]),
  ]);
}

function vacio() {
  return el("li", { className: "vacio" }, [
    icono("bolsa"),
    el("p", { text: "Tu pedido está vacío." }),
    el("a", { href: "#elegir", "data-cerrar": true, text: "Elegir según su peso" }),
  ]);
}

function pintar(datos) {
  actual = datos;
  const { lineas, total, cuenta, bonos, numero, motivo } = datos;

  $$(".contador").forEach((c) => {
    c.textContent = cuenta;
    if (motivo === "agregado") reanimar(c, "salta");
  });
  $("barra-total").textContent = solesMiles(total);
  $("pedido-total").textContent = solesMiles(total);
  document.body.classList.toggle("con-pedido", cuenta > 0);

  $("pedido-lista").replaceChildren(...(cuenta ? lineas.map(filaLinea) : [vacio()]));
  $("pedido-bonos").replaceChildren(
    ...bonos.map((b) =>
      el("div", { className: "fila bono" }, [
        el("span", { text: `Regalo ${b.titulo} (tú eliges el tamaño)` }),
        el("strong", { text: b.texto.replace(" de regalo", "") }),
      ]),
    ),
  );

  const btn = $("btn-whatsapp");
  btn.toggleAttribute("aria-disabled", !cuenta);
  btn.href = cuenta && numero ? enlaceWhatsApp(numero, mensajePedido(lineas, total, bonos)) : "#";

  $$("#numeros-lista input").forEach((i) => (i.checked = i.value === numero));

  if (motivo === "agregado") {
    avisar("Agregado a tu pedido");
    mascota.decir(AL_AGREGAR, "salta");
  }
}

function pintarNumeros() {
  const lista = $("numeros-lista");
  lista.replaceChildren(
    ...NUMEROS_VENTAS.map((n) => el("label", {}, [el("input", { type: "radio", name: "numero", value: n }), el("span", { text: telefono(n) })])),
  );
  lista.addEventListener("change", (e) => {
    pedido.elegirNumero(e.target.value);
    $("numeros-titulo").textContent = "¿A qué número quieres escribir?";
  });
}

function enviar(e) {
  e.preventDefault();
  if (!actual.cuenta) return;
  if (!pedido.numero) {
    reanimar($("numeros"), "tiembla");
    $("numeros-titulo").textContent = "Elige un número para continuar";
    return;
  }
  const destino = $("btn-whatsapp").href;
  registrarConversion(actual.total, () => window.location.assign(destino));
}

export function abrir() {
  ultimoFoco = document.activeElement;
  $("pedido").classList.add("abierto");
  $("pedido").setAttribute("aria-hidden", "false");
  $("pedido").inert = false;
  $("velo").classList.add("abierto");
  document.body.classList.add("sin-scroll");
  mascota.esconder(true);
  setTimeout(() => $("cerrar-pedido").focus(), 60);
}

export function cerrar() {
  const panel = $("pedido");
  if (!panel.classList.contains("abierto")) return;
  panel.classList.remove("abierto");
  panel.setAttribute("aria-hidden", "true");
  panel.inert = true;
  $("velo").classList.remove("abierto");
  document.body.classList.remove("sin-scroll");
  mascota.esconder(false);
  ultimoFoco?.focus?.();
}

/** En celular, deslizar la hoja hacia abajo la cierra. */
function arrastre() {
  const hoja = $("pedido");
  let y0 = null;
  let dy = 0;
  let t0 = 0;
  hoja.addEventListener("pointerdown", (e) => {
    if (innerWidth >= 980 || !e.target.closest(".pedido-asa, .pedido-cabeza")) return;
    y0 = e.clientY;
    dy = 0;
    t0 = performance.now();
    hoja.setPointerCapture(e.pointerId);
    hoja.style.transition = "none";
  });
  hoja.addEventListener("pointermove", (e) => {
    if (y0 === null) return;
    dy = Math.max(0, e.clientY - y0);
    hoja.style.transform = `translateY(${dy}px)`;
  });
  const fin = () => {
    if (y0 === null) return;
    const velocidad = dy / Math.max(1, performance.now() - t0);
    hoja.style.transition = "";
    hoja.style.transform = "";
    if (dy > 120 || velocidad > 0.5) cerrar();
    y0 = null;
  };
  hoja.addEventListener("pointerup", fin);
  hoja.addEventListener("pointercancel", fin);
}

export function iniciarPanelPedido() {
  $("pedido").inert = true;
  pintarNumeros();
  pedido.suscribir(pintar);
  $("btn-whatsapp").addEventListener("click", enviar);
  $("abrir-pedido").addEventListener("click", abrir);
  $("barra-pedido").addEventListener("click", abrir);
  $("cerrar-pedido").addEventListener("click", cerrar);
  $("velo").addEventListener("click", cerrar);
  $("pedido").addEventListener("click", (e) => e.target.closest("[data-cerrar]") && cerrar());
  arrastre();
}
