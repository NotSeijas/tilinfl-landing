import { $ } from "../lib/dom.js";

/** Texto del aviso de la portada según la fecha (exportado para las pruebas). */
export function textoTemporada(fecha = new Date()) {
  const mes = fecha.getMonth();
  const dia = fecha.getDate();
  if (mes === 11) {
    const anio = fecha.getFullYear() + 1;
    if (dia === 31) return `¡Hoy es 31! Recibe el ${anio} sin pulgas`;
    const faltan = 32 - dia;
    return faltan === 1 ? `Falta 1 día para el ${anio}` : `Faltan ${faltan} días para el ${anio}`;
  }
  if (mes === 0 && dia <= 15) return `¡Feliz ${fecha.getFullYear()}!`;
  return "Edición Año Nuevo";
}

export function iniciarCuenta() {
  const texto = $("cuenta-temporada")?.querySelector("span");
  if (texto) texto.textContent = textoTemporada();
}
