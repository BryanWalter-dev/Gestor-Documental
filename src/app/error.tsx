"use client";

import { StatusMessage } from "@/components/ui/StatusMessage";

/** Límite de error de la aplicación: muestra un mensaje amable sin detalles técnicos. */
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <StatusMessage
      variante="error"
      titulo="Algo salió mal"
      accion={
        <button type="button" className="btn btn--primario" onClick={reset}>
          Intentar nuevamente
        </button>
      }
    >
      Ocurrió un problema inesperado al mostrar esta pantalla. Si persiste, informe al encargado del sistema.
    </StatusMessage>
  );
}
