import { describe, it, expect } from "vitest";
import { resolver, claveTilin, clavePack, claveMatax } from "./lineas.js";
import { normalizar, agregar, agregarVarios, cambiar, conPrecios, resumen, regaloPorPastillas, bonificaciones } from "./carrito.js";
import { mensajePedido, enlaceWhatsApp, numeroValido } from "./whatsapp.js";
import { NUMEROS_VENTAS } from "../config.js";
import { textoTemporada } from "../temporada/cuenta.js";

describe("claves de producto", () => {
  it("resuelve Tilin, Pack 360 y Matax desde el catálogo", () => {
    expect(resolver(claveTilin("m", 1))).toMatchObject({ precio: 40, unidades: 1 });
    expect(resolver(claveTilin("g", 6))).toMatchObject({ precio: 180, unidades: 6 });
    expect(resolver(clavePack(2))).toMatchObject({ precio: 60 });
    expect(resolver(claveMatax(0, 12)).precio).toBeCloseTo(118.8);
  });

  it("rechaza claves inventadas o mal formadas", () => {
    for (const mala of ["m-7", "x-1", "pack-9", "matax-0-5", "matax-5-1", "", null, 42, "<img onerror=x>", "m-1".repeat(10)]) {
      expect(resolver(mala)).toBeNull();
    }
  });
});

describe("carrito", () => {
  it("descarta precios y productos manipulados en el navegador", () => {
    const guardado = [
      { clave: "m-1", cant: 2, precio: 0.01, nombre: "gratis" },
      { clave: "falso", cant: 1 },
      { clave: "p-6", cant: -3 },
      { clave: "g-1", cant: 1.5 },
      { clave: "m-1", cant: 1 },
    ];
    const items = normalizar(guardado);
    expect(items).toEqual([{ clave: "m-1", cant: 3 }]);
    expect(conPrecios(items)[0].precio).toBe(40);
  });

  it("no acepta algo que no sea una lista", () => {
    expect(normalizar({ clave: "m-1" })).toEqual([]);
    expect(normalizar("[]")).toEqual([]);
  });

  it("limita la cantidad por línea", () => {
    expect(normalizar([{ clave: "m-1", cant: 5000 }])[0].cant).toBe(99);
  });

  it("agrega, suma y quita", () => {
    let items = agregar([], "m-1");
    items = agregar(items, "m-1");
    expect(items).toEqual([{ clave: "m-1", cant: 2 }]);
    items = cambiar(items, "m-1", -2);
    expect(items).toEqual([]);
    expect(agregar([], "no-existe")).toEqual([]);
  });

  it("precio por mayor para las unidades sueltas desde 6 pastillas", () => {
    const sinPromo = conPrecios([{ clave: "m-1", cant: 5 }]);
    expect(sinPromo[0]).toMatchObject({ precio: 40, promo: false });

    const conPromo = conPrecios([{ clave: "m-1", cant: 6 }]);
    expect(conPromo[0]).toMatchObject({ precio: 27.5, promo: true });

    // 1 suelta + un pack de 6 del mismo tamaño: la suelta también baja
    const mixto = conPrecios([
      { clave: "m-1", cant: 1 },
      { clave: "m-6", cant: 1 },
    ]);
    expect(mixto[0].precio).toBe(27.5);
    expect(resumen(mixto)).toEqual({ total: 27.5 + 165, cuenta: 2 });
  });
});

