"use client";

import { useEffect, useMemo, useState } from "react";
import { listarTiposDocumento } from "@/lib/api/documentos";
import type { TipoDocumento } from "@/lib/types";

/**
 * Catálogo de tipos de documento con caché a nivel de módulo:
 * filtros, listado, detalle y formulario comparten UNA sola petición por sesión.
 */
let cache: TipoDocumento[] | null = null;
let enCurso: Promise<TipoDocumento[]> | null = null;

function cargarTipos(): Promise<TipoDocumento[]> {
  if (cache) return Promise.resolve(cache);
  enCurso ??= listarTiposDocumento()
    .then((tipos) => (cache = tipos))
    .finally(() => {
      enCurso = null;
    });
  return enCurso;
}

export function useTiposDocumento() {
  const [tipos, setTipos] = useState<TipoDocumento[] | null>(cache);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cache) return;
    let activo = true;
    cargarTipos()
      .then((t) => activo && setTipos(t))
      .catch(() => activo && setError("No se pudieron cargar los tipos de documento."));
    return () => {
      activo = false;
    };
  }, []);

  /** Mapa id → tipo para buscar en O(1) desde cada fila del listado. */
  const porId = useMemo(() => new Map((tipos ?? []).map((t) => [t.id, t])), [tipos]);

  return { tipos: tipos ?? [], porId, cargando: tipos === null && !error, error };
}
