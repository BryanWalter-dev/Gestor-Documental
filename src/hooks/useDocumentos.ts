"use client";

import { useCallback, useEffect, useState } from "react";
import { esCancelacion } from "@/lib/api/client";
import { listarDocumentos, obtenerDocumento } from "@/lib/api/documentos";
import type { Documento, FiltrosDocumentos } from "@/lib/types";

export type Estado<T> =
  | { estado: "cargando"; datos?: T }
  | { estado: "listo"; datos: T }
  | { estado: "error"; mensaje: string; datos?: T };

/** Último resultado recibido, etiquetado con la "clave" de la petición que lo produjo. */
interface Resultado<T> {
  clave: string;
  datos?: T;
  error?: string;
}

function mensajeDe(err: unknown) {
  return err instanceof Error ? err.message : "Ocurrió un error inesperado.";
}

/**
 * Hook genérico de lectura. El estado "cargando" NO se guarda: se deriva comparando la clave
 * de la petición actual con la del último resultado. Así el efecto sólo llama a setState
 * en callbacks asíncronos (sin renders en cascada) y nunca se muestra un resultado obsoleto.
 * Cada cambio de clave cancela la petición anterior con AbortController.
 */
function useConsulta<T>(clave: string | null, cargar: (signal: AbortSignal) => Promise<T>) {
  const [resultado, setResultado] = useState<Resultado<T> | null>(null);
  const [version, setVersion] = useState(0);
  const claveCompleta = clave === null ? null : `${clave}#${version}`;

  useEffect(() => {
    if (claveCompleta === null) return;
    const ctrl = new AbortController();
    cargar(ctrl.signal)
      .then((datos) => setResultado({ clave: claveCompleta, datos }))
      .catch((err) => {
        if (esCancelacion(err)) return;
        setResultado((prev) => ({ clave: claveCompleta, error: mensajeDe(err), datos: prev?.datos }));
      });
    return () => ctrl.abort();
    // `cargar` se recrea en cada render; la clave ya representa todos sus parámetros.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [claveCompleta]);

  const recargar = useCallback(() => setVersion((v) => v + 1), []);

  const actualizarLocal = useCallback((fn: (datos: T) => T) => {
    setResultado((prev) => (prev?.datos !== undefined ? { ...prev, datos: fn(prev.datos) } : prev));
  }, []);

  let estado: Estado<T>;
  if (!resultado || resultado.clave !== claveCompleta) {
    // Se conservan los datos previos mientras carga, para no "parpadear" la tabla.
    estado = { estado: "cargando", datos: resultado?.datos };
  } else if (resultado.error !== undefined) {
    estado = { estado: "error", mensaje: resultado.error, datos: resultado.datos };
  } else {
    estado = { estado: "listo", datos: resultado.datos as T };
  }

  return { ...estado, recargar, actualizarLocal };
}

/** Listado de documentos según búsqueda y tipo. */
export function useDocumentos({ q, tipo }: FiltrosDocumentos) {
  const { actualizarLocal, ...consulta } = useConsulta(JSON.stringify({ q, tipo }), (signal) =>
    listarDocumentos({ q, tipo }, signal),
  );

  /** Quita un documento de la lista local tras eliminarlo, sin volver a pedir todo el listado. */
  const quitarLocal = useCallback(
    (id: number) => actualizarLocal((docs) => docs.filter((d) => d.id !== id)),
    [actualizarLocal],
  );

  return { ...consulta, quitarLocal };
}

/** Un documento por id. Un id inválido se informa sin llamar a la API. */
export function useDocumento(id: number | null): Estado<Documento> & { recargar: () => void } {
  const { estado, datos, recargar, ...resto } = useConsulta(id === null ? null : String(id), (signal) =>
    obtenerDocumento(id as number, signal),
  );
  if (id === null) {
    return { estado: "error", mensaje: "El identificador del documento no es válido.", recargar };
  }
  if (estado === "error") return { estado, datos, recargar, mensaje: (resto as { mensaje: string }).mensaje };
  if (estado === "listo") return { estado, datos: datos as Documento, recargar };
  return { estado, datos, recargar };
}
