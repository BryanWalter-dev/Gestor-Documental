import type { NextRequest } from "next/server";
import { validarDocumento } from "@/lib/validation";
import { TIPOS_DOCUMENTO, latenciaSimulada, store } from "@/server/store";
import { jsonError, leerJson, parseId } from "@/server/http";

const IDS_TIPOS = TIPOS_DOCUMENTO.map((t) => t.id);
const NO_ENCONTRADO = "El documento no existe.";

/** GET /api/documentos/{id} → Documento */
export async function GET(_req: NextRequest, ctx: RouteContext<"/api/documentos/[id]">) {
  await latenciaSimulada();
  const id = parseId((await ctx.params).id);
  if (!id) return jsonError(400, "Identificador inválido.");
  const doc = store.obtener(id);
  return doc ? Response.json(doc, { headers: { "Cache-Control": "no-store" } }) : jsonError(404, NO_ENCONTRADO);
}

/** PUT /api/documentos/{id}  body: DocumentoInput → Documento */
export async function PUT(req: NextRequest, ctx: RouteContext<"/api/documentos/[id]">) {
  await latenciaSimulada();
  const id = parseId((await ctx.params).id);
  if (!id) return jsonError(400, "Identificador inválido.");
  const body = await leerJson(req);
  if (body === undefined) return jsonError(400, "El cuerpo de la solicitud no es un JSON válido.");
  const resultado = validarDocumento(body, IDS_TIPOS);
  if (!resultado.ok) return jsonError(400, "Revise los campos marcados.", resultado.errores);
  const actualizado = store.actualizar(id, resultado.datos);
  return actualizado ? Response.json(actualizado) : jsonError(404, NO_ENCONTRADO);
}

/** DELETE /api/documentos/{id} → 204 */
export async function DELETE(_req: NextRequest, ctx: RouteContext<"/api/documentos/[id]">) {
  await latenciaSimulada();
  const id = parseId((await ctx.params).id);
  if (!id) return jsonError(400, "Identificador inválido.");
  return store.eliminar(id) ? new Response(null, { status: 204 }) : jsonError(404, NO_ENCONTRADO);
}
