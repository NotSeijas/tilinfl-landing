/** Pack 360° y Matax en el mosaico "Más productos". */
import { PACK360, MATAX, MATAX_OPCIONES } from "../data/catalogo.js";
import { $, el, icono } from "../lib/dom.js";
import { soles } from "../lib/formato.js";
import { pedido } from "../pedido/estado.js";
import { clavePack, claveMatax } from "../pedido/lineas.js";

const botonMas = (etiqueta, alTocar) => el("button", { type: "button", className: "btn-mas", "aria-label": etiqueta, on: { click: alTocar } }, icono("mas"));

function pintarPack() {
  $("pack-lista").replaceChildren(
    ...PACK360.map((p, i) =>
      el("li", {}, [
        el("div", {}, [el("b", { text: p.peso }), el("small", { text: p.incluye })]),
        el("span", { className: "precio", text: soles(p.precio) }),
        botonMas(`Agregar Pack 360 de ${p.peso}`, () => pedido.agregar(clavePack(i))),
      ]),
    ),
  );
}

function tarjetaMatax(m, i) {
  let elegida = 0;
  const precio = el("strong", { text: soles(m.precio) });
  const botones = MATAX_OPCIONES.map((o, k) =>
    el("button", {
      type: "button",
      "aria-pressed": String(k === 0),
      text: o.t,
      on: {
        click: () => {
          elegida = k;
          botones.forEach((b, j) => b.setAttribute("aria-pressed", String(j === k)));
          precio.textContent = soles(m.precio * o.n);
        },
      },
    }),
  );
  return el("article", { className: "producto" }, [
    el("img", { src: m.img, alt: m.nombre, loading: "lazy", width: 900, height: 1273 }),
    el("div", { className: "producto-info" }, [
      el("h4", { text: m.nombre }),
      el("p", { text: m.texto }),
      el("div", { className: "segmento", role: "group", "aria-label": `Cantidad de ${m.nombre}` }, botones),
      el("div", { className: "producto-pie" }, [precio, botonMas(`Agregar ${m.nombre}`, () => pedido.agregar(claveMatax(i, MATAX_OPCIONES[elegida].n)))]),
    ]),
  ]);
}

export function iniciarProductos() {
  pintarPack();
  $("matax-lista").replaceChildren(...MATAX.map(tarjetaMatax));
}
