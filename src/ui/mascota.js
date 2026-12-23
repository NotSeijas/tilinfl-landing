/**
 * Tilín, la mascota: se sienta en una esquina, saluda, comenta lo que pasa
 * y se puede tocar. Se esconde con el menú y el pedido para no tapar botones.
 */
import { $, el, svg, reanimar } from "../lib/dom.js";
import { FRASES_TOQUE, FRASES_SECCION, SALUDO } from "../data/textos.js";

let boton;
let globo;
let temporizador;
let lista = false;
let toque = 0;

function crear() {
  globo = el("span", { className: "mascota-globo", role: "status", "aria-live": "polite" });
  const gorro = svg("svg", { className: "gorro", viewBox: "0 0 120 92", "aria-hidden": "true" }, [svg("use", { href: "#i-gorro" })]);
  boton = el("button", { type: "button", className: "mascota", "aria-label": "Tilín, la mascota. Tócalo para un consejo" }, [
    globo,
    el("span", { className: "mascota-cuerpo" }, [el("img", { src: "/images/mascota.webp", alt: "", width: 336, height: 481 }), gorro]),
  ]);
  boton.addEventListener("click", () => decir(FRASES_TOQUE[toque++ % FRASES_TOQUE.length], "salta"));
  document.body.append(boton);
}

export function decir(texto, gesto = "mira") {
  if (!lista || !boton) return;
  globo.textContent = texto;
  boton.classList.add("habla");
  boton.classList.remove("salta", "mira");
  reanimar(boton, gesto);
  clearTimeout(temporizador);
  temporizador = setTimeout(() => boton.classList.remove("habla"), 3600);
}

export function esconder(si) {
  boton?.classList.toggle("escondida", Boolean(si));
}

function vigilarSecciones() {
  if (!("IntersectionObserver" in window)) return;
  const dichas = new Set();
  const obs = new IntersectionObserver(
    (entradas) =>
      entradas.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting || dichas.has(target.id)) return;
        dichas.add(target.id);
        decir(FRASES_SECCION[target.id]);
      }),
    { threshold: 0.45 },
  );
  Object.keys(FRASES_SECCION).forEach((id) => $(id) && obs.observe($(id)));
}

export function iniciarMascota() {
  crear();
  requestAnimationFrame(() => boton.classList.add("entra"));
  setTimeout(() => {
    lista = true;
    decir(SALUDO, "salta");
    vigilarSecciones();
  }, 900);
}
