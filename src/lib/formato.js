/** Formatos de dinero y teléfono para Perú. */

/** S/ 1234.5 → "S/ 1234.50" (para mensajes de WhatsApp). */
export const soles = (n) => `S/ ${n.toFixed(2)}`;

/** 1234.5 → "1,234.50" con separador de miles (para la página). */
export const miles = (n) => n.toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** 1234.5 → "S/ 1,234.50" */
export const solesMiles = (n) => `S/ ${miles(n)}`;

/** "984455040" → "984 455 040" */
export const telefono = (n) => `${n.slice(0, 3)} ${n.slice(3, 6)} ${n.slice(6)}`;
