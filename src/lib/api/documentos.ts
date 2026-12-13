import type { Documento, DocumentoInput, FiltrosDocumentos, TipoDocumento } from "../types";
import { request } from "./client";

/**
 * Servicios del Gestor Documental. Es la única capa que conoce las URLs del Backend:
 * los componentes sólo llaman a estas funciones.
 */

export function listarDocumentos(filtros: FiltrosDocumentos = {}, signal?: AbortSignal) {
  const params = new URLSearchParams();
  if (filtros.q) params.set("q", filtros.q);
  if (filtros.tipo) params.set("tipo", String(filtros.tipo));
  const qs = params.toString();
  return request<Documento[]>(`/documentos${qs ? `?${qs}` : ""}`, { signal });
}

export function obtenerDocumento(id: number, signal?: AbortSignal) {
  return request<Documento>(`/documentos/${encodeURIComponent(id)}`, { signal });
}

export function crearDocumento(datos: DocumentoInput) {
  return request<Documento>("/documentos", { method: "POST", body: datos });
}

export function actualizarDocumento(id: number, datos: DocumentoInput) {
  return request<Documento>(`/documentos/${encodeURIComponent(id)}`, { method: "PUT", body: datos });
}

export function eliminarDocumento(id: number) {
  return request<void>(`/documentos/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export function listarTiposDocumento(signal?: AbortSignal) {
  return request<TipoDocumento[]>("/tipos-documento", { signal });
}
