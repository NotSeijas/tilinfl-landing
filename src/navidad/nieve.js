/** Nieve suave sobre la página (canvas). Se pausa con la pestaña oculta y respeta "reducir movimiento". */
import { $, sinMovimiento } from "../lib/dom.js";

export function iniciarNieve() {
  const lienzo = $("nieve");
  if (!lienzo?.getContext || sinMovimiento()) return;
  const ctx = lienzo.getContext("2d");
  const dpr = Math.min(2, devicePixelRatio || 1);
  let w = 0;
  let h = 0;
  let copos = [];
  let corriendo = true;

  const nuevo = (alAzar) => ({
    x: Math.random() * w,
    y: alAzar ? Math.random() * h : -10,
    r: 1.4 + Math.random() * 2.8,
    v: 0.35 + Math.random() * 0.8,
    f: Math.random() * Math.PI * 2,
    a: 0.4 + Math.random() * 0.6,
  });

  const medir = () => {
    w = innerWidth;
    h = innerHeight;
    lienzo.width = w * dpr;
    lienzo.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    copos = Array.from({ length: w < 720 ? 28 : 55 }, () => nuevo(true));
  };

  const dibujar = () => {
    if (!corriendo) return;
    ctx.clearRect(0, 0, w, h);
    for (const p of copos) {
      p.y += p.v;
      p.f += 0.012;
      p.x += Math.sin(p.f) * 0.45;
      if (p.y > h + 10) Object.assign(p, nuevo(false));
      ctx.globalAlpha = p.a;
      ctx.fillStyle = "rgba(120, 160, 180, 0.35)";
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r + 1.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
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
