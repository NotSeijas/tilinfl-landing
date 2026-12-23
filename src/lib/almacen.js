/**
 * Acceso seguro a localStorage / sessionStorage. Si el navegador lo bloquea
 * (modo privado, cuota llena) la página sigue funcionando sin guardar nada.
 */

function probar(fn, alFallar = null) {
  try {
    return fn();
  } catch {
    return alFallar;
  }
}

export const local = {
  leer: (clave) => probar(() => localStorage.getItem(clave)),
  guardar: (clave, valor) => probar(() => localStorage.setItem(clave, valor)),
  borrar: (clave) => probar(() => localStorage.removeItem(clave)),
  /** Lee JSON; si está corrupto devuelve `porDefecto`. */
  leerJSON: (clave, porDefecto) => probar(() => JSON.parse(localStorage.getItem(clave) ?? "null") ?? porDefecto, porDefecto),
  guardarJSON: (clave, valor) => probar(() => localStorage.setItem(clave, JSON.stringify(valor))),
};

export const sesion = {
  leer: (clave) => probar(() => sessionStorage.getItem(clave)),
  guardar: (clave, valor) => probar(() => sessionStorage.setItem(clave, valor)),
};
