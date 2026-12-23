/**
 * Pantalla de carga con la historia de Tilín. Dura lo justo (2.65 s la primera
 * vez en la sesión, 0.5 s después) y nunca bloquea más de 5 s.
 */
import { CLAVES } from "../config.js";
import { $, sinMovimiento } from "../lib/dom.js";
import { sesion } from "../lib/almacen.js";

export function iniciarCarga({ alMostrar, alTerminar }) {
  const carga = $("carga");
  const visto = document.documentElement.classList.contains("visto");
  const quieto = sinMovimiento();
  const minimo = quieto ? 0 : visto ? 500 : 2650;
  const t0 = performance.now();
  let hecho = false;

  const terminar = () => {
    if (hecho) return;
    hecho = true;
    setTimeout(
      () => {
        carga.classList.add("sale");
        document.body.classList.remove("cargando");
        setTimeout(
          () => {
            document.body.classList.add("listo");
            alMostrar?.();
          },
          quieto ? 0 : 320,
        );
        setTimeout(
          () => {
            carga.classList.add("fuera");
            alTerminar?.();
          },
          quieto ? 0 : 820,
        );
        sesion.guardar(CLAVES.visto, "1");
      },
      Math.max(0, minimo - (performance.now() - t0)),
    );
  };

  if (document.readyState === "complete") terminar();
  else addEventListener("load", terminar, { once: true });
  setTimeout(terminar, 5000);
}
