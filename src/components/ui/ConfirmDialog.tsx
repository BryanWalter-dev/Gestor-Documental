"use client";

import { useEffect, useId, useLayoutEffect, useRef } from "react";

export interface ConfirmDialogProps {
  abierto: boolean;
  titulo: string;
  mensaje: React.ReactNode;
  textoConfirmar?: string;
  textoCancelar?: string;
  procesando?: boolean;
  peligro?: boolean;
  onConfirmar: () => void;
  onCancelar: () => void;
}

/**
 * Diálogo modal de confirmación sobre el elemento nativo <dialog>:
 * el navegador ya resuelve el atrapado de foco, la tecla Escape y el fondo inerte.
 * El foco inicial va a "Cancelar" para que Enter nunca borre por accidente.
 */
export default function ConfirmDialog({
  abierto,
  titulo,
  mensaje,
  textoConfirmar = "Confirmar",
  textoCancelar = "Cancelar",
  procesando = false,
  peligro = false,
  onConfirmar,
  onCancelar,
}: ConfirmDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const cancelarRef = useRef<HTMLButtonElement>(null);
  const tituloId = useId();
  const mensajeId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (abierto && !dialog.open) {
      dialog.showModal();
      cancelarRef.current?.focus();
    } else if (!abierto && dialog.open) {
      dialog.close();
    }
  }, [abierto]);

  // Con Cache Components la página queda oculta (Activity) al navegar: cerrar el diálogo
  // para que no reaparezca abierto al volver.
  useLayoutEffect(() => {
    const dialog = ref.current;
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby={tituloId}
      aria-describedby={mensajeId}
      onCancel={(e) => {
        e.preventDefault();
        if (!procesando) onCancelar();
      }}
    >
      <h2 id={tituloId} className="dialog__titulo">
        {titulo}
      </h2>
      <div id={mensajeId} className="dialog__mensaje">
        {mensaje}
      </div>
      <div className="dialog__acciones">
        <button ref={cancelarRef} type="button" className="btn btn--secundario" onClick={onCancelar} disabled={procesando}>
          {textoCancelar}
        </button>
        <button
          type="button"
          className={`btn ${peligro ? "btn--peligro" : "btn--primario"}`}
          onClick={onConfirmar}
          disabled={procesando}
          aria-busy={procesando}
        >
          {procesando ? "Procesando…" : textoConfirmar}
        </button>
      </div>
    </dialog>
  );
}
