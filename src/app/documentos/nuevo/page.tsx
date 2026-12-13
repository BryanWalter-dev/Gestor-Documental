import type { Metadata } from "next";
import { NuevoDocumentoView } from "@/components/vistas/FormularioDocumentoView";

export const metadata: Metadata = { title: "Registrar documento" };

export default function NuevoDocumentoPage() {
  return <NuevoDocumentoView />;
}
