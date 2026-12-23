/**
 * Guirnalda de luces y árbol de la portada. Se dibujan con JS para no usar
 * atributos style en el HTML (la CSP no permite estilos en línea).
 */
import { $, svg } from "../lib/dom.js";

const OSCURO = "#0a2219";
const CABLE = "#1d3b2f";
const COLORES_LUZ = ["#ff3b4e", "#f6c445", "#3fd17f", "#ffffff", "#5fb8ff"];

function guirnalda() {
  const tramos = 8;
  const ancho = 150;
  let cable = "M0 10";
  const luces = [];
  let k = 0;
  for (let s = 0; s < tramos; s++) {
    const x0 = s * ancho;
    cable += ` Q${x0 + ancho / 2} 44 ${x0 + ancho} 10`;
    for (const t of [0.2, 0.5, 0.8]) {
      const x = x0 + ancho * t;
      const y = 10 * (1 - t) ** 2 + 88 * t * (1 - t) + 10 * t * t;
      luces.push(
        svg("g", { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${Math.round((t - 0.5) * -40)})` }, [
          svg("rect", { x: -3.5, y: -1, width: 7, height: 7, rx: 1.5, fill: CABLE }),
          svg("ellipse", { className: "luz", cx: 0, cy: 13, rx: 6, ry: 9, fill: COLORES_LUZ[k % COLORES_LUZ.length], style: { "--k": k } }),
        ]),
      );
      k++;
    }
  }
  return svg("svg", { className: "guirnalda", viewBox: `0 0 ${tramos * ancho} 60`, "aria-hidden": "true" }, [
    svg("path", { d: cable, fill: "none", stroke: CABLE, "stroke-width": 2.5 }),
    ...luces,
  ]);
}

const ADORNOS = [
  [150, 92, "#c8162f"],
  [118, 150, "#f6c445"],
  [178, 140, "#fff"],
  [196, 176, "#c8162f"],
  [98, 200, "#c8162f"],
  [150, 196, "#f6c445"],
  [212, 232, "#f6c445"],
  [84, 250, "#fff"],
  [128, 246, "#c8162f"],
  [176, 262, "#fff"],
  [232, 272, "#c8162f"],
  [60, 282, "#f6c445"],
];
const FOCOS = [
  [104, 124],
  [128, 132],
  [152, 134],
  [176, 128],
  [196, 118],
  [82, 214],
  [112, 226],
  [146, 232],
  [180, 228],
  [214, 214],
  [66, 300],
  [104, 312],
  [150, 318],
  [196, 312],
  [236, 300],
];
const SILUETA = "M150 44 222 136h-30l58 92h-34l64 104H34l64-104H64l58-92H92z";

function arbol() {
  const trazo = { stroke: OSCURO, "stroke-width": 3.5, "stroke-linejoin": "round" };
  return svg("svg", { className: "arbol", viewBox: "0 0 300 380", "aria-hidden": "true" }, [
    svg("rect", { x: 132, y: 326, width: 36, height: 40, rx: 4, fill: "#6b3f22", stroke: OSCURO, "stroke-width": 3 }),
    svg("path", { d: SILUETA, fill: "#1f6b4a", ...trazo }),
    svg("path", { d: "M150 44 222 136h-30l58 92h-34l64 104H150z", fill: "#175a3d" }),
    svg("path", { d: SILUETA, fill: "none", ...trazo }),
    svg("path", {
      d: "M98 118q52 28 110 0M70 204q80 42 166 0M50 292q100 44 200 0",
      fill: "none",
      stroke: "#f6c445",
      "stroke-width": 3,
      "stroke-dasharray": "1 8",
      "stroke-linecap": "round",
    }),
    ...FOCOS.map(([cx, cy], k) => svg("circle", { className: "foco", cx, cy, r: 3.2, fill: "#ffe9a0", style: { "--k": k } })),
    ...ADORNOS.map(([cx, cy, fill], k) =>
      svg("circle", { className: "adorno", cx, cy, r: k % 3 ? 9 : 11, fill, stroke: OSCURO, "stroke-width": 2.5, style: { "--k": k } }),
    ),
    svg("path", {
      className: "punta",
      d: "M150 4l10 21 23 2-17 16 5 23-21-12-21 12 5-23-17-16 23-2z",
      fill: "#f6c445",
      stroke: OSCURO,
      "stroke-width": 3,
      "stroke-linejoin": "round",
    }),
  ]);
}

export function dibujarDecoracion() {
  $("guirnalda")?.replaceChildren(guirnalda());
  $("arbol")?.replaceWith(arbol());
}
