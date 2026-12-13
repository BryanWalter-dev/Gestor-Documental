"use client";

import { useEffect, useState } from "react";

/** Devuelve `valor` sólo cuando deja de cambiar durante `ms` milisegundos. */
export function useDebouncedValue<T>(valor: T, ms = 300): T {
  const [debounced, setDebounced] = useState(valor);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(valor), ms);
    return () => clearTimeout(t);
  }, [valor, ms]);
  return debounced;
}
