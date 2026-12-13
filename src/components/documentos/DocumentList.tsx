"use client";

import Link from "next/link";
import { memo } from "react";
import { TipoBadge } from "@/components/ui/TipoBadge";
import { formatearFecha } from "@/lib/format";
import type { Documento, TipoDocumento } from "@/lib/types";

interface DocumentListProps {
  documentos: Documento[];
  tiposPorId: Map<number, TipoDocumento>;
  onEliminar: (doc: Documento) => void;
  /** Mientras se refresca el listado se atenúa la tabla sin desmontarla. */
  actualizando?: boolean;
}

/**
 * Tabla de documentos con título, tipo, fecha, referencia/descripción y acciones.
 * En pantallas angostas el CSS la transforma en tarjetas (cada celda muestra su encabezado).
 */
export function DocumentList({ documentos, tiposPorId, onEliminar, actualizando }: DocumentListProps) {
  return (
    <div className={`tabla-contenedor ${actualizando ? "tabla-contenedor--actualizando" : ""}`} aria-busy={actualizando}>
      <table className="tabla">
        <caption className="sr-only">Listado de documentos, ordenado del más reciente al más antiguo</caption>
        <thead>
          <tr>
            <th scope="col">Título</th>
            <th scope="col">Tipo</th>
            <th scope="col">Fecha</th>
            <th scope="col">Referencia y descripción</th>
            <th scope="col">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {documentos.map((doc) => (
            <DocumentRow key={doc.id} doc={doc} tipo={tiposPorId.get(doc.tipoDocumentoId)} onEliminar={onEliminar} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface DocumentRowProps {
  doc: Documento;
  tipo?: TipoDocumento;
  onEliminar: (doc: Documento) => void;
}

/** Fila memorizada: sólo se vuelve a renderizar si cambia su documento o su tipo. */
const DocumentRow = memo(function DocumentRow({ doc, tipo, onEliminar }: DocumentRowProps) {
  return (
    <tr>
      <td data-label="Título" className="tabla__titulo">
        <Link href={`/documentos/${doc.id}`}>{doc.titulo}</Link>
        {doc.archivo && (
          <span className="tabla__adjunto" title={`Adjunto: ${doc.archivo.nombre}`}>
            <span aria-hidden="true">📎</span>
            <span className="sr-only">Con archivo adjunto</span>
          </span>
        )}
      </td>
      <td data-label="Tipo">
        <TipoBadge tipo={tipo} />
      </td>
      <td data-label="Fecha">
        <time dateTime={doc.fecha}>{formatearFecha(doc.fecha)}</time>
      </td>
      <td data-label="Referencia">
        {doc.referencia && <span className="tabla__referencia">{doc.referencia}</span>}
        <span className="tabla__descripcion">{doc.descripcion}</span>
      </td>
      <td data-label="Acciones">
        <div className="acciones">
          <Link href={`/documentos/${doc.id}`} className="btn btn--terciario btn--chico" aria-label={`Ver detalle de ${doc.titulo}`}>
            Ver
          </Link>
          <Link href={`/documentos/${doc.id}/editar`} className="btn btn--secundario btn--chico" aria-label={`Editar ${doc.titulo}`}>
            Editar
          </Link>
          <button type="button" className="btn btn--peligro-suave btn--chico" onClick={() => onEliminar(doc)} aria-label={`Eliminar ${doc.titulo}`}>
            Eliminar
          </button>
        </div>
      </td>
    </tr>
  );
});
