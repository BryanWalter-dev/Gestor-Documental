"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { DocumentForm } from "@/components/documentos/DocumentForm";
import { StatusMessage } from "@/components/ui/StatusMessage";
import { useToast } from "@/components/ui/ToastProvider";
import { useDocumento } from "@/hooks/useDocumentos";
import { useTiposDocumento } from "@/hooks/useTiposDocumento";
import { actualizarDocumento, crearDocumento } from "@/lib/api/documentos";
import type { Documento, DocumentoInput, TipoDocumento } from "@/lib/types";

/** Pantalla "Registrar documento" (POST). */
export function NuevoDocumentoView() {
  const router = useRouter();
  const { notificar } = useToast();
  const { tipos, cargando, error } = useTiposDocumento();

  async function crear(datos: DocumentoInput) {
    const creado = await crearDocumento(datos);
    notificar(`Documento «${creado.titulo}» registrado correctamente.`);
    router.push(`/documentos/${creado.id}`);
  }

  return (
    <Contenedor titulo="Registrar documento" volverA="/">
      <CuerpoFormulario cargandoTipos={cargando} errorTipos={error} tipos={tipos} textoEnviar="Registrar documento" onEnviar={crear} onCancelar={() => router.push("/")} />
    </Contenedor>
  );
}

/** Pantalla "Editar documento" (GET por id + PUT). */
export function EditarDocumentoView({ id }: { id: number | null }) {
  const router = useRouter();
  const { notificar } = useToast();
  const documento = useDocumento(id);
  const { tipos, cargando, error } = useTiposDocumento();
  const volverA = id ? `/documentos/${id}` : "/";

  async function guardar(datos: DocumentoInput) {
    if (!id) return;
    const actualizado = await actualizarDocumento(id, datos);
    notificar(`Cambios guardados en «${actualizado.titulo}».`);
    router.push(`/documentos/${id}`);
  }

  return (
    <Contenedor titulo="Editar documento" volverA={volverA}>
      {documento.estado === "cargando" && <StatusMessage variante="cargando" titulo="Cargando documento…" />}
      {documento.estado === "error" && (
        <StatusMessage variante="error" titulo="No se puede editar el documento">
          {documento.mensaje}
        </StatusMessage>
      )}
      {documento.estado === "listo" && (
        <CuerpoFormulario
          // La key reinicia el formulario si cambia el documento o su versión.
          key={`${documento.datos.id}-${documento.datos.actualizadoEn}`}
          inicial={documento.datos}
          cargandoTipos={cargando}
          errorTipos={error}
          tipos={tipos}
          textoEnviar="Guardar cambios"
          onEnviar={guardar}
          onCancelar={() => router.push(volverA)}
        />
      )}
    </Contenedor>
  );
}

function Contenedor({ titulo, volverA, children }: { titulo: string; volverA: string; children: React.ReactNode }) {
  return (
    <>
      <nav aria-label="Ruta de navegación" className="migas">
        <Link href={volverA}>← Volver</Link>
      </nav>
      <div className="tarjeta">
        <h1>{titulo}</h1>
        {children}
      </div>
    </>
  );
}

interface CuerpoFormularioProps {
  inicial?: Documento;
  cargandoTipos: boolean;
  errorTipos: string | null;
  tipos: TipoDocumento[];
  textoEnviar: string;
  onEnviar: (datos: DocumentoInput) => Promise<void>;
  onCancelar: () => void;
}

function CuerpoFormulario({ cargandoTipos, errorTipos, ...props }: CuerpoFormularioProps) {
  if (cargandoTipos) return <StatusMessage variante="cargando" titulo="Preparando formulario…" />;
  if (errorTipos) return <StatusMessage variante="error" titulo="No se puede mostrar el formulario">{errorTipos}</StatusMessage>;
  return <DocumentForm {...props} />;
}
