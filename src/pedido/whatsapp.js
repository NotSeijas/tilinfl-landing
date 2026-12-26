/** Arma el mensaje del pedido y el enlace de WhatsApp (solo a números propios). */
import { CODIGO_PAIS, NUMEROS_VENTAS, NUMERO_CONTACTO } from "../config.js";
import { soles } from "../lib/formato.js";

const PERMITIDOS = new Set([...NUMEROS_VENTAS, NUMERO_CONTACTO]);

export const numeroValido = (n) => PERMITIDOS.has(n);

export function mensajePedido(lineas, total, bonos = []) {
  const filas = lineas.map((l) => `- ${l.cant} x ${l.nombre} (${soles(l.precio)} c/u${l.promo ? ", precio por mayor desde 6 unid." : ""})`);
  const regalos = bonos.map((b) => `- Bonificación ${b.titulo}: ${b.texto} (por ${b.pastillas} pastillas; el tamaño lo coordino por aquí)`);
  return `Hola, quiero hacer este pedido:\n${[...filas, ...regalos].join("\n")}\nTotal: ${soles(total)}`;
}

/** Enlace wa.me. Lanza error si el número no es de la empresa. */
export function enlaceWhatsApp(numero, texto = "") {
  if (!numeroValido(numero)) throw new Error("Número de WhatsApp no permitido");
  const base = `https://wa.me/${CODIGO_PAIS}${numero}`;
  return texto ? `${base}?text=${encodeURIComponent(texto)}` : base;
}
