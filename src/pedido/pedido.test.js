import { describe, it, expect } from "vitest";
import { resolver, claveTilin, clavePack, claveMatax } from "./lineas.js";
import { normalizar, agregar, cambiar, conPrecios, resumen } from "./carrito.js";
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

  it("aplica la promo a las unidades sueltas desde 6 del mismo tamaño", () => {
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
