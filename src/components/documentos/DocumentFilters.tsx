"use client";

import { memo } from "react";
import type { TipoDocumento } from "@/lib/types";

interface DocumentFiltersProps {
  texto: string;
  tipo: number | "";
  tipos: TipoDocumento[];
  onTextoChange: (valor: string) => void;
  onTipoChange: (valor: number | "") => void;
  onLimpiar: () => void;
}

/**
 * Búsqueda por texto y filtro por tipo. Componente controlado: no guarda estado propio,
 * sólo informa cambios al padre (DocumentosView), que decide cuándo consultar la API.
 */
export const DocumentFilters = memo(function DocumentFilters({
  texto,
  tipo,
  tipos,
  onTextoChange,
  onTipoChange,
  onLimpiar,
}: DocumentFiltersProps) {
  const hayFiltros = texto.trim() !== "" || tipo !== "";
  return (
    <div role="search" className="filtros" aria-label="Buscar y filtrar documentos">
      <div className="filtros__campo filtros__campo--busqueda">
        <label htmlFor="filtro-texto">Buscar</label>
        <input
          id="filtro-texto"
          type="search"
          value={texto}
          onChange={(e) => onTextoChange(e.target.value)}
          placeholder="Título, referencia o descripción"
          maxLength={100}
          autoComplete="off"
        />
      </div>
      <div className="filtros__campo">
        <label htmlFor="filtro-tipo">Tipo de documento</label>
        <select id="filtro-tipo" value={tipo} onChange={(e) => onTipoChange(e.target.value ? Number(e.target.value) : "")}>
          <option value="">Todos los tipos</option>
          {tipos.map((t) => (
            <option key={t.id} value={t.id}>
              {t.nombre}
            </option>
          ))}
        </select>
      </div>
      <button type="button" className="btn btn--terciario filtros__limpiar" onClick={onLimpiar} disabled={!hayFiltros}>
        Limpiar filtros
      </button>
    </div>
  );
});
