/** Efectos al desplazarse: revelado suave, videos que solo corren a la vista y muro de opiniones. */
import { $, $$, sinMovimiento } from "../lib/dom.js";

const hayObservador = () => "IntersectionObserver" in window;

export function iniciarRevelado() {
  const bloques = $$("[data-revela]");
  if (sinMovimiento() || !hayObservador()) {
    bloques.forEach((b) => b.classList.add("visible"));
    return;
  }
  const obs = new IntersectionObserver(
    (entradas) =>
      entradas.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        target.classList.add("visible");
        obs.unobserve(target);
      }),
    { threshold: 0.15 },
  );
  bloques.forEach((b) => obs.observe(b));
}

/** Videos decorativos: en silencio y solo mientras se ven; un botón activa el sonido de uno a la vez. */
export function iniciarVideos() {
  const figuras = $$("[data-video]");
  figuras.forEach((fig) => {
    const video = fig.querySelector("video");
    const boton = fig.querySelector(".video-sonido");
    boton.addEventListener("click", () => {
      video.muted = !video.muted;
      boton.setAttribute("aria-pressed", String(!video.muted));
      boton.setAttribute("aria-label", video.muted ? "Activar sonido" : "Silenciar");
      if (video.muted) return;
      figuras.forEach((otra) => {
        if (otra === fig) return;
        otra.querySelector("video").muted = true;
        otra.querySelector(".video-sonido").setAttribute("aria-pressed", "false");
      });
      video.play().catch(() => {});
    });
  });
  if (!hayObservador()) return;
  const obs = new IntersectionObserver(
    (entradas) =>
      entradas.forEach(({ target: v, isIntersecting }) => {
        if (isIntersecting && !sinMovimiento()) {
          v.preload = "auto";
          v.play().catch(() => {});
        } else v.pause();
      }),
    { threshold: 0.35 },
  );
  figuras.forEach((f) => obs.observe(f.querySelector("video")));
}

export function iniciarOpiniones() {
  const muro = $("pista");
  const boton = $("ver-mas");
  if (!muro || !boton) return;
  boton.addEventListener("click", () => {
    const abrir = !muro.classList.contains("abierto");
    muro.classList.toggle("abierto", abrir);
    boton.setAttribute("aria-expanded", String(abrir));
    boton.textContent = abrir ? "Ver menos" : "Ver más opiniones";
    if (!abrir) $("opiniones").scrollIntoView({ behavior: sinMovimiento() ? "auto" : "smooth" });
  });
}
