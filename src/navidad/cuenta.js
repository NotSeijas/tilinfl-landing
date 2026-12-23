import { $ } from "../lib/dom.js";

/** Texto del aviso de la portada según la fecha (exportado para las pruebas). */
export function textoTemporada(fecha = new Date()) {
  const mes = fecha.getMonth();
  const dia = fecha.getDate();
  if (mes === 11 && dia < 24) {
    const faltan = 25 - dia;
    return `Faltan ${faltan} días para Navidad`;
  }
  if (mes === 11 && dia === 24) return "¡Hoy es Nochebuena!";
  if (mes === 11 && dia === 25) return "¡Feliz Navidad!";
  if (mes === 11) return "¡Felices fiestas! Que el 2027 empiece sin pulgas";
  if (mes === 0 && dia <= 6) return "¡Feliz 2027!";
  return "Edición navideña";
}

export function iniciarCuenta() {
  const texto = $("cuenta-navidad")?.querySelector("span");
  if (texto) texto.textContent = textoTemporada();
}
