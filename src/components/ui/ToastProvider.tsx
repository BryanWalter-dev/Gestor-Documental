"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";

type TipoToast = "exito" | "error" | "info";
interface Toast {
  id: number;
  tipo: TipoToast;
  mensaje: string;
}

interface ToastApi {
  notificar: (mensaje: string, tipo?: TipoToast) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

const DURACION_MS = 5000;

/**
 * Mensajes de estado globales (WCAG 4.1.3 Status Messages): se anuncian por lector de pantalla
 * mediante regiones aria-live sin mover el foco del usuario.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const siguienteId = useRef(1);

  const cerrar = useCallback((id: number) => setToasts((ts) => ts.filter((t) => t.id !== id)), []);

  const notificar = useCallback(
    (mensaje: string, tipo: TipoToast = "exito") => {
      const id = siguienteId.current++;
      setToasts((ts) => [...ts.slice(-2), { id, tipo, mensaje }]);
      setTimeout(() => cerrar(id), DURACION_MS);
    },
    [cerrar],
  );

  // El valor del contexto es estable: los consumidores no se re-renderizan al cambiar la lista de toasts.
  const api = useMemo(() => ({ notificar }), [notificar]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="toasts" aria-live="polite" aria-atomic="false">
        {toasts
          .filter((t) => t.tipo !== "error")
          .map((t) => (
            <ToastItem key={t.id} toast={t} onCerrar={cerrar} />
          ))}
      </div>
      <div className="toasts toasts--errores" role="alert" aria-atomic="false">
        {toasts
          .filter((t) => t.tipo === "error")
          .map((t) => (
            <ToastItem key={t.id} toast={t} onCerrar={cerrar} />
          ))}
      </div>
    </ToastContext.Provider>
  );
}

const ICONOS: Record<TipoToast, string> = { exito: "✓", error: "!", info: "i" };

function ToastItem({ toast, onCerrar }: { toast: Toast; onCerrar: (id: number) => void }) {
  return (
    <div className={`toast toast--${toast.tipo}`}>
      <span className="toast__icono" aria-hidden="true">
        {ICONOS[toast.tipo]}
      </span>
      <p className="toast__texto">{toast.mensaje}</p>
      <button type="button" className="toast__cerrar" onClick={() => onCerrar(toast.id)} aria-label="Cerrar mensaje">
        ×
      </button>
    </div>
  );
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast debe usarse dentro de <ToastProvider>");
  return ctx;
}
