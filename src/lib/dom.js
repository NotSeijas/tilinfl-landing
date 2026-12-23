/** Ayudas mínimas para el DOM. Nunca se inserta HTML con datos: todo va por textContent. */

export const $ = (id) => document.getElementById(id);
export const $$ = (selector, raiz = document) => [...raiz.querySelectorAll(selector)];

export const sinMovimiento = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

const SVG_NS = "http://www.w3.org/2000/svg";

/**
 * Crea un elemento. `props` acepta atributos, `className`, `text` (textContent),
 * `on` ({ evento: fn }) y `style` ({ "--var": valor }).
 */
export function el(tag, props = {}, hijos = []) {
  const nodo = document.createElement(tag);
  aplicar(nodo, props);
  nodo.append(...[].concat(hijos).filter((h) => h != null && h !== false));
  return nodo;
}

/** Igual que `el` pero en el espacio de nombres SVG. */
export function svg(tag, props = {}, hijos = []) {
  const nodo = document.createElementNS(SVG_NS, tag);
  aplicar(nodo, props);
  nodo.append(...[].concat(hijos).filter(Boolean));
  return nodo;
}

/** Ícono del sprite del documento (`<symbol id="i-...">`). */
export const icono = (nombre, props = {}) => svg("svg", { "aria-hidden": "true", ...props }, [svg("use", { href: `#i-${nombre}` })]);

function aplicar(nodo, { className, text, on, style, ...atributos }) {
  if (className) nodo.setAttribute("class", className);
  if (text != null) nodo.textContent = String(text);
  if (on) Object.entries(on).forEach(([evento, fn]) => nodo.addEventListener(evento, fn));
  if (style) Object.entries(style).forEach(([prop, valor]) => nodo.style.setProperty(prop, String(valor)));
  Object.entries(atributos).forEach(([nombre, valor]) => {
    if (valor === false || valor == null) return;
    nodo.setAttribute(nombre, valor === true ? "" : String(valor));
  });
}

/** Reinicia una animación CSS de clase (quita, fuerza reflow, pone). */
export function reanimar(nodo, clase) {
  nodo.classList.remove(clase);
  void nodo.offsetWidth;
  nodo.classList.add(clase);
}
