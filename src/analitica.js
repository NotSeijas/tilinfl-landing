/**
 * Google Ads (gtag). Se carga como script externo, sin código en línea,
 * para que la política de seguridad (CSP) no tenga que permitir 'unsafe-inline'.
 */
import { GOOGLE_ADS, DOMINIO } from "./config.js";

window.dataLayer = window.dataLayer || [];
function gtag() {
  window.dataLayer.push(arguments); // gtag exige el objeto `arguments` tal cual
}

/** Solo se mide en el dominio real: ni en desarrollo ni en pruebas locales. */
const enProduccion = () => !import.meta.env.DEV && location.hostname === DOMINIO;

export function iniciarAnalitica() {
  if (!enProduccion()) return;
  gtag("js", new Date());
  gtag("config", GOOGLE_ADS.id);
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GOOGLE_ADS.id)}`;
  document.head.append(s);
}

/** Registra la conversión y luego sigue (con tope de 1 s por si gtag no responde). */
export function registrarConversion(valor, continuar) {
  let hecho = false;
  const seguir = () => {
    if (hecho) return;
    hecho = true;
    continuar();
  };
  if (!enProduccion() || !window.google_tag_manager) {
    seguir();
    return;
  }
  gtag("event", "conversion", { send_to: GOOGLE_ADS.conversion, value: valor, currency: "PEN", event_callback: seguir });
  setTimeout(seguir, 1000);
}
