import type { Metadata } from "next";
import { Suspense } from "react";
import { StatusMessage } from "@/components/ui/StatusMessage";
import { EditarDocumentoView } from "@/components/vistas/FormularioDocumentoView";
import { parseIdRuta } from "@/lib/ruta";

export const metadata: Metadata = { title: "Editar documento" };

export default function EditarDocumentoPage({ params }: PageProps<"/documentos/[id]/editar">) {
  return (
    <Suspense fallback={<StatusMessage variante="cargando" titulo="Cargando documento…" />}>
      {params.then(({ id }) => (
        <EditarDocumentoView id={parseIdRuta(id)} />
      ))}
    </Suspense>
  );
}
