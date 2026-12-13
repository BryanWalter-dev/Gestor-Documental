import Link from "next/link";
import { StatusMessage } from "@/components/ui/StatusMessage";

export default function NotFound() {
  return (
    <StatusMessage
      variante="error"
      titulo="Página no encontrada"
      accion={
        <Link href="/" className="btn btn--primario">
          Ir al listado de documentos
        </Link>
      }
    >
      La dirección que abrió no existe dentro del Gestor Documental.
    </StatusMessage>
  );
}
