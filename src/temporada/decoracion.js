/**
 * Decoración de Año Nuevo: banderines bajo la cabecera y, en la portada,
 * un reloj a punto de dar las doce con fuegos artificiales.
 * Se dibujan con JS para no usar atributos style en el HTML (la CSP no permite estilos en línea).
 */
import { $, svg } from "../lib/dom.js";

const OSCURO = "#120f30";
const CORDEL = "#2a2660";
const COLORES_BANDERIN = ["#f6c445", "#d81b55", "#ffffff", "#3a3591", "#ffd95e", "#2ec4a6"];

/** Altura de una curva cuadrática (el cordel que cuelga entre dos puntos). */
const curva = (t, y0, yc, y1) => (1 - t) ** 2 * y0 + 2 * t * (1 - t) * yc + t * t * y1;

function banderines() {
  const tramos = 8;
  const ancho = 150;
  let cordel = "M0 8";
  const piezas = [];
  let k = 0;
  for (let s = 0; s < tramos; s++) {
    const x0 = s * ancho;
    cordel += ` Q${x0 + ancho / 2} 40 ${x0 + ancho} 8`;
    for (const t of [0.17, 0.39, 0.61, 0.83]) {
      const x = x0 + ancho * t;
      const y = curva(t, 8, 40, 8);
      piezas.push(
        svg("g", { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${Math.round((t - 0.5) * -34)})` }, [
          svg("path", {
            className: "banderin",
            d: "M-11 0h22l-11 24z",
            fill: COLORES_BANDERIN[k % COLORES_BANDERIN.length],
            stroke: OSCURO,
            "stroke-width": 2,
            "stroke-linejoin": "round",
            style: { "--k": k },
          }),
        ]),
      );
      k++;
    }
  }
  return svg("svg", { className: "guirnalda", viewBox: `0 0 ${tramos * ancho} 60`, "aria-hidden": "true" }, [
    svg("path", { d: cordel, fill: "none", stroke: CORDEL, "stroke-width": 2.5 }),
    ...piezas,
  ]);
}

/** Un fuego artificial: rayos y chispas que se abren desde un centro. */
function fuego(cx, cy, radio, color, k) {
  const partes = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    partes.push(
      svg("path", {
        d: `M${(c * radio * 0.35).toFixed(1)} ${(s * radio * 0.35).toFixed(1)}L${(c * radio).toFixed(1)} ${(s * radio).toFixed(1)}`,
        stroke: color,
        "stroke-width": 3.2,
        "stroke-linecap": "round",
      }),
      svg("circle", { cx: (c * radio * 1.2).toFixed(1), cy: (s * radio * 1.2).toFixed(1), r: 2.4, fill: color }),
    );
  }
  return svg("g", { transform: `translate(${cx} ${cy})` }, [svg("g", { className: "fuego", style: { "--k": k } }, partes)]);
}

function reloj() {
  const cx = 150;
  const cy = 168;
  const punto = (a, r) => `${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`;
  const marcas = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const larga = i % 3 === 0;
    return svg("path", { d: `M${punto(a, larga ? 68 : 76)}L${punto(a, 86)}`, stroke: OSCURO, "stroke-width": larga ? 6 : 3.5, "stroke-linecap": "round" });
  });
  const numero = (x, y, t) => svg("text", { x, y, "text-anchor": "middle", className: "reloj-numero", text: t });

  return svg("svg", { className: "arbol reloj", viewBox: "0 0 300 380", "aria-hidden": "true" }, [
    fuego(50, 66, 40, "#f6c445", 0),
    fuego(254, 50, 34, "#ff7aa2", 1),
    fuego(270, 176, 24, "#2ec4a6", 2),
    fuego(30, 196, 22, "#d81b55", 3),
    // asa y campanita
    svg("path", { d: "M124 64q26-34 52 0", fill: "none", stroke: OSCURO, "stroke-width": 7, "stroke-linecap": "round" }),
    svg("circle", { className: "campana", cx: 150, cy: 38, r: 11, fill: "#f6c445", stroke: OSCURO, "stroke-width": 3.5 }),
    // caja dorada y esfera
    svg("circle", { cx, cy, r: 112, fill: "#f6c445", stroke: OSCURO, "stroke-width": 4 }),
    svg("circle", { cx, cy, r: 104, fill: "none", stroke: "#fff3c4", "stroke-width": 3, "stroke-dasharray": "2 11", "stroke-linecap": "round" }),
    svg("circle", { cx, cy, r: 94, fill: "#fffaf0", stroke: OSCURO, "stroke-width": 4 }),
    ...marcas,
    numero(cx, 116, "12"),
    numero(212, 177, "3"),
    numero(88, 177, "9"),
    // la hora ya está en las 12; el minutero llega al terminar la carga
    svg("path", { d: `M${cx} ${cy}V${cy - 48}`, stroke: OSCURO, "stroke-width": 8, "stroke-linecap": "round" }),
    svg("g", { transform: `translate(${cx} ${cy})` }, [
      svg("path", { className: "minutero", d: "M0 12V-74", stroke: "#d81b55", "stroke-width": 5, "stroke-linecap": "round" }),
    ]),
    svg("circle", { cx, cy, r: 8, fill: "#d81b55", stroke: OSCURO, "stroke-width": 3 }),
  ]);
}

export function dibujarDecoracion() {
  $("guirnalda")?.replaceChildren(banderines());
  $("arbol")?.replaceWith(reloj());
}
