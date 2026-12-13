"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { DeleteDocumentDialog } from "@/components/documentos/DeleteDocumentDialog";
import { DocumentDetail } from "@/components/documentos/DocumentDetail";
import { StatusMessage } from "@/components/ui/StatusMessage";
import { useDocumento } from "@/hooks/useDocumentos";
import { useTiposDocumento } from "@/hooks/useTiposDocumento";

export function DetalleDocumentoView({ id }: { id: number | null }) {
  const router = useRouter();
  const documento = useDocumento(id);
  const { porId } = useTiposDocumento();
  const [confirmando, setConfirmando] = useState(false);

  return (
    <>
      <nav aria-label="Ruta de navegación" className="migas">
        <Link href="/">← Volver al listado</Link>
      </nav>

      {documento.estado === "cargando" && <StatusMessage variante="cargando" titulo="Cargando documento…" />}
      {documento.estado === "error" && (
        <StatusMessage
          variante="error"
          titulo="No se pudo mostrar el documento"
          accion={
            <Link href="/" className="btn btn--secundario">
              Ir al listado
            </Link>
          }
        >
          {documento.mensaje}
        </StatusMessage>
      )}
      {documento.estado === "listo" && (
        <>
          <DocumentDetail
            documento={documento.datos}
            tipo={porId.get(documento.datos.tipoDocumentoId)}
            onEliminar={() => setConfirmando(true)}
          />
          <DeleteDocumentDialog
            documento={confirmando ? documento.datos : null}
            onCerrar={() => setConfirmando(false)}
            onEliminado={() => router.push("/")}
          />
        </>
      )}
    </>
  );
}
