import type { ReactNode } from "react";

type Variante = "cargando" | "vacio" | "error";

interface StatusMessageProps {
  variante: Variante;
  titulo: string;
  children?: ReactNode;
  /** Acción opcional (p. ej. botón "Reintentar" o "Limpiar filtros"). */
  accion?: ReactNode;
}

/**
 * Mensaje de estado reutilizable para carga, ausencia de resultados y errores.
 * Usa role="status" (cortés) o role="alert" (error) para que el lector de pantalla lo anuncie.
 */
export function StatusMessage({ variante, titulo, children, accion }: StatusMessageProps) {
  return (
    <div className={`estado estado--${variante}`} role={variante === "error" ? "alert" : "status"}>
      {variante === "cargando" ? (
        <span className="spinner" aria-hidden="true" />
      ) : (
        <span className="estado__icono" aria-hidden="true">
          {variante === "error" ? "⚠" : "📂"}
        </span>
      )}
      <div>
        <p className="estado__titulo">{titulo}</p>
        {children && <div className="estado__detalle">{children}</div>}
        {accion && <div className="estado__accion">{accion}</div>}
      </div>
    </div>
  );
}
