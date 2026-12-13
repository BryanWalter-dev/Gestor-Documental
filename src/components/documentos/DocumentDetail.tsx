import Link from "next/link";
import { TipoBadge } from "@/components/ui/TipoBadge";
import { formatearFecha, formatearFechaHora, formatearTamano } from "@/lib/format";
import type { Documento, TipoDocumento } from "@/lib/types";

interface DocumentDetailProps {
  documento: Documento;
  tipo?: TipoDocumento;
  onEliminar: () => void;
}

/** Ficha de lectura de un documento con sus acciones (editar / eliminar). */
export function DocumentDetail({ documento, tipo, onEliminar }: DocumentDetailProps) {
  return (
    <article className="detalle" aria-labelledby="detalle-titulo">
      <header className="detalle__encabezado">
        <TipoBadge tipo={tipo} />
        <h1 id="detalle-titulo">{documento.titulo}</h1>
      </header>

      <dl className="detalle__datos">
        <div>
          <dt>Fecha del documento</dt>
          <dd>
            <time dateTime={documento.fecha}>{formatearFecha(documento.fecha)}</time>
          </dd>
        </div>
        <div>
          <dt>Referencia</dt>
          <dd>{documento.referencia || "Sin referencia"}</dd>
        </div>
        <div className="detalle__ancho">
          <dt>Descripción</dt>
          {/* React escapa el texto: el contenido nunca se interpreta como HTML. */}
          <dd className="detalle__descripcion">{documento.descripcion}</dd>
        </div>
        <div>
          <dt>Archivo adjunto</dt>
          <dd>
            {documento.archivo ? (
              <>
                <span aria-hidden="true">📎 </span>
                {documento.archivo.nombre} ({formatearTamano(documento.archivo.tamanoBytes)})
              </>
            ) : (
              "Sin archivo adjunto"
            )}
          </dd>
        </div>
        <div>
          <dt>Última modificación</dt>
          <dd>{formatearFechaHora(documento.actualizadoEn)}</dd>
        </div>
      </dl>

      <div className="detalle__acciones">
        <Link href={`/documentos/${documento.id}/editar`} className="btn btn--primario">
          Editar documento
        </Link>
        <button type="button" className="btn btn--peligro-suave" onClick={onEliminar}>
          Eliminar documento
        </button>
      </div>
    </article>
  );
}
