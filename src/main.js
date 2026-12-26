/**
 * Punto de entrada del sitio de Tilin FL.
 * Orden: lo que se ve en la portada primero; lo decorativo cuando sale la carga.
 */
import "./styles/main.css";

import { iniciarAnalitica } from "./analitica.js";
import { dibujarDecoracion } from "./temporada/decoracion.js";
import { iniciarCuenta } from "./temporada/cuenta.js";
import { iniciarConfeti } from "./temporada/confeti.js";
import { iniciarCarga } from "./ui/carga.js";
import { prepararCalendario, activarCalendario } from "./ui/calendario.js";
import { iniciarSelector } from "./ui/selector.js";
import { iniciarProductos } from "./ui/productos.js";
import { iniciarPanelPedido } from "./ui/panel-pedido.js";
import { iniciarNavegacion, rutear } from "./ui/navegacion.js";
import { iniciarRevelado, iniciarVideos, iniciarOpiniones } from "./ui/efectos.js";
import { iniciarMascota } from "./ui/mascota.js";
import { NUMERO_CONTACTO } from "./config.js";
import { enlaceWhatsApp } from "./pedido/whatsapp.js";
import { $$ } from "./lib/dom.js";

function enlacesContacto() {
  $$("[data-whatsapp]").forEach((a) => (a.href = enlaceWhatsApp(NUMERO_CONTACTO)));
}

iniciarAnalitica();
dibujarDecoracion();
iniciarCuenta();
prepararCalendario();
enlacesContacto();
iniciarSelector();
iniciarProductos();
iniciarPanelPedido();
iniciarNavegacion();
iniciarOpiniones();

iniciarCarga({
  alMostrar: activarCalendario,
  alTerminar() {
    iniciarRevelado();
    iniciarVideos();
    iniciarConfeti();
    iniciarMascota();
    rutear();
  },
});
