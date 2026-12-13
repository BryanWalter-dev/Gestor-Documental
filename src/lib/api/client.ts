import type { ApiErrorBody } from "../types";

/**
 * URL base de la API. Se configura con NEXT_PUBLIC_API_BASE_URL (ver .env.example).
 * Por defecto usa la API simulada incluida en este proyecto (`/api`).
 */
export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL || "/api").replace(/\/+$/, "");

const TIMEOUT_MS = 10_000;

/** Error de API con un mensaje apto para mostrarse al usuario (sin detalles técnicos). */
export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly campos?: ApiErrorBody["campos"],
  ) {
    super(message);
    this.name = "ApiError";
  }
}

const MENSAJES_POR_ESTADO: Record<number, string> = {
  400: "Los datos enviados no son válidos. Revise el formulario.",
  404: "El documento solicitado no existe o fue eliminado.",
  409: "El documento fue modificado por otra persona. Recargue e intente nuevamente.",
  413: "El archivo enviado es demasiado grande.",
  429: "Demasiadas solicitudes. Espere un momento e intente otra vez.",
};

function mensajeAmigable(status: number): string {
  if (MENSAJES_POR_ESTADO[status]) return MENSAJES_POR_ESTADO[status];
  if (status >= 500) return "El servidor no pudo procesar la solicitud. Intente más tarde.";
  return "No fue posible completar la operación.";
}

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
}

/**
 * Envoltorio único sobre fetch: agrega timeout, cabeceras JSON, cancela con AbortSignal
 * y traduce cualquier fallo a un ApiError con mensaje entendible.
 */
export async function request<T>(path: string, { method = "GET", body, signal }: RequestOptions = {}): Promise<T> {
  const timeout = AbortSignal.timeout(TIMEOUT_MS);
  const signals = signal ? AbortSignal.any([signal, timeout]) : timeout;

  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      method,
      signal: signals,
      headers: { Accept: "application/json", ...(body !== undefined && { "Content-Type": "application/json" }) },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      credentials: "same-origin",
      cache: "no-store",
    });
  } catch (err) {
    // La cancelación intencional (filtro nuevo, componente oculto) se propaga tal cual.
    if (signal?.aborted) throw err;
    if (timeout.aborted) throw new ApiError("El servidor tardó demasiado en responder. Intente nuevamente.", 0);
    throw new ApiError("No hay conexión con el servidor. Verifique su red.", 0);
  }

  if (res.status === 204) return undefined as T;

  let data: unknown = null;
  const contentType = res.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    try {
      data = await res.json();
    } catch {
      data = null;
    }
  }

  if (!res.ok) {
    const cuerpo = (data ?? {}) as Partial<ApiErrorBody>;
    // Sólo se muestran al usuario los errores de validación (400) que vienen del contrato;
    // para el resto se usa un mensaje genérico, sin exponer trazas ni detalles internos.
    const mensaje = res.status === 400 && typeof cuerpo.error === "string" ? cuerpo.error : mensajeAmigable(res.status);
    if (process.env.NODE_ENV !== "production") console.warn(`[api] ${method} ${path} → ${res.status}`);
    throw new ApiError(mensaje, res.status, cuerpo.campos);
  }

  return data as T;
}

export function esCancelacion(err: unknown): boolean {
  return err instanceof DOMException && err.name === "AbortError";
}
