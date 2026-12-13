/**
 * Contrato de datos compartido entre el Frontend y el Backend del Gestor Documental.
 * Cualquier cambio aquí debe acordarse con el equipo de Desarrollo Backend.
 */

export interface TipoDocumento {
  id: number;
  /** Código corto y estable, útil para colores/iconos (ej: "MEMO"). */
  codigo: string;
  nombre: string;
}

/** Metadatos del archivo adjunto (el binario lo gestiona el Backend). */
export interface ArchivoAdjunto {
  nombre: string;
  tipoMime: string;
  tamanoBytes: number;
}

export interface Documento {
  id: number;
  titulo: string;
  tipoDocumentoId: number;
  /** Fecha del documento en formato ISO `YYYY-MM-DD`. */
  fecha: string;
  /** N° de folio, oficio u otra referencia interna. */
  referencia: string;
  descripcion: string;
  archivo: ArchivoAdjunto | null;
  creadoEn: string;
  actualizadoEn: string;
}

/** Cuerpo aceptado por POST /api/documentos y PUT /api/documentos/{id}. */
export type DocumentoInput = Pick<
  Documento,
  "titulo" | "tipoDocumentoId" | "fecha" | "referencia" | "descripcion" | "archivo"
>;

export interface FiltrosDocumentos {
  q?: string;
  tipo?: number;
}

/** Forma estándar de los errores que devuelve la API. */
export interface ApiErrorBody {
  error: string;
  campos?: Partial<Record<keyof DocumentoInput, string>>;
}
