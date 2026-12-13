import { TIPOS_DOCUMENTO } from "@/server/store";

/** GET /api/tipos-documento → TipoDocumento[] (catálogo estático: se prerenderiza en el build). */
export async function GET() {
  return Response.json(TIPOS_DOCUMENTO);
}
