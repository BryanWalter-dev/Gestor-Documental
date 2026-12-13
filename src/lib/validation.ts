import type { ArchivoAdjunto, DocumentoInput } from "./types";

/**
 * Reglas de validación compartidas por el formulario (cliente) y por la API simulada (servidor).
 * Validar en ambos lados evita que una petición manipulada salte las reglas del formulario.
 */

export const LIMITES = {
  tituloMin: 3,
  tituloMax: 150,
  referenciaMax: 60,
  descripcionMin: 5,
  descripcionMax: 1000,
  archivoMaxBytes: 5 * 1024 * 1024,
} as const;

/** Tipos de archivo permitidos: extensión → MIME esperado. */
export const ARCHIVOS_PERMITIDOS: Record<string, string[]> = {
  pdf: ["application/pdf"],
  docx: ["application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
  doc: ["application/msword"],
  jpg: ["image/jpeg"],
  jpeg: ["image/jpeg"],
  png: ["image/png"],
};

export const ACCEPT_ARCHIVOS = Object.keys(ARCHIVOS_PERMITIDOS)
  .map((ext) => `.${ext}`)
  .join(",");

export type ErroresDocumento = Partial<Record<keyof DocumentoInput, string>>;

/** Quita caracteres de control (salvo saltos de línea y tabulación) y espacios extremos. */
export function limpiarTexto(valor: unknown): string {
  if (typeof valor !== "string") return "";
  return valor.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
}

export function esFechaIsoValida(fecha: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return false;
  const d = new Date(`${fecha}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== fecha) return false;
  const anio = d.getUTCFullYear();
  const anioActual = new Date().getUTCFullYear();
  return anio >= 2000 && anio <= anioActual + 1;
}

export function validarArchivo(archivo: { name: string; type: string; size: number }): string | null {
  const ext = archivo.name.split(".").pop()?.toLowerCase() ?? "";
  const mimes = ARCHIVOS_PERMITIDOS[ext];
  if (!mimes) {
    return "Formato no permitido. Use PDF, Word (DOC/DOCX), JPG o PNG.";
  }
  // Algunos navegadores entregan el MIME vacío: en ese caso confiamos en la extensión,
  // pero si viene informado debe coincidir (evita p. ej. un .exe renombrado a .pdf con MIME distinto).
  if (archivo.type && !mimes.includes(archivo.type)) {
    return "El contenido del archivo no coincide con su extensión.";
  }
  if (archivo.size <= 0) return "El archivo está vacío.";
  if (archivo.size > LIMITES.archivoMaxBytes) {
    return "El archivo supera el máximo de 5 MB.";
  }
  return null;
}

function validarArchivoAdjunto(valor: unknown): { archivo: ArchivoAdjunto | null; error?: string } {
  if (valor === null || valor === undefined) return { archivo: null };
  if (typeof valor !== "object") return { archivo: null, error: "Archivo adjunto inválido." };
  const v = valor as Record<string, unknown>;
  const nombre = limpiarTexto(v.nombre).slice(0, 200);
  const tipoMime = limpiarTexto(v.tipoMime);
  const tamanoBytes = Number(v.tamanoBytes);
  const error = validarArchivo({ name: nombre, type: tipoMime, size: tamanoBytes });
  if (error) return { archivo: null, error };
  return { archivo: { nombre, tipoMime, tamanoBytes } };
}

/**
 * Normaliza y valida un documento recibido (desde el formulario o desde el cuerpo HTTP).
 * Devuelve el objeto limpio o el detalle de errores por campo.
 */
export function validarDocumento(
  entrada: unknown,
  tiposValidos: number[],
): { ok: true; datos: DocumentoInput } | { ok: false; errores: ErroresDocumento } {
  const e = (entrada ?? {}) as Record<string, unknown>;
  const errores: ErroresDocumento = {};

  const titulo = limpiarTexto(e.titulo);
  if (titulo.length < LIMITES.tituloMin) {
    errores.titulo = `Escriba un título de al menos ${LIMITES.tituloMin} caracteres.`;
  } else if (titulo.length > LIMITES.tituloMax) {
    errores.titulo = `El título no puede superar ${LIMITES.tituloMax} caracteres.`;
  }

  const tipoDocumentoId = Number(e.tipoDocumentoId);
  if (!Number.isInteger(tipoDocumentoId) || !tiposValidos.includes(tipoDocumentoId)) {
    errores.tipoDocumentoId = "Seleccione el tipo de documento.";
  }

  const fecha = limpiarTexto(e.fecha);
  if (!fecha) {
    errores.fecha = "Indique la fecha del documento.";
  } else if (!esFechaIsoValida(fecha)) {
    errores.fecha = "La fecha no es válida (desde el año 2000 hasta el próximo año).";
  }

  const referencia = limpiarTexto(e.referencia);
  if (referencia.length > LIMITES.referenciaMax) {
    errores.referencia = `La referencia no puede superar ${LIMITES.referenciaMax} caracteres.`;
  } else if (referencia && !/^[\p{L}\p{N} .,/#°º\-_()]+$/u.test(referencia)) {
    errores.referencia = "Use solo letras, números y los símbolos . , / # ° - _ ( )";
  }

  const descripcion = limpiarTexto(e.descripcion);
  if (descripcion.length < LIMITES.descripcionMin) {
    errores.descripcion = `Describa el documento en al menos ${LIMITES.descripcionMin} caracteres.`;
  } else if (descripcion.length > LIMITES.descripcionMax) {
    errores.descripcion = `La descripción no puede superar ${LIMITES.descripcionMax} caracteres.`;
  }

  const { archivo, error: errorArchivo } = validarArchivoAdjunto(e.archivo);
  if (errorArchivo) errores.archivo = errorArchivo;

  if (Object.keys(errores).length > 0) return { ok: false, errores };
  return { ok: true, datos: { titulo, tipoDocumentoId, fecha, referencia, descripcion, archivo } };
}
