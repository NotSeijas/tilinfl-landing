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
 * Líneas con precio final. Promo: desde 6 pastillas del mismo tamaño en el
 * pedido, cada unidad suelta pasa al precio promo.
 */
export function conPrecios(items) {
  const lineas = items.map((i) => ({ ...i, ...resolver(i.clave) }));
  const unidades = {};
  lineas.forEach((l) => {
    unidades[l.producto] = (unidades[l.producto] ?? 0) + l.unidades * l.cant;
  });
  return lineas.map((l) => {
    const talla = Object.values(TILIN).find((t) => t.nombre === l.producto);
    const promo = l.unidades === 1 && Boolean(talla) && unidades[l.producto] >= PROMO_DESDE;
    const precio = promo ? talla.promo : l.precio;
    return { ...l, precio, promo, subtotal: precio * l.cant };
  });
}

/** Presentaciones con regalo, de la más grande a la más chica. */
const ESCALA_REGALO = PRESENTACIONES.filter((p) => p.regalo).sort((a, b) => b.n - a.n);

/**
 * Pastillas de regalo para un total de pastillas del mismo tamaño. Se arma
 * como si se compraran las presentaciones más grandes posibles:
 * 144 → 12, 288 → 48, 432 (288 + 144) → 60, 1200 (600 + 600) → 240.
 */
export function regaloPorPastillas(total) {
  let resto = Math.max(0, Math.floor(total));
  let regalo = 0;
  for (const p of ESCALA_REGALO) {
    const veces = Math.floor(resto / p.n);
    regalo += veces * p.regalo;
    resto -= veces * p.n;
  }
  return regalo;
}

/** Pastillas por tamaño en unas líneas con precio (p, m, g → total). */
export function pastillasPorTalla(lineas) {
  const total = {};
  lineas.forEach((l) => {
    if (l.talla) total[l.talla] = (total[l.talla] ?? 0) + l.unidades * l.cant;
  });
  return total;
}

/** Bonificaciones del pedido: una por tamaño que llegue a una presentación con regalo. */
export function bonificaciones(lineas) {
  return Object.entries(pastillasPorTalla(lineas))
    .map(([talla, pastillas]) => {
      const regalo = regaloPorPastillas(pastillas);
      return { talla, titulo: TILIN[talla].titulo, pastillas, regalo, texto: textoRegalo(regalo) };
    })
    .filter((b) => b.regalo > 0);
}

export const resumen = (lineas) => ({
  total: lineas.reduce((s, l) => s + l.subtotal, 0),
  cuenta: lineas.reduce((s, l) => s + l.cant, 0),
});
