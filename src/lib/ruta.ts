/** Valida el segmento [id] de la URL antes de usarlo en una petición. */
export function parseIdRuta(valor: string): number | null {
  return /^\d{1,9}$/.test(valor) && Number(valor) > 0 ? Number(valor) : null;
}
