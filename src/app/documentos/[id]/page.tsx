import type { Metadata } from "next";
import { Suspense } from "react";
import { StatusMessage } from "@/components/ui/StatusMessage";
import { DetalleDocumentoView } from "@/components/vistas/DetalleDocumentoView";
import { parseIdRuta } from "@/lib/ruta";

export const metadata: Metadata = { title: "Detalle del documento" };

/** El id es dato de tiempo de ejecución: se resuelve dentro de <Suspense> (requisito de Cache Components). */
export default function DetalleDocumentoPage({ params }: PageProps<"/documentos/[id]">) {
  return (
    <Suspense fallback={<StatusMessage variante="cargando" titulo="Cargando documento…" />}>
      {params.then(({ id }) => (
        <DetalleDocumentoView id={parseIdRuta(id)} />
      ))}
    </Suspense>
  );
}
