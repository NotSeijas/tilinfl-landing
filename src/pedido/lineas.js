/**
 * Claves de producto del pedido. El pedido guardado en el navegador solo
 * contiene { clave, cant }: nombre y precio salen siempre del catálogo, así
 * un precio editado a mano en localStorage nunca llega al mensaje de WhatsApp.
 *
 *   p-1, m-6, g-144 …   Tilin FL por talla y cantidad de pastillas
 *   pack-0 … pack-2     Pack 360° por rango de peso
 *   matax-0-6 …         Matax (producto, unidades)
 */
import { TILIN, PRESENTACIONES, PACK360, MATAX, MATAX_OPCIONES } from "../data/catalogo.js";
import { soles } from "../lib/formato.js";

export const claveTilin = (talla, n) => `${talla}-${n}`;
export const clavePack = (i) => `pack-${i}`;
export const claveMatax = (i, n) => `matax-${i}-${n}`;

/** Nombre corto de una presentación de Tilin FL (para la página). */
export const nombrePresentacion = (p) => (p.base ? p.nombre : `${p.n} pastillas`);

function tilin(talla, n) {
  const d = TILIN[talla];
  if (!d) return null;
  if (n === 1) return { nombre: `${d.titulo} · Unidad`, precio: d.unidad, producto: d.nombre, talla, unidades: 1 };
  const p = PRESENTACIONES.find((x) => x.n === n);
  if (!p) return null;
  // La bonificación no va en el nombre: se calcula sobre el total del tamaño (ver carrito.bonificaciones)
  return {
    nombre: `${d.titulo} · ${nombrePresentacion(p)} (${soles(d.promo)} c/u)`,
    precio: d.promo * n,
    producto: d.nombre,
    talla,
    unidades: n,
  };
}

function pack(i) {
  const p = PACK360[i];
  return p ? { nombre: `Pack Tilin 360° · ${p.peso}`, precio: p.precio, producto: "PACK TILIN 360", unidades: 0 } : null;
}

function matax(i, n) {
  const m = MATAX[i];
  const o = MATAX_OPCIONES.find((x) => x.n === n);
  return m && o ? { nombre: `${m.nombre} · ${o.t}`, precio: m.precio * o.n, producto: m.nombre, unidades: 0 } : null;
}

/** Devuelve los datos de catálogo de una clave, o null si la clave no existe. */
export function resolver(clave) {
  if (typeof clave !== "string" || clave.length > 20) return null;
  let m;
  if ((m = /^([pmg])-(\d{1,3})$/.exec(clave))) return tilin(m[1], Number(m[2]));
  if ((m = /^pack-(\d)$/.exec(clave))) return pack(Number(m[1]));
  if ((m = /^matax-(\d)-(\d{1,2})$/.exec(clave))) return matax(Number(m[1]), Number(m[2]));
  return null;
}
