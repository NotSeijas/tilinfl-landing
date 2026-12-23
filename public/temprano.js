// Se ejecuta antes de pintar: marca que hay JS (para las animaciones de entrada)
// y si ya se vio la pantalla de carga en esta sesión (para acortarla).
document.documentElement.classList.add("js");
try {
  if (sessionStorage.getItem("tilin-visto")) document.documentElement.classList.add("visto");
} catch (_) {
  /* almacenamiento bloqueado: se muestra la carga completa */
}
