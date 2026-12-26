/**
 * Estado del pedido en la sesión: carga validada desde el navegador, guarda
 * cada cambio y avisa a quien se suscriba (cabecera, barra, panel).
 */
import { CLAVES } from "../config.js";
import { local } from "../lib/almacen.js";
import { normalizar, agregar, agregarVarios, cambiar, conPrecios, resumen, bonificaciones } from "./carrito.js";
import { numeroValido } from "./whatsapp.js";

let items = normalizar(local.leerJSON(CLAVES.pedido, []));
let numero = numeroValido(local.leer(CLAVES.numero)) ? local.leer(CLAVES.numero) : "";
const oyentes = new Set();

function datos(motivo) {
  const lineas = conPrecios(items);
  return { items, lineas, ...resumen(lineas), bonos: bonificaciones(lineas), numero, motivo };
}

function emitir(motivo) {
  local.guardarJSON(CLAVES.pedido, items);
  const d = datos(motivo);
  oyentes.forEach((fn) => fn(d));
}

export const pedido = {
  suscribir(fn) {
    oyentes.add(fn);
    fn(datos("inicio"));
    return () => oyentes.delete(fn);
  },
  agregar(clave) {
    items = agregar(items, clave);
    emitir("agregado");
  },
  /** Agrega varias líneas de una vez ([{ clave, cant }]). */
  agregarVarios(nuevos) {
    if (!nuevos.length) return;
    items = agregarVarios(items, nuevos);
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
