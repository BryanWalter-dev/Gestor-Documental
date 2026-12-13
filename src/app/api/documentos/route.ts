import type { NextRequest } from "next/server";
import { validarDocumento } from "@/lib/validation";
import { TIPOS_DOCUMENTO, latenciaSimulada, store } from "@/server/store";
import { jsonError, leerJson } from "@/server/http";

const IDS_TIPOS = TIPOS_DOCUMENTO.map((t) => t.id);

/** GET /api/documentos?q=texto&tipo=1 → Documento[] */
export async function GET(req: NextRequest) {
  await latenciaSimulada();
  const q = (req.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 100);
  const tipoParam = req.nextUrl.searchParams.get("tipo");
  const tipo = tipoParam ? Number(tipoParam) : undefined;
  if (tipoParam && !IDS_TIPOS.includes(tipo as number)) {
    return jsonError(400, "El tipo de documento indicado no existe.");
  }
  return Response.json(store.listar({ q, tipo }), { headers: { "Cache-Control": "no-store" } });
}

/** POST /api/documentos  body: DocumentoInput → 201 Documento */
export async function POST(req: NextRequest) {
  await latenciaSimulada();
  const body = await leerJson(req);
  if (body === undefined) return jsonError(400, "El cuerpo de la solicitud no es un JSON válido.");
  const resultado = validarDocumento(body, IDS_TIPOS);
  if (!resultado.ok) return jsonError(400, "Revise los campos marcados.", resultado.errores);
  const creado = store.crear(resultado.datos);
  return Response.json(creado, { status: 201, headers: { Location: `/api/documentos/${creado.id}` } });
}
