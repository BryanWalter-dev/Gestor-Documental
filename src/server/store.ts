import type { Documento, DocumentoInput, TipoDocumento } from "@/lib/types";

/**
 * API simulada (mock) en memoria. Respeta el mismo contrato que expondrá el Backend real,
 * por lo que basta con cambiar NEXT_PUBLIC_API_BASE_URL para integrarse con él.
 *
 * Se guarda en globalThis para que los datos sobrevivan a la recarga en caliente de `next dev`.
 * En un entorno serverless cada instancia tiene su propia memoria: los datos son de demostración.
 */

export const TIPOS_DOCUMENTO: TipoDocumento[] = [
  { id: 1, codigo: "MEMO", nombre: "Memo" },
  { id: 2, codigo: "OFICIO", nombre: "Oficio" },
  { id: 3, codigo: "CITACION", nombre: "Citación de apoderados" },
  { id: 4, codigo: "ACUERDO", nombre: "Acuerdo de apoderados" },
  { id: 5, codigo: "REUNION", nombre: "Reunión comunal" },
  { id: 6, codigo: "PERMISO", nombre: "Permiso administrativo" },
];

function semilla(): Documento[] {
  const base: Array<Omit<Documento, "id" | "creadoEn" | "actualizadoEn">> = [
    {
      titulo: "Memo: calendario de evaluaciones del primer semestre",
      tipoDocumentoId: 1,
      fecha: "2026-03-09",
      referencia: "MEMO N° 004/2026",
      descripcion: "Informa a docentes el calendario de evaluaciones y los plazos de entrega de notas a UTP.",
      archivo: { nombre: "memo-004-calendario.pdf", tipoMime: "application/pdf", tamanoBytes: 182_340 },
    },
    {
      titulo: "Oficio a la Corporación Municipal por reparación de techumbre",
      tipoDocumentoId: 2,
      fecha: "2026-04-14",
      referencia: "ORD. N° 017",
      descripcion: "Solicitud formal de evaluación y reparación de la techumbre del pabellón de prekínder.",
      archivo: null,
    },
    {
      titulo: "Citación a apoderados de 6.° básico",
      tipoDocumentoId: 3,
      fecha: "2026-05-06",
      referencia: "CIT-6B-05",
      descripcion: "Reunión de apoderados para revisar el plan de convivencia escolar del curso.",
      archivo: null,
    },
    {
      titulo: "Acuerdo del Centro de Padres: aporte para gira de estudios",
      tipoDocumentoId: 4,
      fecha: "2026-05-20",
      referencia: "ACTA CGPA 03/2026",
      descripcion: "Acta firmada con el acuerdo de aporte voluntario y el calendario de actividades de financiamiento.",
      archivo: { nombre: "acta-cgpa-03.docx", tipoMime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", tamanoBytes: 48_120 },
    },
    {
      titulo: "Reunión comunal de directores – María Pinto",
      tipoDocumentoId: 5,
      fecha: "2026-06-02",
      referencia: "RC-DAEM-06",
      descripcion: "Presentación de lineamientos comunales de transporte escolar y alimentación JUNAEB.",
      archivo: null,
    },
    {
      titulo: "Permiso administrativo – asistente de la educación",
      tipoDocumentoId: 6,
      fecha: "2026-06-18",
      referencia: "PA-2026-011",
      descripcion: "Solicitud de permiso administrativo por un día con goce de remuneraciones.",
      archivo: null,
    },
  ];
  const ahora = new Date().toISOString();
  return base.map((d, i) => ({ ...d, id: i + 1, creadoEn: ahora, actualizadoEn: ahora }));
}

interface Db {
  documentos: Documento[];
  siguienteId: number;
}

const g = globalThis as typeof globalThis & { __gestorDb?: Db };
const db: Db = (g.__gestorDb ??= { documentos: semilla(), siguienteId: 7 });

function normalizar(texto: string): string {
  return texto.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

export const store = {
  listar({ q, tipo }: { q?: string; tipo?: number }): Documento[] {
    const termino = q ? normalizar(q) : "";
    return db.documentos
      .filter((d) => (tipo ? d.tipoDocumentoId === tipo : true))
      .filter((d) =>
        termino ? normalizar(`${d.titulo} ${d.referencia} ${d.descripcion}`).includes(termino) : true,
      )
      .sort((a, b) => b.fecha.localeCompare(a.fecha) || b.id - a.id);
  },
  obtener(id: number): Documento | undefined {
    return db.documentos.find((d) => d.id === id);
  },
  crear(datos: DocumentoInput): Documento {
    const ahora = new Date().toISOString();
    const doc: Documento = { ...datos, id: db.siguienteId++, creadoEn: ahora, actualizadoEn: ahora };
    db.documentos.push(doc);
    return doc;
  },
  actualizar(id: number, datos: DocumentoInput): Documento | undefined {
    const i = db.documentos.findIndex((d) => d.id === id);
    if (i === -1) return undefined;
    db.documentos[i] = { ...db.documentos[i], ...datos, actualizadoEn: new Date().toISOString() };
    return db.documentos[i];
  },
  eliminar(id: number): boolean {
    const largo = db.documentos.length;
    db.documentos = db.documentos.filter((d) => d.id !== id);
    return db.documentos.length < largo;
  },
};

/** Retardo artificial opcional para poder observar los estados de carga en la demo. */
export async function latenciaSimulada() {
  const ms = Number(process.env.MOCK_API_LATENCY_MS ?? 0);
  if (ms > 0) await new Promise((r) => setTimeout(r, Math.min(ms, 5000)));
}
