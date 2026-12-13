"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { FormField } from "@/components/ui/FormField";
import { ApiError } from "@/lib/api/client";
import { formatearTamano, hoyIso } from "@/lib/format";
import type { ArchivoAdjunto, Documento, DocumentoInput, TipoDocumento } from "@/lib/types";
import { ACCEPT_ARCHIVOS, LIMITES, validarArchivo, validarDocumento, type ErroresDocumento } from "@/lib/validation";

interface DocumentFormProps {
  /** Documento a editar. Si no se entrega, el formulario funciona en modo "crear". */
  inicial?: Documento;
  tipos: TipoDocumento[];
  textoEnviar: string;
  onEnviar: (datos: DocumentoInput) => Promise<void>;
  onCancelar: () => void;
}

interface Valores {
  titulo: string;
  tipoDocumentoId: string;
  fecha: string;
  referencia: string;
  descripcion: string;
  archivo: ArchivoAdjunto | null;
}

function valoresDesde(doc?: Documento): Valores {
  return {
    titulo: doc?.titulo ?? "",
    tipoDocumentoId: doc ? String(doc.tipoDocumentoId) : "",
    fecha: doc?.fecha ?? hoyIso(),
    referencia: doc?.referencia ?? "",
    descripcion: doc?.descripcion ?? "",
    archivo: doc?.archivo ?? null,
  };
}

const ORDEN_CAMPOS: Array<keyof Valores> = ["titulo", "tipoDocumentoId", "fecha", "referencia", "descripcion", "archivo"];
const ETIQUETAS: Record<keyof Valores, string> = {
  titulo: "Título",
  tipoDocumentoId: "Tipo de documento",
  fecha: "Fecha del documento",
  referencia: "Referencia",
  descripcion: "Descripción",
  archivo: "Archivo adjunto",
};
const idCampo = (campo: keyof Valores) => `campo-${campo}`;

/**
 * Formulario de creación y edición. Valida en el cliente con las mismas reglas que la API,
 * muestra un resumen de errores enlazado a cada campo (WCAG 3.3.1) y advierte si hay
 * cambios sin guardar al salir de la página.
 */
