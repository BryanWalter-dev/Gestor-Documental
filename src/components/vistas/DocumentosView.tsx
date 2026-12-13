"use client";

import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { DeleteDocumentDialog } from "@/components/documentos/DeleteDocumentDialog";
import { DocumentFilters } from "@/components/documentos/DocumentFilters";
import { DocumentList } from "@/components/documentos/DocumentList";
import { StatusMessage } from "@/components/ui/StatusMessage";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useDocumentos } from "@/hooks/useDocumentos";
import { useTiposDocumento } from "@/hooks/useTiposDocumento";
import type { Documento } from "@/lib/types";

/** Pantalla principal: búsqueda, filtros, listado y eliminación de documentos. */
export function DocumentosView() {
  const [texto, setTexto] = useState("");
  const [tipo, setTipo] = useState<number | "">("");
  const [aEliminar, setAEliminar] = useState<Documento | null>(null);

  // La búsqueda por texto espera 300 ms sin teclear antes de consultar la API.
  const q = useDebouncedValue(texto.trim(), 300);
  const { tipos, porId, error: errorTipos } = useTiposDocumento();
  const listado = useDocumentos({ q, tipo: tipo || undefined });

  const limpiar = useCallback(() => {
    setTexto("");
    setTipo("");
  }, []);
  const cerrarDialogo = useCallback(() => setAEliminar(null), []);
  const tituloRef = useRef<HTMLHeadingElement>(null);
  const { quitarLocal } = listado;
  // Tras eliminar, la fila (y su botón) desaparecen: el foco se lleva al título de la página
  // para que el usuario de teclado o lector de pantalla no quede "perdido" en <body>.
  const alEliminar = useCallback(
    (id: number) => {
      quitarLocal(id);
      tituloRef.current?.focus();
    },
    [quitarLocal],
  );

  const documentos = listado.datos;
  const hayFiltros = q !== "" || tipo !== "";

  return (
    <>
      <div className="encabezado-pagina">
        <div>
          <h1 ref={tituloRef} tabIndex={-1}>
            Documentos
          </h1>
          <p className="encabezado-pagina__bajada">
            Memos, oficios, citaciones y acuerdos de apoderados, reuniones comunales y permisos administrativos.
          </p>
        </div>
        <Link href="/documentos/nuevo" className="btn btn--primario">
          <span aria-hidden="true">＋ </span>Registrar documento
        </Link>
      </div>

      <DocumentFilters
        texto={texto}
        tipo={tipo}
        tipos={tipos}
        onTextoChange={setTexto}
        onTipoChange={setTipo}
        onLimpiar={limpiar}
      />
      {errorTipos && <p className="aviso">{errorTipos} El filtro por tipo no está disponible.</p>}

      {/* Contador anunciado de forma cortés al cambiar la búsqueda. */}
      <p className="contador" role="status" aria-live="polite">
        {documentos && listado.estado !== "cargando"
          ? `${documentos.length} ${documentos.length === 1 ? "documento encontrado" : "documentos encontrados"}`
          : ""}
      </p>

      {listado.estado === "error" && (
        <StatusMessage
          variante="error"
          titulo="No se pudo cargar el listado"
          accion={
            <button type="button" className="btn btn--secundario" onClick={listado.recargar}>
              Reintentar
            </button>
          }
        >
          {listado.mensaje}
        </StatusMessage>
      )}

      {!documentos && listado.estado === "cargando" && <StatusMessage variante="cargando" titulo="Cargando documentos…" />}

      {documentos && documentos.length === 0 && listado.estado === "listo" && (
        <StatusMessage
          variante="vacio"
          titulo={hayFiltros ? "No hay documentos que coincidan con la búsqueda" : "Aún no hay documentos registrados"}
          accion={
            hayFiltros ? (
              <button type="button" className="btn btn--secundario" onClick={limpiar}>
                Limpiar filtros
              </button>
            ) : (
              <Link href="/documentos/nuevo" className="btn btn--primario">
                Registrar el primer documento
              </Link>
            )
          }
        >
          {hayFiltros ? "Pruebe con otras palabras o seleccione «Todos los tipos»." : null}
        </StatusMessage>
      )}

      {documentos && documentos.length > 0 && (
        <DocumentList
          documentos={documentos}
          tiposPorId={porId}
          onEliminar={setAEliminar}
          actualizando={listado.estado === "cargando"}
        />
      )}

      <DeleteDocumentDialog documento={aEliminar} onCerrar={cerrarDialogo} onEliminado={alEliminar} />
    </>
  );
}
