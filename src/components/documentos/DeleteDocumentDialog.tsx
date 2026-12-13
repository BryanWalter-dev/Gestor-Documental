"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { useToast } from "@/components/ui/ToastProvider";
import { eliminarDocumento } from "@/lib/api/documentos";
import type { Documento } from "@/lib/types";

// Carga diferida: el código del diálogo sólo se descarga cuando alguien intenta eliminar.
const ConfirmDialog = dynamic(() => import("@/components/ui/ConfirmDialog"), { ssr: false });

interface DeleteDocumentDialogProps {
  /** Documento a eliminar; `null` mantiene el diálogo cerrado. */
  documento: Documento | null;
  onCerrar: () => void;
  onEliminado: (id: number) => void;
}

/**
 * Confirmación de eliminación reutilizada desde el listado y desde el detalle.
 * Muestra el título del documento para que el usuario sepa exactamente qué va a borrar.
 */
export function DeleteDocumentDialog({ documento, onCerrar, onEliminado }: DeleteDocumentDialogProps) {
  const { notificar } = useToast();
  const [procesando, setProcesando] = useState(false);
  // Elemento que abrió el diálogo, para devolverle el foco al cancelar (WCAG 2.4.3).
  const [origen, setOrigen] = useState<HTMLElement | null>(null);
  if (documento && !origen && typeof document !== "undefined") {
    setOrigen(document.activeElement as HTMLElement | null);
  }
  if (!documento && origen) setOrigen(null);

  if (!documento) return null;

  function cancelar() {
    onCerrar();
    if (origen?.isConnected) origen.focus();
  }

  async function confirmar() {
    if (!documento) return;
    setProcesando(true);
    try {
      await eliminarDocumento(documento.id);
      notificar(`Se eliminó «${documento.titulo}».`, "exito");
      onEliminado(documento.id);
    } catch (err) {
      notificar(err instanceof Error ? err.message : "No se pudo eliminar el documento.", "error");
    } finally {
      setProcesando(false);
      onCerrar();
    }
  }

  return (
    <ConfirmDialog
      abierto
      peligro
      procesando={procesando}
      titulo="¿Eliminar este documento?"
      mensaje={
        <>
          <p>
            Va a eliminar <strong>«{documento.titulo}»</strong>
            {documento.referencia ? ` (${documento.referencia})` : ""}.
          </p>
          <p>Esta acción no se puede deshacer.</p>
        </>
      }
      textoConfirmar="Sí, eliminar"
      textoCancelar="No, conservar"
      onConfirmar={confirmar}
      onCancelar={cancelar}
    />
  );
}