export function DocumentForm({ inicial, tipos, textoEnviar, onEnviar, onCancelar }: DocumentFormProps) {
  const [valores, setValores] = useState<Valores>(() => valoresDesde(inicial));
  const [errores, setErrores] = useState<ErroresDocumento>({});
  const [errorGeneral, setErrorGeneral] = useState<{ mensaje: string; deCampos: boolean } | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [modificado, setModificado] = useState(false);
  const resumenRef = useRef<HTMLDivElement>(null);
  const archivoRef = useRef<HTMLInputElement>(null);

  // Advertencia nativa del navegador si se intenta cerrar/recargar con cambios sin guardar.
  useEffect(() => {
    if (!modificado) return;
    const aviso = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", aviso);
    return () => window.removeEventListener("beforeunload", aviso);
  }, [modificado]);

  function actualizar<K extends keyof Valores>(campo: K, valor: Valores[K]) {
    setValores((v) => ({ ...v, [campo]: valor }));
    setModificado(true);
    // El error del campo se limpia en cuanto el usuario lo corrige.
    if (errores[campo]) {
      setErrores((prev) => {
        const resto = { ...prev };
        delete resto[campo as keyof ErroresDocumento];
        return resto;
      });
    }
  }

  function alSeleccionarArchivo(e: React.ChangeEvent<HTMLInputElement>) {
    const archivo = e.target.files?.[0];
    if (!archivo) return;
    const error = validarArchivo(archivo);
    if (error) {
      setErrores((er) => ({ ...er, archivo: error }));
      e.target.value = "";
      return;
    }
    actualizar("archivo", { nombre: archivo.name, tipoMime: archivo.type, tamanoBytes: archivo.size });
  }

  function quitarArchivo() {
    actualizar("archivo", null);
    if (archivoRef.current) archivoRef.current.value = "";
  }

  function mostrarErrores(nuevos: ErroresDocumento, mensaje: string) {
    setErrores(nuevos);
    setErrorGeneral({ mensaje, deCampos: Object.keys(nuevos).length > 0 });
    // Se lleva el foco al resumen para que lectores de pantalla y teclado lo encuentren de inmediato.
    requestAnimationFrame(() => resumenRef.current?.focus());
  }

  async function alEnviar(e: FormEvent) {
    e.preventDefault();
    if (enviando) return;
    const resultado = validarDocumento(
      { ...valores, tipoDocumentoId: Number(valores.tipoDocumentoId) },
      tipos.map((t) => t.id),
    );
    if (!resultado.ok) {
      mostrarErrores(resultado.errores, "Hay campos por corregir antes de guardar.");
      return;
    }
    setEnviando(true);
    setErrorGeneral(null);
    try {
      await onEnviar(resultado.datos);
      setModificado(false);
      // En modo crear se limpia el formulario: con Cache Components la página queda oculta
      // (no desmontada) y, sin esto, al volver a "Registrar documento" reaparecerían los datos.
      if (!inicial) setValores(valoresDesde());
    } catch (err) {
      if (err instanceof ApiError && err.campos) {
        mostrarErrores(err.campos, err.message);
      } else {
        mostrarErrores({}, err instanceof Error ? err.message : "No fue posible guardar el documento.");
      }
    } finally {
      setEnviando(false);
    }
  }

  const camposConError = ORDEN_CAMPOS.filter((c) => errores[c]);
  // Si el error era sólo de validación de campos y el usuario ya los corrigió todos, el resumen desaparece.
  const mostrarResumen = errorGeneral !== null && (!errorGeneral.deCampos || camposConError.length > 0);

  return (
    <form className="formulario" onSubmit={alEnviar} noValidate aria-busy={enviando}>
      {mostrarResumen && (
        <div ref={resumenRef} className="resumen-errores" role="alert" tabIndex={-1}>
          <p className="resumen-errores__titulo">{errorGeneral.mensaje}</p>
          {camposConError.length > 0 && (
            <ul>
              {camposConError.map((c) => (
                <li key={c}>
                  <a href={`#${idCampo(c)}`}>
                    {ETIQUETAS[c]}: {errores[c]}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <p className="formulario__nota">Los campos marcados como obligatorios deben completarse para guardar.</p>

      <FormField id={idCampo("titulo")} etiqueta="Título" requerido error={errores.titulo} ayuda="Ej.: Citación a apoderados de 4.° básico">
        <input
          type="text"
          value={valores.titulo}
          onChange={(e) => actualizar("titulo", e.target.value)}
          maxLength={LIMITES.tituloMax}
          autoComplete="off"
        />
      </FormField>

      <div className="formulario__fila">
        <FormField id={idCampo("tipoDocumentoId")} etiqueta="Tipo de documento" requerido error={errores.tipoDocumentoId}>
          <select value={valores.tipoDocumentoId} onChange={(e) => actualizar("tipoDocumentoId", e.target.value)}>
            <option value="">Seleccione un tipo…</option>
            {tipos.map((t) => (
              <option key={t.id} value={t.id}>
                {t.nombre}
              </option>
            ))}
          </select>
        </FormField>

        <FormField id={idCampo("fecha")} etiqueta="Fecha del documento" requerido error={errores.fecha}>
          <input type="date" value={valores.fecha} onChange={(e) => actualizar("fecha", e.target.value)} min="2000-01-01" />
        </FormField>
      </div>

      <FormField
        id={idCampo("referencia")}
        etiqueta="Referencia"
        error={errores.referencia}
        ayuda="N° de memo, oficio, acta o folio. Ej.: ORD. N° 017"
      >
        <input
          type="text"
          value={valores.referencia}
          onChange={(e) => actualizar("referencia", e.target.value)}
          maxLength={LIMITES.referenciaMax}
          autoComplete="off"
        />
      </FormField>

      <FormField
        id={idCampo("descripcion")}
        etiqueta="Descripción"
        requerido
        error={errores.descripcion}
        ayuda={`Resumen del contenido. ${valores.descripcion.length} de ${LIMITES.descripcionMax} caracteres.`}
      >
        <textarea
          rows={5}
          value={valores.descripcion}
          onChange={(e) => actualizar("descripcion", e.target.value)}
          maxLength={LIMITES.descripcionMax}
        />
      </FormField>

      <FormField
        id={idCampo("archivo")}
        etiqueta="Archivo adjunto"
        error={errores.archivo}
        ayuda="PDF, Word, JPG o PNG. Máximo 5 MB."
      >
        <input ref={archivoRef} type="file" accept={ACCEPT_ARCHIVOS} onChange={alSeleccionarArchivo} />
      </FormField>
      {valores.archivo && (
        <div className="archivo-actual">
          <span>
            <span aria-hidden="true">📎 </span>
            Archivo actual: <strong>{valores.archivo.nombre}</strong> ({formatearTamano(valores.archivo.tamanoBytes)})
          </span>
          <button type="button" className="btn btn--terciario btn--chico" onClick={quitarArchivo}>
            Quitar archivo
          </button>
        </div>
      )}

      <div className="formulario__acciones">
        <button type="button" className="btn btn--secundario" onClick={onCancelar} disabled={enviando}>
          Cancelar
        </button>
        <button type="submit" className="btn btn--primario" disabled={enviando}>
          {enviando ? "Guardando…" : textoEnviar}
        </button>
      </div>
    </form>
  );
}
