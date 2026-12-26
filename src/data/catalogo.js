/**
 * Catálogo y precios. Es la única fuente de verdad: el pedido guarda solo
 * claves y cantidades, y los precios se recalculan siempre desde aquí.
 */

/** Antipulgas Tilin FL por tamaño. `promo` = precio por mayor (desde 6 pastillas, sumando tamaños). */
export const TILIN = Object.freeze({
  p: {
    nombre: "Tilin Perros 4.5 a 10 kg",
    titulo: "Tilin FL Pequeño",
    rango: "Para perros de 4.5 a 10 kg",
    img: "/images/tilin-pequeno.webp",
    unidad: 35,
    promo: 25,
    flu: "250 mg",
    sil: "50 mg",
  },
  m: {
    nombre: "Tilin Perros 10 a 20 kg",
    titulo: "Tilin FL Mediano",
    rango: "Para perros de 10 a 20 kg",
    img: "/images/tilin-mediano.webp",
    unidad: 40,
    promo: 27.5,
    flu: "560 mg",
    sil: "100 mg",
  },
  g: {
    nombre: "Tilin Perros 20 a 40 kg",
    titulo: "Tilin FL Grande",
    rango: "Para perros de 20 a 40 kg",
    img: "/images/tilin-grande.webp",
    unidad: 45,
    promo: 30,
    flu: "1000 mg",
    sil: "200 mg",
  },
});

/**
 * Presentaciones del catálogo. Todas cobran el precio promo por pastilla.
 * `regalo` = pastillas de regalo al llegar a esa cantidad (sumando los 3 tamaños; se da el tramo más alto).
 */
export const PRESENTACIONES = Object.freeze([
  { n: 6, nombre: "Pack de 6", base: true },
  { n: 12, nombre: "Docena", base: true },
  { n: 72, nombre: "6 docenas" },
  { n: 144, nombre: "12 docenas", regalo: 12 },
  { n: 288, nombre: "24 docenas", regalo: 48 },
  { n: 600, nombre: "50 docenas", regalo: 120 },
]);

/** "+1 docena de regalo", "+4 docenas de regalo"… (o pastillas si no es docena exacta). */
export function textoRegalo(pastillas) {
  if (pastillas % 12) return `+${pastillas} pastillas de regalo`;
  const docenas = pastillas / 12;
  return `+${docenas} ${docenas === 1 ? "docena" : "docenas"} de regalo`;
}

export const PACK360 = Object.freeze([
  { peso: "4.5 a 10 kg", incluye: "1 tableta interna + 1 antipulgas", precio: 45 },
  { peso: "10 a 20 kg", incluye: "2 tabletas internas + 1 antipulgas", precio: 50 },
  { peso: "20 a 40 kg", incluye: "4 tabletas internas + 1 antipulgas", precio: 60 },
]);

export const MATAX = Object.freeze([
  { nombre: "Matax Mata Cucarachas", texto: "Elimina adultos y larvas e inhibe su reproducción.", img: "/images/cucarachas.webp", precio: 9.9 },
  { nombre: "Matax Mata Hormigas", texto: "Controla colonias con protección duradera.", img: "/images/hormigas.webp", precio: 9.9 },
]);

export const MATAX_OPCIONES = Object.freeze([
  { t: "Unidad", n: 1 },
  { t: "6 unid.", n: 6 },
  { t: "12 unid.", n: 12 },
]);

/** Pastillas Tilin FL (sumando los 3 tamaños) desde las que se aplica el precio por mayor. */
export const PROMO_DESDE = 6;

/** Talla según el peso del perro en kg. */
export const tallaDe = (kg) => (kg < 10 ? "p" : kg < 20 ? "m" : "g");
