import type { ApiErrorBody } from "@/lib/types";

/** Utilidades de respuesta para la API simulada. Nunca se devuelven trazas ni errores internos. */

export function jsonError(status: number, error: string, campos?: ApiErrorBody["campos"]) {
  const body: ApiErrorBody = campos ? { error, campos } : { error };
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export function parseId(valor: string): number | null {
  if (!/^\d{1,9}$/.test(valor)) return null;
  const id = Number(valor);
  return id > 0 ? id : null;
}

const MAX_BODY_BYTES = 16 * 1024;

/** Lee un cuerpo JSON limitando su tamaño. Devuelve `undefined` si no es JSON válido. */
export async function leerJson(req: Request): Promise<unknown | undefined> {
  if (!req.headers.get("content-type")?.includes("application/json")) return undefined;
  const texto = await req.text();
  if (texto.length > MAX_BODY_BYTES) return undefined;
  try {
    return JSON.parse(texto);
  } catch {
    return undefined;
  }
}
