# Tilin FL — draugustodurand.com

Sitio de Tilin FL (Dr. Augusto Durand / Corporación Plop). El cliente elige el producto según el peso de su perro, arma su pedido y lo envía por WhatsApp a uno de los números de ventas.

## Comandos

```bash
npm install        # una vez
npm run dev        # desarrollo con recarga en caliente (http://localhost:5173)
npm run check      # lint + pruebas + build: debe pasar antes de subir
npm run preview    # sirve dist/ tal como quedará publicado (con CSP)
```

## Estructura

```
index.html                 página principal (solo marcado, sin JS ni estilos en línea)
catalogo/index.html        catálogo en imágenes + PDF
public/                    se copia tal cual: imágenes, videos, PDF, CNAME, robots, sitemap
src/
  main.js                  punto de entrada: arranca cada módulo en orden
  config.js                números de WhatsApp, Google Ads, claves de almacenamiento
  analitica.js             gtag (solo en el dominio real)
  data/                    catálogo y precios, textos de la mascota
  pedido/                  lógica pura del pedido (con pruebas)
    lineas.js              clave → producto y precio, siempre desde el catálogo
    carrito.js             agregar, quitar, validar y aplicar la promo desde 6
    whatsapp.js            mensaje y enlace (solo a números de la empresa)
    estado.js              estado del pedido + guardado en el navegador
  ui/                      cada parte de la pantalla (selector, panel, menú, carga…)
  navidad/                 nieve, cuenta regresiva, árbol y guirnalda
  lib/                     utilidades: DOM seguro, formato de soles, almacenamiento
  styles/                  base/, componentes/, secciones/, navidad/ (main.css los une)
recursos/originales/       archivos fuente que no se publican (imágenes grandes, versión 2025)
```

Cambiar precios o productos: `src/data/catalogo.js`. Cambiar números: `src/config.js`.

## Seguridad

- **CSP** como `<meta>` en el build (`vite.config.js`): solo scripts y estilos propios, más Google Ads y el mapa. No se permite `unsafe-inline` ni `eval`.
- Nada de terceros innecesarios: fuentes alojadas en el sitio (sin Google Fonts) e íconos en SVG propio (sin CDN de Font Awesome).
- El pedido guardado en el navegador solo tiene `{clave, cant}`. Los precios se recalculan siempre desde el catálogo, así que editar `localStorage` no cambia lo que se cobra. Claves y cantidades se validan (1 a 99).
- Los enlaces de WhatsApp solo se arman hacia los números de `config.js`.
- El DOM se construye con `textContent`/`createElement`. ESLint prohíbe `innerHTML`, `insertAdjacentHTML` y `document.write`.
- Enlaces externos con `rel="noopener noreferrer"`, política de referrer estricta y el iframe del mapa con `sandbox`.
- CI: `npm audit` + lint + pruebas antes de publicar; Dependabot avisa de dependencias desactualizadas.
- Limitación: GitHub Pages no deja enviar cabeceras propias (`X-Frame-Options`, `frame-ancestors`, HSTS propio). Si algún día hace falta, mover el sitio a Cloudflare Pages o Vercel.

## Publicación

Cada push a `main` ejecuta `.github/workflows/deploy.yml`: revisa, prueba, compila y publica `dist/` en GitHub Pages. En _Settings → Pages_, "Source" debe estar en **GitHub Actions**. El repositorio debe seguir siendo público (Pages gratis).

## Créditos

Íconos de marca (WhatsApp, Facebook, Instagram, TikTok): [Font Awesome Free](https://fontawesome.com/license/free), CC BY 4.0.
