/**
 * Lógica pura del pedido (sin DOM ni almacenamiento): validar lo guardado,
 * agregar/quitar y calcular precios con la promo de 6 unidades.
 */
import { MAX_CANTIDAD_LINEA } from "../config.js";
import { TILIN, PRESENTACIONES, PROMO_DESDE, textoRegalo } from "../data/catalogo.js";
import { resolver } from "./lineas.js";

/** Limpia lo que venga del navegador: claves válidas, cantidades enteras 1..99, sin duplicados. */
export function normalizar(crudo) {
  if (!Array.isArray(crudo)) return [];
  const porClave = new Map();
  for (const item of crudo.slice(0, 50)) {
    const clave = item?.clave;
    const cant = Number(item?.cant);
    if (!resolver(clave) || !Number.isInteger(cant) || cant < 1) continue;
    porClave.set(clave, Math.min(MAX_CANTIDAD_LINEA, (porClave.get(clave) ?? 0) + cant));
  }
  return [...porClave].map(([clave, cant]) => ({ clave, cant }));
}

export function agregar(items, clave) {
  if (!resolver(clave)) return items;
  const ya = items.find((i) => i.clave === clave);
  if (ya) return items.map((i) => (i === ya ? { ...i, cant: Math.min(MAX_CANTIDAD_LINEA, i.cant + 1) } : i));
  return [...items, { clave, cant: 1 }];
}

/** Agrega varias líneas a la vez ([{ clave, cant }]); ignora claves inválidas y cantidades fuera de rango. */
export function agregarVarios(items, nuevos) {
  return normalizar([...items, ...nuevos]);
}

export function cambiar(items, clave, delta) {
  return items.map((i) => (i.clave === clave ? { ...i, cant: Math.min(MAX_CANTIDAD_LINEA, i.cant + delta) } : i)).filter((i) => i.cant > 0);
}

/**
 * Pastillas Tilin FL del pedido. Igual que en el sistema de facturación,
 * los 3 tamaños (Pequeño, Mediano, Grande) se suman entre sí para el precio
 * por mayor y para la bonificación.
 */
export const pastillasTilin = (lineas) => lineas.reduce((s, l) => s + (l.talla ? l.unidades * l.cant : 0), 0);

/**
 * Líneas con precio final. Desde 6 pastillas Tilin FL en el pedido (sumando
 * tamaños), cada unidad suelta pasa al precio por mayor de su tamaño.
 */
export function conPrecios(items) {
  const lineas = items.map((i) => ({ ...i, ...resolver(i.clave) }));
  const mayoreo = pastillasTilin(lineas) >= PROMO_DESDE;
  return lineas.map((l) => {
    const promo = l.unidades === 1 && Boolean(l.talla) && mayoreo;
    const precio = promo ? TILIN[l.talla].promo : l.precio;
    return { ...l, precio, promo, subtotal: precio * l.cant };
  });
}

/** Tramos de bonificación, del más alto al más bajo (mismos del sistema: 144 → 12, 288 → 48, 600 → 120). */
const TRAMOS_REGALO = PRESENTACIONES.filter((p) => p.regalo).sort((a, b) => b.n - a.n);

/** Pastillas de regalo para un total de pastillas Tilin FL: el tramo más alto alcanzado (no se acumulan). */
export function regaloPorPastillas(total) {
  return TRAMOS_REGALO.find((t) => total >= t.n)?.regalo ?? 0;
}

/**
 * Bonificación del pedido (0 o 1 elemento). Se gana con el total de los 3
 * tamaños; el cliente elige en qué tamaño la recibe al coordinar por WhatsApp.
 */
export function bonificaciones(lineas) {
  const pastillas = pastillasTilin(lineas);
  const regalo = regaloPorPastillas(pastillas);
  return regalo ? [{ titulo: "Tilin FL", pastillas, regalo, texto: textoRegalo(regalo) }] : [];
}

export const resumen = (lineas) => ({
  total: lineas.reduce((s, l) => s + l.subtotal, 0),
  cuenta: lineas.reduce((s, l) => s + l.cant, 0),
});
