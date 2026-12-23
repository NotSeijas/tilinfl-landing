/**
 * Estado del pedido en la sesión: carga validada desde el navegador, guarda
 * cada cambio y avisa a quien se suscriba (cabecera, barra, panel).
 */
import { CLAVES } from "../config.js";
import { local } from "../lib/almacen.js";
import { normalizar, agregar, cambiar, conPrecios, resumen } from "./carrito.js";
import { numeroValido } from "./whatsapp.js";

let items = normalizar(local.leerJSON(CLAVES.pedido, []));
let numero = numeroValido(local.leer(CLAVES.numero)) ? local.leer(CLAVES.numero) : "";
const oyentes = new Set();

function emitir(motivo) {
  local.guardarJSON(CLAVES.pedido, items);
  const lineas = conPrecios(items);
  const datos = { lineas, ...resumen(lineas), numero, motivo };
  oyentes.forEach((fn) => fn(datos));
}

export const pedido = {
  suscribir(fn) {
    oyentes.add(fn);
    const lineas = conPrecios(items);
    fn({ lineas, ...resumen(lineas), numero, motivo: "inicio" });
    return () => oyentes.delete(fn);
  },
  agregar(clave) {
    items = agregar(items, clave);
    emitir("agregado");
  },
  cambiar(clave, delta) {
    items = cambiar(items, clave, delta);
    emitir("cambio");
  },
  elegirNumero(n) {
    if (!numeroValido(n)) return;
    numero = n;
    local.guardar(CLAVES.numero, n);
    emitir("numero");
  },
  get numero() {
    return numero;
  },
};
