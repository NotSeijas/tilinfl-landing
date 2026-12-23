/**
 * Configuración del sitio. Todo lo que cambia con el negocio vive aquí
 * (números de ventas, analítica), no repartido por el código.
 */

/** Números de WhatsApp de ventas (9 dígitos, Perú). El cliente elige uno al enviar su pedido. */
export const NUMEROS_VENTAS = Object.freeze(["984455040", "963195119", "967810477", "969780198"]);

/** Número del botón flotante y del botón de contacto. */
export const NUMERO_CONTACTO = "969780198";

export const CODIGO_PAIS = "51";

/** Dominio público. La analítica solo corre aquí. */
export const DOMINIO = "draugustodurand.com";

/** Google Ads: etiqueta del sitio y conversión "pedido enviado por WhatsApp". */
export const GOOGLE_ADS = Object.freeze({
  id: "AW-17490215386",
  conversion: "AW-17490215386/mUR0CMH9-IgbENqD_pNB",
});

/** Claves de almacenamiento local del navegador. */
export const CLAVES = Object.freeze({
  pedido: "tilin-pedido",
  numero: "tilin-wa",
  visto: "tilin-visto",
});

/** Tope de unidades de una misma línea del pedido (evita cantidades absurdas). */
export const MAX_CANTIDAD_LINEA = 99;
