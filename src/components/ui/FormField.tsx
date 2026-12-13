import { cloneElement, useId, type ReactElement } from "react";

interface FormFieldProps {
  /** id del control; útil para enlazarlo desde el resumen de errores. */
  id?: string;
  etiqueta: string;
  requerido?: boolean;
  ayuda?: string;
  error?: string;
  /** Un único control (input, select, textarea). Se le inyectan id y atributos ARIA. */
  children: ReactElement<Record<string, unknown>>;
}

/**
 * Campo de formulario accesible: asocia <label>, texto de ayuda y mensaje de error
 * al control mediante id / aria-describedby / aria-invalid (WCAG 1.3.1, 3.3.1, 3.3.2).
 */
export function FormField({ id: idProp, etiqueta, requerido, ayuda, error, children }: FormFieldProps) {
  const idGenerado = useId();
  const id = idProp ?? idGenerado;
  const ayudaId = `${id}-ayuda`;
  const errorId = `${id}-error`;
  const describedBy = [ayuda && ayudaId, error && errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={`campo ${error ? "campo--error" : ""}`}>
      <label htmlFor={id} className="campo__etiqueta">
        {etiqueta}
        {requerido ? (
          <span className="campo__requerido"> (obligatorio)</span>
        ) : (
          <span className="campo__opcional"> (opcional)</span>
        )}
      </label>
      {ayuda && (
        <p id={ayudaId} className="campo__ayuda">
          {ayuda}
        </p>
      )}
      {cloneElement(children, {
        id,
        "aria-describedby": describedBy,
        "aria-invalid": error ? true : undefined,
        "aria-required": requerido || undefined,
      })}
      {error && (
        <p id={errorId} className="campo__error">
          <span aria-hidden="true">⚠ </span>
          {error}
        </p>
      )}
    </div>
  );
}
