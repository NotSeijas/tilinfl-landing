/** Calendario de 90 días: se llena y cuenta hasta 90 la primera vez que se ve. */
import { $, $$, el, sinMovimiento } from "../lib/dom.js";

const MS_POR_DIA = 13;

function contar(numero) {
  const espera = 200;
  const dura = 90 * MS_POR_DIA;
  const t0 = performance.now();
  numero.textContent = "0";
  const paso = (t) => {
    const k = Math.min(1, Math.max(0, (t - t0 - espera) / dura));
    numero.textContent = String(Math.round(k * 90));
    if (k < 1) requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}

/** Crea los 90 cuadritos. Debe llamarse antes de mostrar la página. */
export function prepararCalendario() {
  let i = 0;
  $$("#calendario .dias").forEach((mes) => mes.replaceChildren(...Array.from({ length: 30 }, () => el("i", { style: { "--i": i++ } }))));
}

/** Empieza a vigilar el calendario (cuando la pantalla de carga ya salió). */
export function activarCalendario() {
  const cal = $("calendario");
  if (!cal) return;
  if (sinMovimiento() || !("IntersectionObserver" in window)) {
    cal.classList.add("llena");
    return;
  }
  const obs = new IntersectionObserver(
    ([entrada]) => {
      if (!entrada.isIntersecting) return;
      cal.classList.add("llena");
      contar($("cal-dias"));
      obs.disconnect();
    },
    { threshold: 0.4 },
  );
  obs.observe(cal);
}