describe("combinar presentaciones", () => {
  it("agrega varias líneas a la vez y suma las que ya estaban", () => {
    const items = agregarVarios(
      [{ clave: "m-1", cant: 2 }],
      [
        { clave: "m-1", cant: 3 },
        { clave: "m-6", cant: 1 },
        { clave: "falso", cant: 4 },
      ],
    );
    expect(items).toEqual([
      { clave: "m-1", cant: 5 },
      { clave: "m-6", cant: 1 },
    ]);
  });

  it("unidades sueltas + pack del mismo tamaño: todas a precio promo", () => {
    const lineas = conPrecios([
      { clave: "g-1", cant: 3 },
      { clave: "g-6", cant: 1 },
    ]);
    expect(lineas[0]).toMatchObject({ precio: 30, promo: true });
    expect(resumen(lineas).total).toBe(90 + 180);
  });

  it("como en el sistema: los 3 tamaños se suman para el precio por mayor", () => {
    const lineas = conPrecios([
      { clave: "g-1", cant: 2 },
      { clave: "m-1", cant: 4 },
    ]);
    expect(lineas.map((l) => l.precio)).toEqual([30, 27.5]);
    expect(conPrecios([{ clave: "p-1", cant: 5 }])[0].promo).toBe(false);
  });

  it("Pack 360 y Matax no cuentan para el mayoreo de Tilin FL", () => {
    const lineas = conPrecios([
      { clave: "m-1", cant: 3 },
      { clave: "pack-0", cant: 5 },
      { clave: "matax-0-6", cant: 1 },
    ]);
    expect(lineas[0]).toMatchObject({ precio: 40, promo: false });
  });

  it("regalo: el tramo más alto alcanzado, igual que el sistema (no se acumulan)", () => {
    expect(regaloPorPastillas(143)).toBe(0);
    expect(regaloPorPastillas(144)).toBe(12);
    expect(regaloPorPastillas(287)).toBe(12);
    expect(regaloPorPastillas(288)).toBe(48);
    expect(regaloPorPastillas(599)).toBe(48);
    expect(regaloPorPastillas(600)).toBe(120);
    expect(regaloPorPastillas(1200)).toBe(120);
  });

  it("12 docenas armadas con docenas sueltas también reciben su regalo", () => {
    const bonos = bonificaciones(conPrecios([{ clave: "p-12", cant: 12 }]));
    expect(bonos).toEqual([{ titulo: "Tilin FL", pastillas: 144, regalo: 12, texto: "+1 docena de regalo" }]);
  });

  it("dos paquetes de 144 cuentan como 288 (+4 docenas, no +2)", () => {
    const bonos = bonificaciones(conPrecios([{ clave: "m-144", cant: 2 }]));
    expect(bonos[0]).toMatchObject({ pastillas: 288, regalo: 48, texto: "+4 docenas de regalo" });
  });

  it("la bonificación también suma tamaños: 72 Pequeño + 72 Grande = +1 docena", () => {
    const bonos = bonificaciones(
      conPrecios([
        { clave: "p-72", cant: 1 },
        { clave: "g-72", cant: 1 },
      ]),
    );
    expect(bonos).toEqual([{ titulo: "Tilin FL", pastillas: 144, regalo: 12, texto: "+1 docena de regalo" }]);
  });
});

describe("WhatsApp", () => {
  it("solo arma enlaces a números de la empresa", () => {
    NUMEROS_VENTAS.forEach((n) => expect(numeroValido(n)).toBe(true));
    expect(numeroValido("969382661")).toBe(false);
    expect(() => enlaceWhatsApp("999999999", "hola")).toThrow();
  });

  it("codifica el mensaje del pedido", () => {
    const lineas = conPrecios([{ clave: "p-1", cant: 2 }]);
    const texto = mensajePedido(lineas, resumen(lineas).total);
    expect(texto).toBe("Hola, quiero hacer este pedido:\n- 2 x Tilin FL Pequeño · Unidad (S/ 35.00 c/u)\nTotal: S/ 70.00");
    const url = enlaceWhatsApp(NUMEROS_VENTAS[0], texto);
    expect(url.startsWith(`https://wa.me/51${NUMEROS_VENTAS[0]}?text=`)).toBe(true);
    expect(url).not.toMatch(/\s/);
  });

  it("incluye la bonificación en el mensaje", () => {
    const lineas = conPrecios([{ clave: "g-144", cant: 1 }]);
    const texto = mensajePedido(lineas, resumen(lineas).total, bonificaciones(lineas));
    expect(texto).toContain("- Bonificación Tilin FL: +1 docena de regalo (por 144 pastillas; el tamaño lo coordino por aquí)");
  });
});

describe("temporada", () => {
  it("cambia el aviso según la fecha", () => {
    expect(textoTemporada(new Date(2026, 11, 26))).toBe("Faltan 6 días para el 2027");
    expect(textoTemporada(new Date(2026, 11, 30))).toBe("Faltan 2 días para el 2027");
    expect(textoTemporada(new Date(2026, 11, 31))).toBe("¡Hoy es 31! Recibe el 2027 sin pulgas");
    expect(textoTemporada(new Date(2027, 0, 1))).toBe("¡Feliz 2027!");
    expect(textoTemporada(new Date(2027, 0, 15))).toBe("¡Feliz 2027!");
    expect(textoTemporada(new Date(2027, 1, 1))).toBe("Edición Año Nuevo");
  });
});
