// La sesion (incluido el token) se guarda en localStorage al iniciar sesion.
// Las llamadas al backend leen el token desde aca, en un solo lugar, en vez de
// recibirlo como parametro en cada funcion y cada componente.
const CLAVE_SESION = 'planit_sesion';

export function obtenerToken(): string | undefined {
  try {
    const guardado = localStorage.getItem(CLAVE_SESION);
    if (!guardado) return undefined;

    const sesion = JSON.parse(guardado) as { token?: unknown };
    if (typeof sesion.token !== 'string' || sesion.token.trim() === '') return undefined;

    return sesion.token;
  } catch {
    return undefined;
  }
}
