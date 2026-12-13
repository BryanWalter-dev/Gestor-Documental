# Gestor Documental — Escuela Básica G-733 Chorombo Bajo

Frontend del Sistema de Gestión Documental del equipo directivo de la **Escuela Básica G-733 Chorombo Bajo** (comuna de María Pinto).
Evaluación Sumativa Unidad 3 · Desarrollo Frontend · Instituto Profesional San Sebastián.

| | |
|---|---|
| **Equipo** | Bryan Walter (trabajo individual) |
| **Integrante** | Bryan Walter |
| **Docente** | Rodrigo Matus |
| **Repositorio** | https://github.com/BryanWalter-dev/Gestor-Documental |
| **Framework** | Next.js 16 (App Router) + React 19 + TypeScript |

---

## Índice

1. [Problema y solución](#1-problema-y-solución)
2. [Tecnologías](#2-tecnologías)
3. [Estructura del proyecto](#3-estructura-del-proyecto)
4. [Componentes](#4-componentes)
5. [Instalación y ejecución](#5-instalación-y-ejecución)
6. [Variables de configuración](#6-variables-de-configuración)
7. [Endpoints consumidos](#7-endpoints-consumidos)
8. [Integración de componentes](#8-integración-de-componentes)
9. [Ejecución en modo producción y despliegue](#9-ejecución-en-modo-producción-y-despliegue)
10. [Accesibilidad y usabilidad](#10-accesibilidad-y-usabilidad)
11. [Buenas prácticas aplicadas al proyecto](#11-buenas-prácticas-aplicadas-al-proyecto)
12. [Seguridad](#12-seguridad)
13. [Optimizaciones](#13-optimizaciones)
14. [Dificultades y soluciones (problemas técnicos resueltos)](#14-dificultades-y-soluciones-problemas-técnicos-resueltos)
15. [Control de versiones y trabajo colaborativo](#15-control-de-versiones-y-trabajo-colaborativo)
16. [Retrospectiva y mejora continua](#16-retrospectiva-y-mejora-continua)
17. [Guion de la demostración](#17-guion-de-la-demostración)

---

## 1. Problema y solución

**Problema.** El equipo directivo gestiona en forma manual memos, oficios, citaciones de apoderados, acuerdos de apoderados, documentos de reuniones comunales y permisos administrativos. No existe un sistema previo, la escuela tiene recursos económicos limitados y el equipo disponible es un notebook básico (Core i5, 8 GB RAM) en portería.

**Solución.** Una aplicación web sencilla, accesible y liviana que centraliza la documentación y permite al equipo directivo:

- **Visualizar** el listado de documentos (título, tipo, fecha, referencia/descripción y acciones).
- **Buscar** por texto (título, referencia o descripción, sin importar tildes) y **filtrar por tipo**.
- **Consultar el detalle** de un documento.
- **Registrar**, **modificar** y **eliminar** documentos (con confirmación).
- Adjuntar el archivo del documento (PDF, Word, JPG o PNG, máx. 5 MB) con validación previa.

Decisiones pensadas para la realidad del cliente: sin costos de licencia (todo open source y despliegue gratuito), sin fuentes ni librerías externas pesadas (carga rápida en equipos modestos y conexiones rurales), y una interfaz en lenguaje simple, con textos de ayuda y retroalimentación visible en cada acción.

El Frontend consume una API REST con el contrato definido para el proyecto Backend. Mientras el Backend no esté disponible, el proyecto incluye una **API simulada** (Route Handlers de Next.js) que respeta exactamente el mismo contrato; para integrarse con el Backend real basta con cambiar una variable de entorno.

## 2. Tecnologías

| Tecnología | Versión | Uso |
|---|---|---|
| Next.js (App Router) | 16.5 | Framework: enrutamiento, Server/Client Components, Route Handlers (API simulada), Cache Components, cabeceras de seguridad |
| React | 19.3 | Componentes, hooks, eventos, Context |
| TypeScript | 5 | Tipado estático del contrato de datos y de los props de cada componente |
| ESLint (`eslint-config-next`) | 10 | Calidad de código y reglas de hooks de React |
| CSS global con variables | — | Diseño adaptable y paleta con contraste verificado, sin dependencias extra |
| Git + GitHub | — | Control de versiones con ramas por funcionalidad |
| Vercel (opcional) | — | Despliegue en entorno de prueba |

No se agregaron dependencias de runtime aparte de Next.js y React.

## 3. Estructura del proyecto

```
gestor-documental/
├── .env.example                     # Variables de configuración documentadas
├── next.config.ts                   # Cache Components + cabeceras de seguridad (CSP, etc.)
└── src/
    ├── app/                         # Rutas (App Router)
    │   ├── layout.tsx               # Shell: enlace "saltar al contenido", Header, ToastProvider, <main>
    │   ├── page.tsx                 # "/"  → Listado de documentos
    │   ├── documentos/
    │   │   ├── nuevo/page.tsx       # "/documentos/nuevo" → Registrar
    │   │   └── [id]/
    │   │       ├── page.tsx         # "/documentos/:id" → Detalle
    │   │       └── editar/page.tsx  # "/documentos/:id/editar" → Editar
    │   ├── api/                     # API SIMULADA (mismo contrato que el Backend)
    │   │   ├── documentos/route.ts          # GET (listar/filtrar), POST
    │   │   ├── documentos/[id]/route.ts     # GET, PUT, DELETE
    │   │   └── tipos-documento/route.ts     # GET
    │   ├── error.tsx / not-found.tsx        # Páginas de error amigables
    │   └── globals.css
    ├── components/
    │   ├── layout/        Header, NavLinks
    │   ├── ui/            Componentes genéricos reutilizables (FormField, StatusMessage, ConfirmDialog, ToastProvider, TipoBadge)
    │   ├── documentos/    Componentes de dominio (DocumentList, DocumentFilters, DocumentDetail, DocumentForm, DeleteDocumentDialog)
    │   └── vistas/        Componentes de pantalla que orquestan datos + componentes
    ├── hooks/             useDocumentos, useDocumento, useTiposDocumento, useDebouncedValue
    ├── lib/
    │   ├── api/client.ts      # Envoltorio único de fetch (timeout, errores amigables, cancelación)
    │   ├── api/documentos.ts  # Servicios: una función por endpoint
    │   ├── types.ts           # Contrato de datos (Documento, TipoDocumento, ...)
    │   ├── validation.ts      # Reglas de validación compartidas cliente/servidor
    │   ├── format.ts, ruta.ts # Utilidades de formato y validación de la URL
    └── server/            # Sólo servidor: almacén en memoria de la API simulada y utilidades HTTP
```

**Capas:** `app/` (rutas) → `components/vistas` (orquestación) → `components/documentos` + `components/ui` (presentación) → `hooks` (estado y datos) → `lib/api` (HTTP). Los componentes nunca llaman a `fetch` directamente.

## 4. Componentes

Diagrama de relación:

```
RootLayout
├── Header ── NavLinks (Client, dentro de <Suspense>)
├── ToastProvider (contexto de notificaciones)
└── <main>
    ├── DocumentosView  (/)
    │   ├── DocumentFilters
    │   ├── StatusMessage (cargando / vacío / error)
    │   ├── DocumentList ── DocumentRow ── TipoBadge
    │   └── DeleteDocumentDialog ── ConfirmDialog (carga diferida)
    ├── DetalleDocumentoView  (/documentos/:id)
    │   ├── DocumentDetail ── TipoBadge
    │   └── DeleteDocumentDialog ── ConfirmDialog
    ├── NuevoDocumentoView  (/documentos/nuevo)
    │   └── DocumentForm ── FormField (x6)
    └── EditarDocumentoView  (/documentos/:id/editar)
        └── DocumentForm ── FormField (x6)
```

| Componente | Categoría (pauta) | Responsabilidad | Recibe (props) | Relación |
|---|---|---|---|---|
| `Header` / `NavLinks` | Navegación | Identidad institucional y menú principal; marca la sección actual con `aria-current="page"` | `NavLinks`: `pathname?` (opcional, para el fallback estático) | Usado por `RootLayout`. `NavLinks` lee la URL con `usePathname` |
| `DocumentList` (+ `DocumentRow`) | Listado | Tabla con título, tipo, fecha, referencia/descripción y acciones (Ver, Editar, Eliminar). En móvil se transforma en tarjetas | `documentos`, `tiposPorId`, `onEliminar(doc)`, `actualizando?` | Hijo de `DocumentosView`; usa `TipoBadge`; dispara `onEliminar` que abre `DeleteDocumentDialog` |
| `DocumentDetail` | Visualización | Ficha de lectura de un documento y sus acciones | `documento`, `tipo?`, `onEliminar()` | Hijo de `DetalleDocumentoView` |
| `DocumentForm` | Formulario creación/edición | Captura y valida datos (mismas reglas que la API), resumen de errores, validación de archivo, aviso de cambios sin guardar | `inicial?` (modo editar), `tipos`, `textoEnviar`, `onEnviar(datos)`, `onCancelar()` | Usado por `NuevoDocumentoView` y `EditarDocumentoView`; compone `FormField` |
| `FormField` | Formulario (genérico) | Asocia etiqueta, ayuda y error al control (`id`, `aria-describedby`, `aria-invalid`) | `id?`, `etiqueta`, `requerido?`, `ayuda?`, `error?`, `children` (control) | Usado por `DocumentForm`; reutilizable en cualquier formulario |
| `DocumentFilters` | Búsqueda / filtros | Búsqueda por texto, filtro por tipo y "Limpiar filtros". Es controlado (sin estado propio) | `texto`, `tipo`, `tipos`, `onTextoChange`, `onTipoChange`, `onLimpiar` | Hijo de `DocumentosView`, que decide cuándo consultar la API (debounce) |
| `StatusMessage` | Mensajes de estado | Estados de carga, sin resultados y error, con acción opcional (Reintentar, Limpiar filtros…) | `variante` (`cargando`/`vacio`/`error`), `titulo`, `children?`, `accion?` | Usado por todas las vistas, `error.tsx` y `not-found.tsx` |
| `ToastProvider` / `useToast` | Mensajes de estado | Notificaciones de éxito/error de las acciones, anunciadas por lector de pantalla (`aria-live`) | `children` · `notificar(mensaje, tipo)` | Envuelve la app en `RootLayout`; lo usan vistas y `DeleteDocumentDialog` |
| `ConfirmDialog` | Confirmación de eliminación (genérico) | Modal accesible sobre `<dialog>` nativo: foco atrapado, Escape, foco inicial en "Cancelar" | `abierto`, `titulo`, `mensaje`, `textoConfirmar?`, `textoCancelar?`, `procesando?`, `peligro?`, `onConfirmar`, `onCancelar` | Cargado en diferido por `DeleteDocumentDialog`; reutilizable para cualquier confirmación |
| `DeleteDocumentDialog` | Confirmación de eliminación (dominio) | Muestra qué documento se borrará, llama a `DELETE`, notifica y devuelve el foco | `documento \| null`, `onCerrar`, `onEliminado(id)` | Usado por `DocumentosView` y `DetalleDocumentoView` |
| `TipoBadge` | Presentación | Etiqueta de color + texto del tipo de documento | `tipo?` | Usado por `DocumentRow` y `DocumentDetail` |
| `DocumentosView`, `DetalleDocumentoView`, `NuevoDocumentoView`, `EditarDocumentoView` | Pantallas | Orquestan hooks de datos, navegación y componentes de presentación | `id` (detalle/editar, ya validado) | Renderizadas por los `page.tsx` de `app/` |

Hooks propios:

| Hook | Responsabilidad |
|---|---|
| `useDocumentos({ q, tipo })` | Listado filtrado; cancela peticiones obsoletas; `recargar()` y `quitarLocal(id)` |
| `useDocumento(id)` | Un documento por id; maneja id inválido sin llamar a la API |
| `useTiposDocumento()` | Catálogo de tipos con caché compartida de sesión y mapa `id → tipo` |
| `useDebouncedValue(valor, ms)` | Retrasa un valor hasta que deja de cambiar |

## 5. Instalación y ejecución

Requisitos: **Node.js 20.9 o superior** (probado con Node 24) y npm.

```bash
git clone <URL-del-repositorio>
cd gestor-documental
npm install
cp .env.example .env.local        # opcional: por defecto usa la API simulada
npm run dev                       # http://localhost:3000
```

| Script | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo con recarga en caliente |
| `npm run build` | Compilación de producción (verifica tipos y prerenderizado) |
| `npm start` | Ejecuta la compilación de producción |
| `npm run lint` | Revisión estática con ESLint |

Para observar los estados de carga en la demo: `MOCK_API_LATENCY_MS=600 npm run dev`.

## 6. Variables de configuración

| Variable | Obligatoria | Valor por defecto | Descripción |
|---|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | No | `/api` | URL base de la API. `/api` usa la API simulada incluida. Para el Backend real, p. ej. `https://api-gestor.midominio.cl/api`. Su origen se agrega automáticamente a la CSP (`connect-src`). |
| `MOCK_API_LATENCY_MS` | No | `0` | Sólo API simulada: retardo artificial (ms, máx. 5000) para demostrar estados de carga. |

Las variables `NEXT_PUBLIC_*` quedan visibles en el navegador: **nunca** se deben usar para secretos. `.env*` está en `.gitignore` (excepto `.env.example`).

## 7. Endpoints consumidos

Todas las llamadas pasan por `src/lib/api/documentos.ts` → `src/lib/api/client.ts`. Formato JSON (`Content-Type: application/json`).

**Modelo `Documento`:**

```json
{
  "id": 3,
  "titulo": "Citación a apoderados de 6.° básico",
  "tipoDocumentoId": 3,
  "fecha": "2026-05-06",
  "referencia": "CIT-6B-05",
  "descripcion": "Reunión de apoderados para revisar el plan de convivencia escolar del curso.",
  "archivo": { "nombre": "citacion.pdf", "tipoMime": "application/pdf", "tamanoBytes": 182340 },
  "creadoEn": "2026-05-06T14:00:00.000Z",
  "actualizadoEn": "2026-05-06T14:00:00.000Z"
}
```

| Método | URL | Propósito | Parámetros / cuerpo | Información enviada | Información recibida |
|---|---|---|---|---|---|
| `GET` | `/api/documentos` | Listar, buscar y filtrar documentos | Query opcional: `q` (texto, máx. 100), `tipo` (id de tipo) | — | `200` `Documento[]` ordenado por fecha desc. · `400` si `tipo` no existe |
| `GET` | `/api/documentos/{id}` | Ver el detalle de un documento | Ruta: `id` (entero positivo) | — | `200` `Documento` · `400` id inválido · `404` no existe |
| `POST` | `/api/documentos` | Registrar un documento | Cuerpo: `DocumentoInput` | `{ titulo, tipoDocumentoId, fecha, referencia, descripcion, archivo \| null }` | `201` `Documento` creado (+ cabecera `Location`) · `400` `{ error, campos }` |
| `PUT` | `/api/documentos/{id}` | Modificar un documento | Ruta: `id` · Cuerpo: `DocumentoInput` completo | Igual que POST | `200` `Documento` actualizado · `400` `{ error, campos }` · `404` |
| `DELETE` | `/api/documentos/{id}` | Eliminar un documento | Ruta: `id` | — | `204` sin contenido · `404` |
| `GET` | `/api/tipos-documento` | Catálogo de tipos para filtros, formulario y etiquetas | — | — | `200` `TipoDocumento[]` = `{ id, codigo, nombre }` |

**Formato de error:** `{ "error": "mensaje para el usuario", "campos": { "titulo": "…" } }` (`campos` sólo en validaciones `400`).

**Manejo de respuestas en el Frontend:**

| Situación | Cómo se maneja |
|---|---|
| Cargando | `StatusMessage` con spinner; al refiltrar se mantiene la tabla atenuada (`aria-busy`) en vez de vaciarla |
| Sin resultados | Mensaje distinto si hay filtros ("no coinciden" + botón *Limpiar filtros*) o si no hay documentos ("Registrar el primer documento") |
| Error de red / timeout (10 s) | Mensaje amigable + botón *Reintentar* |
| `400` con `campos` | Errores mostrados junto a cada campo y en el resumen del formulario |
| `404` | "El documento solicitado no existe o fue eliminado" |
| `5xx` | Mensaje genérico, sin detalles técnicos |
| Éxito (crear, editar, eliminar) | Notificación (toast) + navegación al detalle o actualización del listado |

**Evidencia de consumo** (pruebas ejecutadas contra la API con `curl`, 13-12-2026):

```text
GET  /api/tipos-documento                  → 200 [{"id":1,"codigo":"MEMO","nombre":"Memo"}, …]
POST /api/documentos  (datos inválidos)    → 400 {"error":"Revise los campos marcados.","campos":{"titulo":…,"tipoDocumentoId":…,"fecha":…,"descripcion":…,"archivo":"Formato no permitido…"}}
POST /api/documentos  (JSON mal formado)   → 400 {"error":"El cuerpo de la solicitud no es un JSON válido."}
GET  /api/documentos/999                   → 404 {"error":"El documento no existe."}
GET  /api/documentos/abc                   → 400 {"error":"Identificador inválido."}
PUT  /api/documentos/1  (datos válidos)    → 200 {…"referencia":"ORD. N° 099"…}
GET  /api/documentos?tipo=2                → 200 (sólo oficios)
GET  /api/documentos?tipo=42               → 400 {"error":"El tipo de documento indicado no existe."}
DELETE /api/documentos/7                   → 204 ;  segunda vez → 404
```

Y desde la interfaz (pestaña *Red* del navegador): al escribir "reunion" en el buscador se emitió **una sola** petición `GET /api/documentos?q=reunion` que devolvió 2 documentos (búsqueda sin tildes).

## 8. Integración de componentes

Se verificó el funcionamiento conjunto en el navegador (desarrollo y `npm run build` sin errores):

| Flujo | Resultado |
|---|---|
| Listado inicial → 6 documentos de ejemplo con tipo, fecha y referencia | ✔ |
| Búsqueda "reunion" → 2 resultados; contador "2 documentos encontrados" anunciado | ✔ |
| Registrar con formulario vacío → resumen de 3 errores con foco en el resumen y enlaces a cada campo | ✔ |
| Registrar válido → toast de éxito, navegación al detalle, formulario queda limpio al volver | ✔ |
| Editar título → toast "Cambios guardados", detalle actualizado | ✔ |
| Eliminar → diálogo con el título del documento, foco inicial en "No, conservar", Escape cancela y devuelve el foco al botón; confirmar elimina, actualiza el contador y mueve el foco al título | ✔ |
| `/documentos/abc` y `/documentos/999/editar` → mensajes de error claros | ✔ |
| Vista móvil 375 px → tabla convertida en tarjetas, sin desplazamiento horizontal | ✔ |
| Título con `<script>alert(1)</script>` → se muestra como texto, no se ejecuta | ✔ |

### Evidencia gráfica

Capturas tomadas de la aplicación en ejecución (`npm run dev`, 13-12-2026), guardadas en [`docs/capturas/`](docs/capturas/).

| # | Pantalla | Qué demuestra |
|---|---|---|
| 1 | [Listado](docs/capturas/01-listado.jpg) | `GET /api/documentos`: título, tipo, fecha, referencia/descripción y acciones |
| 2 | [Búsqueda](docs/capturas/02-busqueda.jpg) | `GET /api/documentos?q=reunion`: búsqueda sin tildes y contador de resultados |
| 3 | [Filtro por tipo](docs/capturas/03-filtro-por-tipo.jpg) | `GET /api/documentos?tipo=4` y catálogo de `GET /api/tipos-documento` |
| 4 | [Detalle](docs/capturas/04-detalle.jpg) | `GET /api/documentos/{id}` con archivo adjunto |
| 5 | [Confirmar eliminación](docs/capturas/05-confirmar-eliminacion.jpg) | Diálogo previo a `DELETE`, con título y referencia del documento |
| 6 | [Formulario con errores](docs/capturas/06-formulario-errores.jpg) | Validación: resumen enlazado y mensaje en cada campo |
| 7 | [Editar](docs/capturas/07-editar.jpg) | Formulario precargado con `GET /api/documentos/{id}` |
| 8 | [Guardado exitoso](docs/capturas/08-guardado-exitoso.jpg) | `PUT /api/documentos/{id}` y notificación de éxito |
| 9 | [Respuesta de la API](docs/capturas/09-respuesta-api.jpg) | JSON devuelto por `GET /api/documentos?tipo=3`, incluido el documento recién registrado con `POST` |
| 10 | [Documento inexistente](docs/capturas/10-error-no-encontrado.jpg) | Manejo de `404` con mensaje claro |
| 11 | [Vista móvil](docs/capturas/11-vista-movil.jpg) | Diseño adaptable: la tabla se convierte en tarjetas (375 px) |

![Listado de documentos](docs/capturas/01-listado.jpg)

![Formulario con errores de validación](docs/capturas/06-formulario-errores.jpg)

![Confirmación de eliminación](docs/capturas/05-confirmar-eliminacion.jpg)

## 9. Ejecución en modo producción y despliegue

La entrega no exige publicar la aplicación en internet. Como evidencia reproducible del proceso de despliegue se entrega la compilación de producción local, que cualquier persona puede repetir con el repositorio:

```bash
npm ci
npm run build      # genera .next/ y valida tipos + prerenderizado
npm start          # http://localhost:3000
```

Salida obtenida de `npm run build`:

```text
✓ Compiled successfully
Route (app)
┌ ○ /                         (estático)
├ ƒ /api/documentos           (dinámico)
├ ƒ /api/documentos/[id]      (dinámico)
├ ○ /api/tipos-documento      (estático: catálogo prerenderizado)
├ ◐ /documentos/[id]          (prerender parcial)
├ ◐ /documentos/[id]/editar   (prerender parcial)
└ ○ /documentos/nuevo         (estático)
```

> **Nota sobre la API simulada en producción:** guarda los datos en memoria; en un entorno *serverless* cada instancia tiene su propia copia y los cambios se pierden al reiniciar. Es adecuada para pruebas y demo; la persistencia real la entrega el Backend.

**Integración con el Backend real:** el Backend debe exponer el contrato de la sección 7 y permitir CORS desde el dominio del Frontend (`Access-Control-Allow-Origin`). Luego sólo se cambia `NEXT_PUBLIC_API_BASE_URL` y se vuelve a compilar.

**Despliegue opcional en un entorno de prueba (Vercel, gratuito):** importar el repositorio de GitHub en [vercel.com](https://vercel.com) (*Add New Project*; detecta Next.js automáticamente), definir `NEXT_PUBLIC_API_BASE_URL` si se usa el Backend real y presionar *Deploy*. No requiere cambios en el código.

## 10. Accesibilidad y usabilidad

### Criterios WCAG 2.1 aplicados

| Criterio | Aplicación | Ubicación |
|---|---|---|
| 1.1.1 / 1.4.1 Uso del color | Los tipos se muestran con color **y** texto; los íconos decorativos llevan `aria-hidden` | `TipoBadge.tsx`, `DocumentList.tsx` |
| 1.3.1 Información y relaciones | Tabla con `<caption>` y `<th scope="col">`; `<dl>` en el detalle; `<label>` asociado a cada control | `DocumentList.tsx`, `DocumentDetail.tsx`, `FormField.tsx` |
| 1.4.3 / 1.4.11 Contraste | Texto ≥ 6.5:1, controles ≥ 4.5:1, foco ≥ 6.5:1 (ver tabla de la prueba) | `globals.css` |
| 1.4.10 Reflow / diseño adaptable | Tabla → tarjetas bajo 760 px; formularios en grilla flexible | `globals.css` |
| 2.1.1 Teclado | Todo es operable con teclado; diálogo nativo con Escape y foco atrapado | `ConfirmDialog.tsx` |
| 2.4.1 Evitar bloques | Enlace "Saltar al contenido principal" | `layout.tsx` |
| 2.4.2 Título de página | Título distinto por pantalla (`metadata`) | `page.tsx` de cada ruta |
| 2.4.3 Orden del foco | Foco al resumen de errores; devolución del foco al cancelar; foco al título tras eliminar | `DocumentForm.tsx`, `DeleteDocumentDialog.tsx`, `DocumentosView.tsx` |
| 2.4.4 Propósito de enlaces | Botones de fila con nombre accesible completo ("Eliminar *Oficio…*") | `DocumentList.tsx` |
| 2.4.7 Foco visible | Anillo de foco de dos tonos en todos los elementos | `globals.css` |
| 2.5.5 Tamaño del objetivo | Botones y enlaces de menú de 44 px de alto | `globals.css` |
| 3.1.1 Idioma | `<html lang="es-CL">` | `layout.tsx` |
| 3.3.1 / 3.3.3 Identificación y sugerencia de errores | Mensaje por campo con la corrección esperada + resumen enlazado | `validation.ts`, `DocumentForm.tsx` |
| 3.3.2 Etiquetas o instrucciones | Etiquetas visibles, "(obligatorio)/(opcional)", textos de ayuda y contador de caracteres | `DocumentForm.tsx` |
| 3.3.4 Prevención de errores | Confirmación antes de eliminar; aviso al salir con cambios sin guardar | `DeleteDocumentDialog.tsx`, `DocumentForm.tsx` |
| 4.1.2 Nombre, función, valor | `aria-invalid`, `aria-describedby`, `aria-current`, `aria-busy` | Varios |
| 4.1.3 Mensajes de estado | Toasts y contador en regiones `aria-live`; errores con `role="alert"` | `ToastProvider.tsx`, `DocumentosView.tsx` |
| 2.3.3 Animaciones | Se respetan `prefers-reduced-motion` | `globals.css` |

### Prueba básica de accesibilidad realizada

| # | Criterio evaluado | Método | Problema identificado | Mejora implementada | Resultado |
|---|---|---|---|---|---|
| A1 | 1.4.11 Contraste de componentes (foco) | Cálculo de razón de contraste WCAG de toda la paleta (script Node) | El anillo de foco amarillo `#f2b300` sobre fondo blanco tenía **1.87:1** (mínimo 3:1): un usuario de teclado podía perder dónde estaba | Anillo de dos tonos: contorno azul `#0f2a4a` (**14.5:1**) + halo amarillo; en el encabezado azul se usa sólo el amarillo (**6.5:1**) | ✔ Cumple |
| A2 | 2.4.3 Orden del foco | Recorrido sólo con teclado (Tab / Enter / Escape) | Tras eliminar un documento el foco quedaba en `<body>` (la fila desaparecía) y al cancelar el diálogo no se sabía dónde quedaba | Al cancelar, el foco vuelve al botón "Eliminar" que lo abrió; al eliminar, pasa al título "Documentos" | ✔ Verificado (`document.activeElement`) |
| A3 | 3.3.1 Identificación de errores | Enviar el formulario vacío | El resumen de errores seguía visible aun después de corregir todos los campos, generando confusión | El resumen se oculta cuando ya no quedan campos con error | ✔ |

Contrastes medidos: texto principal 15.6:1 · texto secundario 7.6:1 · enlaces 7.0:1 · botón primario 12.2:1 · error 6.6:1 · bordes de controles 4.6:1 · etiquetas de tipo entre 7.8:1 y 10:1.

### Mejoras de usabilidad aplicadas

A partir de la revisión heurística realizada durante el desarrollo se incorporaron: contador de resultados, botón *Limpiar filtros* en el estado vacío, diálogo de eliminación que muestra el título y la referencia del documento, botones con texto ("Sí, eliminar" / "No, conservar") en vez de "Aceptar/Cancelar", y aviso de cambios sin guardar.

## 11. Buenas prácticas aplicadas al proyecto

| # | Buena práctica | Propósito | Forma de aplicación | Ejemplo / ubicación |
|---|---|---|---|---|
| 1 | **Estructura de carpetas por responsabilidad** | Encontrar rápido cada pieza y escalar sin desorden | Rutas en `app/`, UI genérica en `components/ui`, dominio en `components/documentos`, pantallas en `components/vistas`, datos en `hooks/` y `lib/api/`, código sólo servidor en `server/` | Ver [Estructura](#3-estructura-del-proyecto) |
| 2 | **Nomenclatura consistente** | Código legible para quien mantenga o continúe el proyecto | Componentes en `PascalCase`, hooks con prefijo `use`, archivos de ruta según convención de Next (`page.tsx`, `route.ts`); dominio en español, alineado al lenguaje de la escuela | `DocumentForm.tsx`, `useTiposDocumento.ts` |
| 3 | **Separación de responsabilidades (capa de servicios)** | Cambiar el Backend sin tocar componentes | Los componentes no usan `fetch`; llaman a funciones de `lib/api/documentos.ts`, que usan un único `request()` | `src/lib/api/` |
| 4 | **Reutilización de componentes** | Menos código duplicado y comportamiento uniforme | `DocumentForm` sirve para crear y editar; `StatusMessage` para carga/vacío/error en todas las pantallas; `ConfirmDialog` es genérico | `components/ui/`, `FormularioDocumentoView.tsx` |
| 5 | **Componentes controlados y estado mínimo** | Una sola fuente de verdad, menos errores de sincronización | `DocumentFilters` no tiene estado propio; el estado "cargando" se **deriva** de la clave de la petición en vez de guardarse | `DocumentFilters.tsx`, `useDocumentos.ts` |
| 6 | **Validación compartida cliente/servidor** | Reglas idénticas en formulario y API, sin duplicar | `validarDocumento()` se usa en `DocumentForm` y en los Route Handlers | `src/lib/validation.ts` |
| 7 | **Tratamiento centralizado de errores** | Mensajes claros y sin datos técnicos | `ApiError` con mensajes por código HTTP; `error.tsx` como límite de error global | `src/lib/api/client.ts`, `src/app/error.tsx` |
| 8 | **Tipado estático del contrato** | Detectar en compilación incompatibilidades con el Backend | Interfaces `Documento`, `DocumentoInput`, `TipoDocumento`, `ApiErrorBody`; rutas tipadas con `PageProps` / `RouteContext` | `src/lib/types.ts` |
| 9 | **Accesibilidad desde el diseño** | Que cualquier integrante del equipo directivo pueda usarla | Componente `FormField` que obliga a etiqueta + ARIA; HTML semántico | Sección [10](#10-accesibilidad-y-usabilidad) |
| 10 | **Configuración por variables de entorno** | Mismo código en desarrollo, prueba y producción | `NEXT_PUBLIC_API_BASE_URL`, `.env.example` documentado | `.env.example`, `client.ts` |
| 11 | **Calidad automatizada** | Evitar errores comunes de React | ESLint con reglas de hooks (`set-state-in-effect`, `exhaustive-deps`) y `next build` sin errores antes de cada merge | `eslint.config.mjs` |
| 12 | **Documentación en el código** | Explicar el *por qué* de cada decisión | Comentarios JSDoc en componentes, hooks y servicios | Todos los archivos de `src/` |

## 12. Seguridad

| Medida | Riesgo que reduce | Ubicación |
|---|---|---|
| Validación de todos los campos en el cliente **y** en la API (largo, formato de fecha, tipo existente, caracteres permitidos en la referencia) | Datos corruptos o maliciosos que saltan el formulario con una petición manipulada | `lib/validation.ts`, `app/api/**/route.ts` |
| Limpieza de caracteres de control y `trim` de textos | Inyección de caracteres invisibles, registros "fantasma" | `limpiarTexto()` en `validation.ts` |
| Validación de archivos: extensión en lista blanca, MIME coherente con la extensión, tamaño máx. 5 MB, archivo no vacío | Subida de ejecutables renombrados o archivos que saturen el almacenamiento | `validarArchivo()` |
| Sin `dangerouslySetInnerHTML`; React escapa todo el texto recibido | XSS almacenado (probado con `<script>alert(1)</script>` en el título: se muestra como texto) | `DocumentDetail.tsx`, `DocumentList.tsx` |
| Validación del `id` de la URL antes de usarlo y `encodeURIComponent` al construir rutas | Manipulación de URL / *path traversal* hacia otros endpoints | `lib/ruta.ts`, `lib/api/documentos.ts`, `server/http.ts` |
| Límite de tamaño del cuerpo JSON (16 KB) y de `q` (100 caracteres) en la API | Abuso de recursos / denegación de servicio simple | `server/http.ts`, `api/documentos/route.ts` |
| Mensajes de error genéricos; los detalles técnicos sólo se registran en consola en desarrollo | Filtración de información interna (rutas, trazas, versiones) | `lib/api/client.ts`, `app/error.tsx` |
| Cabeceras HTTP: `Content-Security-Policy` (`object-src 'none'`, `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`, `connect-src` limitado), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`; `poweredByHeader: false` | Clickjacking, carga de scripts/recursos de terceros, *MIME sniffing*, fuga de URL, *fingerprinting* | `next.config.ts` |
| Sin credenciales en el código; configuración por variables de entorno y `.env*` ignorado por Git | Exposición de secretos en el repositorio | `.env.example`, `.gitignore` |
| Timeout de 10 s y cancelación de peticiones | Interfaz colgada por un servidor lento | `lib/api/client.ts` |
| `robots: noindex` | Indexación pública de una herramienta interna | `layout.tsx` |

**Pendiente para producción (depende del Backend):** autenticación del equipo directivo (sesión con cookie `HttpOnly`/`Secure`/`SameSite`), autorización por rol y escaneo antivirus de archivos en el servidor. Ver [Retrospectiva](#16-retrospectiva-y-mejora-continua).

## 13. Optimizaciones

| # | Situación inicial | Optimización aplicada | Beneficio obtenido / esperado | Ubicación |
|---|---|---|---|---|
| O1 | Cada tecla en el buscador habría generado una petición (escribir "reunion" = 7 peticiones) y respuestas lentas podían llegar desordenadas | **Debounce de 300 ms** + **cancelación con `AbortController`** de la petición anterior | Medido en la pestaña Red: **1 petición** en lugar de 7; nunca se muestra un resultado obsoleto | `useDebouncedValue.ts`, `useDocumentos.ts` |
| O2 | Filtros, formulario, listado y detalle necesitan el catálogo de tipos: 4 componentes → 4 peticiones idénticas | **Caché de módulo compartida** con deduplicación de la promesa en curso; además el endpoint es estático y Next lo **prerenderiza** en el build | 1 petición por sesión; respuesta servida desde archivo estático | `useTiposDocumento.ts`, `api/tipos-documento/route.ts` |
| O3 | Al eliminar, lo simple sería volver a pedir todo el listado | **Actualización local** de la lista (`quitarLocal`) tras el `204` | 1 petición menos por eliminación y respuesta inmediata en la UI | `useDocumentos.ts` |
| O4 | Al escribir en el buscador se re-renderizaba cada fila de la tabla | `React.memo` en `DocumentRow`, `DocumentFilters` y `TipoBadge`; callbacks estables con `useCallback`; mapa `id → tipo` con `useMemo` (búsqueda O(1) por fila) | Sólo se re-renderizan las filas que cambian | `DocumentList.tsx`, `DocumentosView.tsx` |
| O5 | El código del diálogo de confirmación se descargaba aunque nadie eliminara nada | **Carga diferida** con `next/dynamic` | Menos JavaScript en la carga inicial; el diálogo se descarga sólo al primer "Eliminar" | `DeleteDocumentDialog.tsx` |
| O6 | Una SPA puramente cliente muestra una página en blanco hasta descargar el JS | **Cache Components / Partial Prerendering**: el encabezado, filtros y estructura se prerenderizan como HTML estático; sólo lo dinámico se resuelve después | Primera pintura más rápida en el notebook de portería y conexiones lentas | `next.config.ts`, rutas `○`/`◐` del build |
| O7 | Fuentes web externas (Google Fonts) del proyecto base | Se usan **fuentes del sistema** y no se agregaron librerías de UI | Ninguna petición a terceros; menos peso total | `globals.css`, `layout.tsx` |
| O8 | Al refiltrar, la tabla se vaciaba y volvía a aparecer ("parpadeo") | Se **conservan los datos previos** atenuados (`aria-busy`) mientras llega la respuesta | Interfaz estable y menos re-maquetación | `useDocumentos.ts`, `.tabla-contenedor--actualizando` |

## 14. Dificultades y soluciones (problemas técnicos resueltos)

### Problema 1 — El build de producción fallaba: `usePathname()` fuera de `<Suspense>`

- **Problema:** `npm run build` terminaba con *"Route /documentos/[id]: Next.js encountered URL data `usePathname()` in a Client Component outside of `<Suspense>`"*. La aplicación funcionaba en desarrollo, pero no podía desplegarse.
- **Causa detectada:** con **Cache Components** (activado por defecto en Next 16) cada ruta se prerenderiza como un "shell" estático. El `Header` era un Client Component que leía la URL (`usePathname`) para marcar el menú activo; en una ruta dinámica (`[id]`) la URL sólo se conoce en tiempo de ejecución, así que bloqueaba el prerenderizado de todo el layout.
- **Alternativas consideradas:**
  1. Desactivar `cacheComponents` → se pierde el prerenderizado parcial (O6).
  2. Exportar `instant = false` en la ruta → la ruta completa se vuelve bloqueante.
  3. Generar todos los `id` con `generateStaticParams` → imposible, los documentos se crean en tiempo de ejecución.
  4. **Aislar la parte dinámica**: `Header` como Server Component y sólo los enlaces (`NavLinks`) como Client Component dentro de `<Suspense>`, con un fallback que muestra los mismos enlaces sin marcar.
- **Solución implementada:** alternativa 4 (`Header.tsx` + `NavLinks.tsx`). Igualmente, en las páginas `[id]` el acceso a `params` se envolvió en `<Suspense>`.
- **Resultado:** build exitoso; el encabezado forma parte del HTML estático y el enlace activo se marca al hidratar, sin cambio visible para el usuario.
- **Aprendizaje:** en Next 16 hay que pensar qué parte de un componente depende de datos de la petición y "empujarla" hacia las hojas del árbol, dentro de `<Suspense>`. La solución mantiene la funcionalidad (menú con `aria-current`) y mejora la mantenibilidad: el encabezado queda simple y en servidor.

### Problema 2 — Datos "fantasma" en el formulario al volver a *Registrar documento*

- **Problema:** después de registrar un documento y navegar al detalle, al volver a *Registrar documento* el formulario aparecía con los datos anteriores; también un diálogo de eliminación podía reaparecer abierto al volver atrás.
- **Causa detectada:** con Cache Components, Next 16 **no desmonta** las páginas al navegar: las oculta con `<Activity>` y conserva su estado (hasta 3 rutas).
- **Alternativas consideradas:** (a) usar `useRouter().bfcacheId` como `key` para reiniciar todo el subárbol; (b) desactivar Cache Components; (c) reiniciar explícitamente sólo el estado que debe limpiarse.
- **Solución implementada:** (c). `DocumentForm` vuelve a sus valores iniciales tras un registro exitoso; `ConfirmDialog` se cierra en la limpieza de `useLayoutEffect` cuando la página se oculta; `EditarDocumentoView` usa `key={id-actualizadoEn}` para reiniciar el formulario si cambia el documento.
- **Resultado:** verificado en el navegador: tras registrar, el formulario aparece vacío; los filtros del listado sí se conservan al volver (comportamiento deseado).
- **Aprendizaje:** conservar el estado es útil (filtros) o dañino (formularios enviados) según el caso; hay que decidirlo componente a componente.

### Problema 3 — `setState` síncrono dentro de `useEffect`

- **Problema:** ESLint (`react-hooks/set-state-in-effect`) marcaba error en el hook de datos: poner `cargando` al inicio del efecto provoca un render extra en cascada.
- **Solución:** el estado "cargando" se **deriva**: cada resultado guarda la "clave" de la petición que lo produjo; si la clave actual no coincide, se está cargando. El efecto sólo llama a `setState` en callbacks asíncronos.
- **Resultado:** menos renders y una regla que también impide mostrar resultados de una búsqueda anterior.

## 15. Control de versiones y trabajo colaborativo

- Repositorio Git con rama principal `main` y **ramas por funcionalidad** integradas con *merge* `--no-ff` (queda registro de cada integración en el historial):

| Rama | Contenido |
|---|---|
| `feature/contrato-api` | Tipos, validación compartida, cliente HTTP y API simulada |
| `feature/componentes-ui` | Componentes genéricos, layout, estilos accesibles |
| `feature/crud-documentos` | Listado, filtros, detalle, formulario, eliminación, vistas y rutas (incluye las soluciones de los problemas técnicos 1–3) |
| `fix/accesibilidad-foco` | Mejora de contraste del indicador de foco (prueba A1) |
| `docs/readme` | Documentación |
| `fix/alineacion-acciones` | Alineación de los botones de la columna Acciones en pantallas anchas y medianas |

- **Convención de commits** (Conventional Commits en español): `feat:`, `fix:`, `docs:`, `refactor:`, `style:`, `chore:`.
- Ver historial: `git log --oneline --graph --all`.
- **Flujo de trabajo (individual):** cada funcionalidad se desarrolla en su propia rama desde `main`; antes de integrarla se ejecuta `npm run lint && npm run build` y se integra con `git merge --no-ff`, de modo que el historial muestra qué se hizo en cada rama. Si el proyecto crece a un equipo, el mismo flujo se extiende con *pull requests* en GitHub y revisión cruzada.

| Integrante | Responsabilidades |
|---|---|
| Bryan Walter | Todas: análisis del caso, diseño de componentes, contrato de API y API simulada, interfaz y estilos, accesibilidad, seguridad, optimizaciones, pruebas, documentación y despliegue |

## 16. Retrospectiva y mejora continua

| # | Situación o problema | Mejora propuesta | Prioridad | Responsable propuesto | Acción a realizar |
|---|---|---|---|---|---|
| M1 | Cualquiera con la URL puede ver y modificar documentos institucionales | Autenticación del equipo directivo y roles (directora: todo; otros: lectura/registro) | **Alta** | Bryan Walter + equipo Backend | Definir endpoint `POST /api/auth/login` con cookie `HttpOnly`; proteger rutas con `proxy.ts` de Next; ocultar acciones según rol |
| M2 | El archivo adjunto sólo envía sus metadatos; el binario aún no se almacena | Subida real del archivo (`multipart/form-data`) a almacenamiento del Backend y descarga desde el detalle | **Alta** | Bryan Walter + equipo Backend | Acordar `POST /api/documentos/{id}/archivo` y `GET …/archivo`; barra de progreso; antivirus en servidor |
| M3 | Con cientos de documentos por año el listado crecerá sin límite | Paginación en servidor (`?pagina=&porPagina=`) y orden por columnas | Media | Bryan Walter | Extender el contrato `GET /api/documentos`; componente `Paginacion` accesible |
| M4 | Búsqueda sólo por texto y tipo | Filtro por rango de fechas y por año escolar | Media | Bryan Walter | Agregar `desde`/`hasta` al contrato y dos `<input type="date">` en `DocumentFilters` |
| M5 | Las pruebas son manuales | Pruebas automatizadas (Vitest + Testing Library para `validation.ts` y `DocumentForm`; axe para accesibilidad) | Media | Bryan Walter | Configurar Vitest y un *workflow* de GitHub Actions que ejecute lint, build y tests en cada PR |
| ✅ M6 | El foco quedaba perdido al eliminar y el foco amarillo no se veía sobre blanco | Gestión de foco y anillo de foco de dos tonos | Alta | Bryan Walter | **Implementada antes de la entrega** (ver A1–A3) |

**Mejora implementada dentro del alcance:** M6 (accesibilidad de foco). Se eligió porque (1) afectaba directamente a usuarios de teclado y lector de pantalla, (2) era un incumplimiento WCAG medible (1.87:1 < 3:1) y (3) podía resolverse en el Frontend sin depender del Backend. M1 y M2 son más prioritarias para producción, pero requieren definiciones conjuntas con el equipo Backend.

**Cómo se tomó la decisión y participación:** el proyecto se desarrolló de forma individual (Bryan Walter), por lo que la retrospectiva también fue individual. Las oportunidades de mejora salieron de las pruebas del propio proyecto (pruebas en el navegador, prueba de accesibilidad A1–A3 y pruebas de la API) y de lo que el caso del cliente deja pendiente. Para priorizarlas se usaron tres criterios: impacto en el equipo directivo, si era un incumplimiento medible (por ejemplo WCAG) y si se podía resolver sólo en el Frontend dentro del plazo. Las mejoras que dependen del Backend (M1, M2) quedan planificadas para coordinarlas con ese proyecto.

## 17. Guion de la demostración

1. **Contexto (1 min):** el problema de la escuela y por qué una solución liviana y gratuita.
2. **Funcionamiento (3 min):** listado → buscar "reunion" → filtrar por "Oficio" → ver detalle → registrar un documento con errores (mostrar resumen y foco) y luego válido con PDF → editar → eliminar con confirmación.
3. **Componentes principales (2 min):** diagrama de la sección 4; reutilización de `DocumentForm` y `StatusMessage`.
4. **Integración con Backend (2 min):** capa `lib/api`, contrato de la sección 7, variable `NEXT_PUBLIC_API_BASE_URL`, pestaña Red mostrando 1 petición con debounce.
5. **Decisiones técnicas (1 min):** Next 16 + Cache Components, validación compartida, cabeceras de seguridad.
6. **Accesibilidad (1 min):** navegación sólo con teclado y vista móvil.
7. **Aprendizajes y mejoras (1 min):** problemas 1–3 y plan de mejora continua.
