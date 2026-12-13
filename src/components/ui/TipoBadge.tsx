import { memo } from "react";
import type { TipoDocumento } from "@/lib/types";

/**
 * Etiqueta visual del tipo de documento. El color es un apoyo: el nombre siempre va en texto
 * (WCAG 1.4.1, no transmitir información sólo con color).
 */
export const TipoBadge = memo(function TipoBadge({ tipo }: { tipo?: TipoDocumento }) {
  if (!tipo) return <span className="badge">Sin tipo</span>;
  return <span className={`badge badge--${tipo.codigo.toLowerCase()}`}>{tipo.nombre}</span>;
});
