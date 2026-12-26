/** Confeti cayendo sobre la página (canvas). Se pausa con la pestaña oculta y respeta "reducir movimiento". */
import { $, sinMovimiento } from "../lib/dom.js";

const COLORES = ["#f6c445", "#ffd95e", "#d81b55", "#ff7aa2", "#ffffff", "#3a3591", "#2ec4a6"];

export function iniciarConfeti() {
  const lienzo = $("confeti");
  if (!lienzo?.getContext || sinMovimiento()) return;
  const ctx = lienzo.getContext("2d");
  const dpr = Math.min(2, devicePixelRatio || 1);
  let w = 0;
  let h = 0;
  let piezas = [];
  let corriendo = true;

  const nueva = (alAzar) => ({
    x: Math.random() * w,
    y: alAzar ? Math.random() * h : -14,
    ancho: 5 + Math.random() * 5,
    alto: 8 + Math.random() * 6,
    v: 0.6 + Math.random() * 0.9,
    giro: Math.random() * Math.PI * 2,
    vg: (Math.random() - 0.5) * 0.12,
    vaiven: Math.random() * Math.PI * 2,
    color: COLORES[Math.floor(Math.random() * COLORES.length)],
    redondo: Math.random() < 0.25,
  });

  const medir = () => {
    w = innerWidth;
    h = innerHeight;
    lienzo.width = w * dpr;
    lienzo.height = h * dpr;
    piezas = Array.from({ length: w < 720 ? 22 : 42 }, () => nueva(true));
  };

  const dibujar = () => {
    if (!corriendo) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, lienzo.width, lienzo.height);
    ctx.globalAlpha = 0.85;
    for (const p of piezas) {
      p.y += p.v;
      p.vaiven += 0.02;
      p.x += Math.sin(p.vaiven) * 0.6;
      p.giro += p.vg;
      if (p.y > h + 14) Object.assign(p, nueva(false));
      ctx.setTransform(dpr, 0, 0, dpr, p.x * dpr, p.y * dpr);
      ctx.rotate(p.giro);
      ctx.fillStyle = p.color;
      if (p.redondo) {
        ctx.beginPath();
        ctx.arc(0, 0, p.ancho / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // el papelito "voltea": su alto se achica y crece como si girara en el aire
        const alto = p.alto * Math.cos(p.vaiven * 2);
        ctx.fillRect(-p.ancho / 2, -alto / 2, p.ancho, alto);
      }
    }
    requestAnimationFrame(dibujar);
  };

  medir();
  addEventListener("resize", medir, { passive: true });
  document.addEventListener("visibilitychange", () => {
    const estaba = corriendo;
    corriendo = !document.hidden;
    if (corriendo && !estaba) requestAnimationFrame(dibujar);
  });
  requestAnimationFrame(dibujar);
}
