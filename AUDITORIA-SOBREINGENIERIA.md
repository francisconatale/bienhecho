# Auditoría de sobreingeniería — `presupuestito`

> **Alcance y método.** Auditoría **de solo lectura** sobre el working tree actual. No se modificó código, no se borraron archivos y no se instalaron dependencias permanentes. Se usó `npx` para las herramientas.
>
> **Snapshot:** 2026-12-11 ~21:58 (hora local). El repo está **en plena reorganización** (`src/features/**` recién creado, decenas de archivos borrados/movidos en `src/app/**`, cambios sin commitear). Los números son una foto del momento, no una línea base estable. Antes de borrar cualquier archivo, re-verificar que siga sin importadores.
>
> **Medición:**
> - `npx knip --reporter json` → archivos, exports y dependencias sin uso.
> - Grafo de imports propio (`/tmp/opencode/graph.py` → `graph.json`), resolviendo `@/` y tratando `index.*` como barrels transparentes. Los conteos de "importadores reales" excluyen la indirección de barrels.
> - `npx jscpd src --min-tokens 40 --reporters json` → clones de código.
> - `grep`/`rg` para verificar cada prop, export y cadena de imports.
> - `npx tsc --noEmit --incremental false` → **exit 0**, sin errores al momento de la foto.
>
> **Regla de veredicto:** un componente de un solo uso **no es** sobreingeniería por sí mismo. Lo es cuando no aísla estado/lógica, no reduce la complejidad del padre y no expresa un concepto de negocio. Los wrappers puramente presentacionales se marcan `INLINEAR`. La duplicación se propone extraer solo con **3+ ocurrencias**.

---

## A. Resumen ejecutivo

El proyecto no sufre de "demasiadas capas" en el camino crítico: los servicios Supabase, las server actions y los componentes de negocio hacen trabajo real. El problema está concentrado en **tres bolsillos**:

1. **Andamiaje muerto de la reorganización.** 21 archivos sin uso efectivo (16 de código + 5 barrels), 9 directorios vacíos y 16 dependencias declaradas que ya no sostienen nada. Es el hallazgo de mayor relación impacto/esfuerzo: borrar, no rediseñar.
2. **Flexibilidad declarada que nadie usa.** Props y variantes que existen pero nunca se pasan: `MasterDetail` tiene toda una rama de creación in-place muerta; `DataTable`, `Modal`, `ConfirmModal`, `MobileHeaderActions`, `PriorityTaskGroup`, `TaskForm`/`MaterialForm`/`CobroForm`, `StatCards` arrastran props sin consumidor. No es "API a futuro": es superficie que hay que mantener y testear.
3. **Duplicación estructural en 3+ lugares.** El mismo `handleKeyDown` en los 3 formularios de trabajo, el mismo pie cancelar/guardar, los bloques `autoTable` de trabajos y materiales en el PDF, y 3 mutaciones con las mismas invalidaciones en `use-materials`/`use-payments`.

Lo que **no** hay que tocar: `MasterDetail` (2 usos reales), `DataTable` (4), `Modal` (9), `ConfirmModal` (10 confirmaciones), `PageSkeletons` (23), y los componentes de negocio de clientes/trabajos/tareas/perfil. Están justificados y se detallan en la sección C.

### Métricas de la foto

| Métrica | Valor | Cómo se midió |
|---|---:|---|
| Archivos `.ts`/`.tsx` en `src` | 214 | `find src -name '*.ts' -o -name '*.tsx' \| wc -l` |
| Componentes `.tsx` en alcance (`src/components/**` + `src/features/**/components/**`) | 51 | grafo de imports |
| Componentes app-locales (`src/app/**/components/**`) | 40 | grafo de imports |
| Componentes del alcance con **0** importadores | 8 | grafo (`real_importers`) |
| Componentes del alcance con **1** importador | 29 | grafo |
| Componentes del alcance con **2** importadores | 6 | grafo |
| Componentes del alcance con **3+** importadores | 8 | grafo |
| Componentes app-locales con **0 / 1 / 2** importadores | 1 / 32 / 7 | grafo |
| Archivos de código muertos o efectivamente muertos | 16 | knip + grafo + grep |
| Barrels `src/features/*/index.ts` sin importadores | 5 | `grep` = 0 |
| Directorios vacíos | 9 | `find src -type d -empty` |
| Clones jscpd | 46 | `jscpd` |
| Líneas duplicadas | 460 (3,08 %) | `jscpd` |
| Tokens duplicados | 2.752 | `jscpd` |
| `if (error) throw new Error(error.message)` | 41 | `grep -rn "if (error) throw"` |
| Imports `src/features/**` → `src/app/**` (ciclo) | 12 | `grep -rn "@/app/" src/features` |
| Imports `src/app/**` → `src/features/**` | 43 | `grep -rn "@/features/" src/app` |
| Dependencias de producción sin uso real | 10 | knip (excluye `critters`, falso positivo) |
| Dependencias de desarrollo sin uso real | 6 | knip |
| `tsc --noEmit` | 0 errores | `npx tsc --noEmit --incremental false` |

**Veredicto:** el código **no necesita más abstracciones**. Necesita **menos**: borrar el andamiaje muerto, colapsar la flexibilidad sin consumidor, inlinear 3–5 wrappers presentacionales y extraer solo la duplicación que aparece 3+ veces. El resto se mantiene.

---

## B. Hallazgos

### B.1 Código muerto (BORRAR)

Evidencia base: `npx knip --reporter json` marca estos archivos como `UNUSED_FILE`; el grafo confirma `real_importers = 0` (o cadena muerta).

| # | Archivo | Señal | Evidencia | Veredicto | Certeza | Esfuerzo | Riesgo |
|---:|---|---|---|---|---|---|---|
| 1 | `src/app/components/social-proof.tsx` | 0 importadores | knip unused; `grep -rn "SocialProof" src` = 0 fuera del archivo | BORRAR | Alta | Bajo | Bajo |
| 2 | `src/components/ui/calendar.tsx` | 0 importadores; 122 líneas | grafo `real_importers = 0`; knip unused | BORRAR | Alta | Bajo | Bajo |
| 3 | `src/components/ui/date-picker.tsx` | 0 importadores; única atadura a `@natscale/react-calendar` | knip unused; `grep -rn "@natscale" src` solo este archivo | BORRAR | Alta | Bajo | Bajo |
| 4 | `src/components/ui/select-input.tsx` | 0 importadores; 80 líneas | grafo `real_importers = 0`; knip unused | BORRAR | Alta | Bajo | Bajo |
| 5 | `src/components/ui/select.tsx` | Cadena muerta: su único importador es `select-input.tsx` | grafo: 1 importer = `select-input.tsx`; knip unused | BORRAR | Alta | Bajo | Bajo |
| 6 | `src/components/ui/success-modal.tsx` | 0 importadores; reimplementa `Modal` | knip unused; `grep -rn "SuccessModal" src` = 0 | BORRAR | Alta | Bajo | Bajo |
| 7 | `src/features/clientes/components/client-jobs-card.tsx` | 0 importadores; único consumidor de `getStatusColor` y `jobsService_getByClientId` | knip unused; grafo = 0 | BORRAR | Alta | Bajo | Bajo |
| 8 | `src/features/tareas/components/client-alerts.tsx` | 0 importadores | knip unused; grafo = 0 | BORRAR | Alta | Bajo | Bajo |
| 9 | `src/features/tareas/components/financial-summary.tsx` + `hooks/use-financial-summary.ts` | 0 importadores; el hook solo lo usa el componente muerto | knip unused; grafo = 0 | BORRAR | Alta | Bajo | Bajo |
| 10 | `src/features/tareas/components/shopping-list.tsx` + `hooks/use-shopping-list.ts` | 0 importadores; el hook solo lo usa el componente muerto | knip unused; grafo = 0 | BORRAR | Alta | Bajo | Bajo |
| 11 | `src/actions/suggestions.actions.ts` + `src/services/suggestions.service.ts` | 0 importadores; la action es reenvío puro de 1 línea | knip unused; `grep -rn "suggestionsService" src` = 0 | BORRAR | Alta | Bajo | Bajo |
| 12 | `src/lib/photo-storage.ts` + dep `idb` | 0 importadores; `idb` solo se usa acá | knip unused; `grep -rn "from \"idb\"" src` solo photo-storage | BORRAR | Alta | Bajo | Bajo |
| 13 | `src/sw.ts` + deps `@serwist/*` | No está cableado: `next.config.mjs` no registra Serwist | `grep -rn "serwist" next.config.mjs` = 0; `sw.ts` no se importa | BORRAR (o cablear si se quería PWA) | Alta | Bajo | Medio |
| 14 | `src/features/*/index.ts` (5 barrels) | 0 importadores cada uno | `grep -rn "@/features/clientes\"" src` = 0 (ídem finanzas/perfil/tareas/trabajos); knip unused | BORRAR | Alta | Bajo | Bajo |
| 15 | Exports muertos: `useUpdateProfile`, `getPageLayout`, `getAuthUser` (export), `getStatusColor`, `PaginatedResponse`, `materialsService_getAll`, `tasksService_getAll`, `jobsService_getByClientId`, `transaccionesService_create`, `clientsService_create`, `clientsService_update` | Declarados/exportados, nunca consumidos (o solo por archivos muertos) | knip `exports/types`; verificado con `grep -rn` uno por uno | BORRAR / des-exportar | Alta | Bajo | Bajo |
| 15b | `materialSchema` / `cobroSchema` en `use-materials.ts:6` y `use-payments.ts:8` | Zod schemas que nunca validan nada; solo se usan para derivar `MaterialFormValues`/`CobroFormValues`. No son "código muerto" puro: el tipo sí se usa. | `grep -rn "materialSchema\|cobroSchema"` = solo definición y `z.infer`; los forms no usan resolver | COLAPSAR (usar el schema en el resolver **o** reemplazar `z.infer` por un type explícito; no borrar sin reemplazo) | Alta | Bajo | Bajo |
| 16 | `src/components/ui/skeletons/index.ts`: `ListSkeleton`, `DetailSkeleton`, `FormSkeleton`, `TareaInfoSkeleton`, `TareaHistorialSkeleton` | 5 exports sin uso | knip; `grep -rn` = 0 fuera del índice | BORRAR (o colapsar el índice, ver B.2) | Alta | Bajo | Bajo |

**Nota sobre `getStatusDotColor`:** no está muerto (se usa internamente en `client-detail-pane.tsx:282`), pero sobra el `export`. Des-exportar, no borrar.

**Nota sobre knip y los schemas de features:** knip también marca tipos dentro de `src/features/*/schemas.ts` porque los barrels están muertos, pero esos schemas **sí** se consumen vía `src/lib/schemas.ts` → `src/types/index.ts`. **No borrar** los schemas; borrar solo los barrels.

**Nota sobre `critters`:** knip lo marca como no usado, pero Next lo necesita para `experimental.optimizeCss: true` en `next.config.mjs`. **Mantener.**

---

### B.2 Sobre-abstracción y capas de reenvío

| # | Archivo | Señal | Evidencia | Veredicto | Certeza | Esfuerzo | Riesgo |
|---:|---|---|---|---|---|---|---|
| 1 | `src/components/ui/skeletons/index.ts` | 15 alias para 3 componentes (`ListSkeleton`, `DetailSkeleton`, `FormSkeleton`). Los alias sugieren layouts distintos pero renderizan el mismo markup. | Archivo: 15 pares `X as Y`; `page-skeletons.tsx` define solo 3 funciones. 2 alias (`TareaInfoSkeleton`, `TareaHistorialSkeleton`) tienen 0 usos. | COLAPSAR | Alta | Medio | Bajo |
| 2 | `src/features/trabajos/components/trabajo-detail-content.tsx` | Wrapper puro de `Suspense`: 17 líneas, 1 importador, sin estado ni lógica propia. | Grafo: 1 importer (`src/app/(dashboard)/trabajos/[id]/page.tsx`); archivo completo | INLINEAR | Alta | Bajo | Bajo |
| 3 | `src/components/ui/page-header.tsx` | Componente presentacional de 37 líneas, 1 solo uso, sin estado ni concepto de negocio. | Grafo: 1 importer (`tareas-content.tsx`); archivo completo | INLINEAR | Alta | Bajo | Bajo |
| 4 | `src/app/(dashboard)/components/stat-cards.tsx` | Tarjetas presentacionales de 26 líneas, 1 uso; no aísla estado/lógica. | Grafo: 1 importer (`dashboard-content.tsx`); `grep -rn "<StatCards"` = 1 | INLINEAR | Media | Bajo | Bajo |
| 5 | `src/app/(dashboard)/components/alerts-list.tsx` | Lista presentacional de 23 líneas, 1 uso; no aísla estado/lógica. | Grafo: 1 importer (`dashboard-content.tsx`) | INLINEAR | Media | Bajo | Bajo |
| 6 | `src/app/(dashboard)/components/actions-list.tsx` | Lista de links hardcodeados, 32 líneas, 1 uso; no aísla estado/lógica. | Grafo: 1 importer (`dashboard-content.tsx`) | INLINEAR | Media | Bajo | Bajo |
| 7 | `src/features/tareas/components/tareas-empty.tsx` | Empty state presentacional de 28 líneas, 1 uso; solo cambia texto/ícono por filtro. | Grafo: 1 importer (`tareas-list.tsx`) | INLINEAR | Media | Bajo | Bajo |
| 8 | `src/shared/{actions,components,contexts,hooks,lib,services,utils}` + `src/lib/pdf` + `src/features/finanzas/components` | 9 directorios vacíos que no sostienen código. | `find src -type d -empty` | BORRAR | Alta | Bajo | Bajo |
| 9 | `src/features/trabajos/pdf/generate-budget.ts` (estructura) | El archivo de 508 líneas mezcla carga de fuentes, compresión de logo, layout, tablas y footer. No es una capa falsa, pero es el único archivo del PDF y concentra 5 responsabilidades. | `wc -l` = 508; 5 helpers internos + `generateBudgetPDF` | MANTENER (no es sobreingeniería; no dividir sin necesidad) | Media | — | — |

**Descartados como sobreingeniería (se mantienen):**
- `mobile-page-header.tsx` compone `MobileHeaderActions` + botón "volver", pero se usa 3 veces y resuelve un patrón real de mobile. No es un forwarding vacío.
- `Row` (3 usos) y `SectionLabel` (4 usos) son pequeñas, pero la extracción está justificada por la regla de 3+.
- `Toggle` (1 uso) aísla `role="switch"`, `aria-checked` y el estado visual. Se mantiene por accesibilidad, no por tamaño.

---

### B.3 Props y API muerta

| # | Archivo | Señal | Evidencia | Veredicto | Certeza | Esfuerzo | Riesgo |
|---:|---|---|---|---|---|---|---|
| 1 | `src/components/ui/master-detail.tsx` | `showCreationForm`, `renderCreationForm` y `onDetailBack` nunca se pasan. Toda la rama de creación in-place (formulario embebido) está muerta: los 2 callers usan `Modal` o `creationHref`. | `grep -rn "<MasterDetail"` = 2 callers (`client-list.tsx`, `job-list.tsx`); ninguno pasa esos props. Líneas 38, 41, 46 y ramas 78, 88–89, 96, 119, 172–180, 240–248, 338. | COLAPSAR | Alta | Medio | Bajo |
| 2 | `src/components/ui/data-table.tsx` | `rowLabel` nunca se pasa; `topContent` solo se pasa explícitamente como `undefined`. | `grep -rn "rowLabel"` = solo definición/uso interno; `grep -rn "topContent"` = definición + `material-list.tsx:74 topContent={undefined}`. | COLAPSAR | Alta | Bajo | Bajo |
| 3 | `src/components/ui/modal.tsx` | `footer` nunca se pasa; 8 callers usan `children`. | `grep -rn "footer="` = 0; interfaz líneas 14/20, render 140. | COLAPSAR | Alta | Bajo | Bajo |
| 4 | `src/components/ui/mobile-header-actions.tsx` | `isSaving` nunca se pasa. Ninguno de los 6 call sites (3 `MobileHeaderActions` + 3 `MobilePageHeader`) lo incluye. | `grep -rn "MobileHeaderActions\|MobilePageHeader"` = 3 + 3 usos; `grep -rn "isSaving"` solo aparece en el propio archivo para este componente. | COLAPSAR | Alta | Bajo | Bajo |
| 5 | `src/features/tareas/components/priority-task-group.tsx` | `viewMode` nunca se pasa; el componente siempre renderiza modo lista. | `grep -rn "viewMode"` = solo declaraciones en `priority-task-group.tsx:11` y `tarea-item.tsx:11`; 0 pasajes. | COLAPSAR | Alta | Bajo | Bajo |
| 6 | `src/features/tareas/components/tarea-item.tsx` | `viewMode` nunca se pasa (mismo caso). | ídem anterior | COLAPSAR | Alta | Bajo | Bajo |
| 7 | `src/app/(dashboard)/trabajos/[id]/components/task-form.tsx` | `hideFooter` nunca se pasa. | `grep -rn "hideFooter"` = solo declaración/uso interno; 0 pasajes desde callers. | COLAPSAR | Alta | Bajo | Bajo |
| 8 | `src/app/(dashboard)/trabajos/[id]/components/material-form.tsx` | `hideFooter` nunca se pasa. | ídem | COLAPSAR | Alta | Bajo | Bajo |
| 9 | `src/app/(dashboard)/trabajos/[id]/components/cobro-form.tsx` | `hideFooter` nunca se pasa. | ídem | COLAPSAR | Alta | Bajo | Bajo |
| 10 | `src/components/ui/confirm-modal.tsx` | `cancelText` nunca se sobrescribe; `variant` solo se usa con `"danger"` (9 llamadas) o se omite (1 llamada, default `"danger"`). Las ramas `warning`/`primary` son inalcanzables. | `grep -rn "confirm({"` = 10; `grep "variant:"` = 9 `"danger"`; `cancelText` = 0 pasajes externos. | COLAPSAR | Alta | Bajo | Bajo |
| 11 | `src/app/(dashboard)/components/stat-cards.tsx` | `row` siempre se pasa como `true`; la rama `row = false` (grid) es inalcanzable. | `grep -rn "<StatCards"` = 1 uso, con `row`; líneas 5, 9, 13, 17. | COLAPSAR | Alta | Bajo | Bajo |

**Efecto acumulado:** ~11 props/variantes y ~40 líneas de ramas muertas. No cambia comportamiento; solo reduce superficie.

---

### B.4 Duplicación dañina

| # | Archivo | Señal | Evidencia | Veredicto | Certeza | Esfuerzo | Riesgo |
|---:|---|---|---|---|---|---|---|
| 1 | `task-form.tsx`, `material-form.tsx`, `cobro-form.tsx` | `handleKeyDown` idéntico en los 3: Enter guarda, Escape cancela. | 3 definiciones idénticas (~7 líneas cada una): `task-form.tsx:65`, `material-form.tsx:36`, `cobro-form.tsx:38`; 9 usos de `onKeyDown={handleKeyDown}`. | EXTRAER | Alta | Bajo | Bajo |
| 2 | Mismos 3 formularios | Estructura de footer idéntica: botón cancelar + submit con `disabled`, estado `isSaving` y spinner. Cambian clases visuales, no la lógica. | `sed` de los 3 archivos: `{!hideFooter && (` + 2 botones + spinner en `task-form.tsx:146`, `material-form.tsx:94`, `cobro-form.tsx:111`. | EXTRAER | Media | Medio | Bajo |
| 3 | `src/features/trabajos/pdf/generate-budget.ts` | Los bloques `autoTable` de "TRABAJOS" y "MATERIALES" son casi idénticos: mismas columnas, estilos, `columnStyles` y `didDrawCell`. | jscpd: 3 clones internos (líneas 326–331 ↔ 384–389, 331–356 ↔ 389–414, 356–369 ↔ 414–427), ~46 líneas duplicadas. | EXTRAER | Alta | Medio | Bajo |
| 4 | `hooks/use-materials.ts` y `hooks/use-payments.ts` | Cada hook repite 3 mutaciones (`add`/`update`/`remove`) con las mismas listas de `invalidateQueries`. | `use-materials.ts:27–52` (3 bloques de 3 invalidaciones); `use-payments.ts:35–62` (3 bloques de 4 invalidaciones). | EXTRAER (helper de invalidación) | Media | Bajo | Bajo |
| 5 | Mismos 2 hooks | `try { ... } catch (error) { throw error; }` no agrega nada: el `throw` ya ocurre en `mutateAsync`. | 6 bloques `try/catch` que solo re-lanzan: `use-materials.ts:54–68`, `70–90`; `use-payments.ts:64–78`, `80–100`. | COLAPSAR | Alta | Bajo | Bajo |
| 6 | `src/features/**/services/*.ts` | `if (error) throw new Error(error.message)` repetido 41 veces; el bloque `delete` es idéntico en 5 servicios. | `grep -rn "if (error) throw" \| wc -l` = 41; jscpd: `clients.service.ts:83–88` ↔ otros 4 services. | MANTENER | Media | — | — |
| 7 | `src/app/(auth)/login/login-form.tsx` + `register-form.tsx` | Branding, caja de error e inputs comparten markup. | jscpd: 4 clones, ~37 líneas entre ambos. | MANTENER | Media | — | — |

**Por qué MANTENER en 6 y 7:**
- El guard `if (error) throw ...` es una línea; envolverlo en un helper agrega un módulo y una indirección para ahorrar ~20 caracteres. No paga hasta que el manejo de errores crezca (logging, toast, códigos).
- Login/register son **2** lugares, no 3+. La regla de extracción no se cumple y el branding tiene diferencias reales (gradiente, orden mobile, copy). Extraer ahora sería sobreingeniería.

**Resumen jscpd:** 46 clones, 460 líneas duplicadas (3,08 %), 2.752 tokens. El 3 % es bajo; los focos que importan son los 3 formularios, el PDF y los hooks.

---

### B.5 Estructura y reorganización

| # | Archivo | Señal | Evidencia | Veredicto | Certeza | Esfuerzo | Riesgo |
|---:|---|---|---|---|---|---|---|
| 1 | `src/features/**` ↔ `src/app/**` | Ciclo de dependencias: 12 imports de features hacia componentes/hooks app-locales, y 43 imports de app hacia features. `trabajo-detail.tsx` (feature) importa 10 archivos de `src/app/(dashboard)/trabajos/[id]/**`. | `grep -rn "@/app/" src/features` = 12; `grep -rn "@/features/" src/app` = 43. Ejemplos: `trabajo-detail.tsx:18–32`, `job-list.tsx:12`, `tarea-detail-content.tsx:7`. | COLAPSAR | Alta | Alto | Medio |
| 2 | `src/lib/pdf` | Directorio vacío: los archivos del PDF se movieron a `src/features/trabajos/pdf`. | `find src -type d -empty` | BORRAR | Alta | Bajo | Bajo |
| 3 | `src/features/finanzas/components` | Directorio vacío: la UI de finanzas sigue en `src/app/(dashboard)/...`. | `find src -type d -empty` | MANTENER (reorg pendiente) | Alta | Bajo | Bajo |
| 4 | `src/shared/**` | 7 directorios vacíos sin imports. | `find src -type d -empty`; `grep -rn "shared/" src` = 0 | BORRAR | Alta | Bajo | Bajo |

**Lectura:** el ciclo no es un error de arquitectura "de libro" todavía; es el estado transitorio de la reorganización. La dirección correcta es mover los componentes/hooks app-locales de `trabajos/[id]` a `src/features/trabajos/` y dejar `src/app/**` como capa de composición. **No hacerlo en la misma tanda que los borrados**: primero estabilizar, después mover.

---

### B.6 Dependencias

| # | Archivo | Señal | Evidencia | Veredicto | Certeza | Esfuerzo | Riesgo |
|---:|---|---|---|---|---|---|---|
| 1 | `package.json` (prod) | 10 dependencias sin uso real: `@natscale/react-calendar`, `@radix-ui/react-select`, `@serwist/next`, `@serwist/precaching`, `@serwist/sw`, `@serwist/turbopack`, `class-variance-authority`, `idb`, `next-themes`, `zustand`. | knip `dependencies`; cada una verificada con `grep` (solo aparece en package.json o en archivos muertos). | BORRAR | Alta | Bajo | Bajo |
| 2 | `package.json` (dev) | 6 dependencias sin uso real: `@tailwindcss/container-queries`, `@tailwindcss/forms`, `@testing-library/dom`, `@testing-library/jest-dom`, `@testing-library/react`, `source-map-js`. | knip `devDependencies`; `globals.css` no tiene `@plugin`; solo hay 1 test y usa `vitest`, no Testing Library. | BORRAR | Alta | Bajo | Bajo |
| 3 | `package.json` | `critters` marcado por knip pero **necesario** para `experimental.optimizeCss: true`. | `next.config.mjs` → `experimental.optimizeCss: true` | MANTENER | Alta | — | — |

**Nota:** `jsdom` **no** fue marcado por knip en esta corrida (knip lo asume usado por Vitest). No incluirlo en el borrado sin verificar la config de test.

---

## C. Componentes que se quedan y por qué

> Esta sección es obligatoria: no todo lo de un solo uso es deuda. Estos componentes aíslan estado/lógica, expresan un concepto de negocio o reducen la complejidad del padre.

### C.1 UI compartida

| Componente | Usos | Por qué se queda |
|---|---:|---|
| `src/components/ui/modal.tsx` | 9 | Portal, focus trap, Escape, bottom-sheet mobile y `position`. Es infraestructura real, no un wrapper. |
| `src/components/ui/data-table.tsx` | 4 | Columnas, responsive, paginación, `renderRow`/`footerRow`. Usado por clientes, tareas, materiales y actividad. |
| `src/components/ui/master-detail.tsx` | 2 | Patrón master/detail responsive con rail, mobile y transiciones. Usado por clientes y trabajos. Se mantiene **después** de colapsar la rama de creación muerta. |
| `src/components/ui/confirm-modal.tsx` | 10 (vía `useConfirm`) | Centraliza confirmaciones destructivas y el estado de loading. Se mantiene **después** de colapsar `variant`/`cancelText`. |
| `src/components/ui/pagination-buttons.tsx` | 3 | Navegación de páginas compartida; evita repetir la lógica en 3 tablas. |
| `src/components/ui/mobile-header-actions.tsx` | 3 | Acciones editar/guardar/cancelar/eliminar en mobile. Se mantiene **después** de quitar `isSaving`. |
| `src/components/ui/mobile-page-header.tsx` | 3 | Compone botón volver + acciones mobile; patrón real, no forwarding vacío. |
| `src/components/ui/aurora-background.tsx` | 9 | Fondo visual reutilizado en 9 pantallas. |
| `src/components/ui/color-picker.tsx` | 1 | Aísla el estado del selector de color usado por el modal de PDF. |
| `src/components/ui/skeletons/page-skeletons.tsx` | 23 | Fuente única de los 3 skeletons genéricos; los alias se colapsan, el archivo se queda. |
| `src/components/layout/theme-provider.tsx` / `theme-script.tsx` | 2 / 1 | Infraestructura de tema; no es lógica de negocio duplicada. |
| `src/components/layout/top-nav.tsx` / `bottom-nav.tsx` | 1 / 1 | Layout global; un solo uso por definición. |

### C.2 Componentes de negocio del alcance

| Componente | Usos | Por qué se queda |
|---|---:|---|
| `src/features/clientes/components/client-list.tsx` | 1 | Orquesta búsqueda, paginación, selección, creación y borrado. Es la pantalla de clientes. |
| `src/features/clientes/components/client-form.tsx` | 1 | Formulario de negocio con validación y submit. |
| `src/features/clientes/components/client-item.tsx` | 1 | Render de fila con estado de selección; aísla el markup del listado. |
| `src/features/clientes/components/client-detail-pane.tsx` | 2 | Panel de detalle con trabajos, estado y acciones. 366 líneas, pero es negocio real. |
| `src/features/clientes/components/ajuste-manual-form.tsx` | 1 | Formulario de ajuste de cuenta corriente; lógica de negocio. |
| `src/features/trabajos/components/job-list.tsx` | 1 | Listado de trabajos con búsqueda, paginación, edición y borrado. |
| `src/features/trabajos/components/trabajo-detail.tsx` | 2 | Detalle completo del trabajo; orquesta header, tareas, materiales, pagos y PDF. |
| `src/features/tareas/components/tarea-detail-content.tsx` | 1 | Consulta la tarea, maneja loading/not-found y renderiza el panel. No es un wrapper. |
| `src/features/tareas/components/tareas-content.tsx` | 1 | Orquestador de la pantalla de tareas. |
| `src/features/tareas/components/tareas-list.tsx` | 1 | Agrupa por prioridad/categoría y compone `PriorityTaskGroup`/`TareaItem`. |
| `src/features/tareas/components/tareas-filter.tsx` | 1 | Filtros con contadores y estado visual; negocio de tareas. |
| `src/features/tareas/components/priority-task-group.tsx` | 1 | Agrupa tareas por prioridad; se mantiene tras quitar `viewMode`. |
| `src/features/perfil/components/perfil-content.tsx` | 1 | Composición de la página de perfil con Suspense y layout. |
| `src/features/perfil/components/profile-form.tsx` | 1 | Formulario de perfil con validación. |
| `src/features/perfil/components/profile-picture.tsx` | 1 | Upload/borrado de logo; estado y storage. |
| `src/features/perfil/components/account-section.tsx` | 1 | Sección de cuenta con `useProfile`/`useAuth`. |
| `src/features/perfil/components/preferences-section.tsx` | 1 | Sección de preferencias con tema. |
| `src/features/perfil/components/subscription-section.tsx` | 1 | Sección de suscripción; mantiene legible la página de ajustes. |
| `src/features/perfil/components/account-actions-section.tsx` | 1 | Logout y acciones de seguridad con confirmación. |
| `src/features/perfil/components/row.tsx` | 3 | Fila genérica con unión discriminada nav/toggle/destructive. |
| `src/features/perfil/components/section-label.tsx` | 4 | Etiqueta repetida 4 veces; extracción justificada. |
| `src/features/perfil/components/toggle.tsx` | 1 | Switch con `role="switch"` y `aria-checked`; aísla accesibilidad. |
| `src/components/budgets/BudgetPreview.tsx` | 1 | Preview del presupuesto; negocio. |
| `src/components/budgets/PDFPreviewModal.tsx` | 1 | Personalización y preview del PDF; negocio. |

### C.3 Componentes app-locales que se quedan (anexo)

| Componente | Usos | Por qué se queda |
|---|---:|---|
| `trabajos/[id]/components/job-header.tsx` | 1 | Header editable del trabajo; negocio. |
| `trabajos/[id]/components/job-status.tsx` | 1 | Selector de estado con confirmación; negocio. |
| `trabajos/[id]/components/job-summary-cards.tsx` | 1 | Resumen económico del trabajo. |
| `trabajos/[id]/components/progress-bar.tsx` | 1 | Deriva el porcentaje completado y expone `role="progressbar"` con `aria-valuenow`; aísla lógica y accesibilidad. |
| `trabajos/[id]/components/emit-pdf-dialog.tsx` | 1 | Flujo de emisión de PDF; negocio. |
| `trabajos/[id]/components/task-list.tsx` | 1 | Tabla de tareas con paginación y acciones. |
| `trabajos/[id]/components/task-item.tsx` | 1 | Fila de tarea con edición/borrado. |
| `trabajos/[id]/components/task-detail-panel.tsx` | 2 | Panel de detalle de tarea; negocio. |
| `trabajos/[id]/components/task-form.tsx` | 2 | Formulario de tarea; negocio (se limpia `hideFooter`). |
| `trabajos/[id]/components/task-photos.tsx` | 1 | Fotos de tarea con upload/borrado. |
| `trabajos/[id]/components/photo-upload.tsx` | 1 | Upload de foto con estado. |
| `trabajos/[id]/components/material-list.tsx` | 2 | Tabla de materiales con acciones. |
| `trabajos/[id]/components/material-item.tsx` | 1 | Fila de material con edición/borrado. |
| `trabajos/[id]/components/material-form.tsx` | 2 | Formulario de material; negocio (se limpia `hideFooter`). |
| `trabajos/[id]/components/payments-dashboard.tsx` | 2 | Dashboard de pagos; negocio. |
| `trabajos/[id]/components/cobro-form.tsx` | 1 | Formulario de cobro; negocio (se limpia `hideFooter`). |
| `trabajos/[id]/components/transactions-timeline.tsx` | 1 | Timeline de transacciones; negocio. |
| `trabajos/nuevo/components/nuevo-trabajo-wizard.tsx` + `step-*` + `wizard-*` | 1 c/u | Cada paso aísla un campo del wizard. Inlinear los 7 pasos haría crecer el padre >200 líneas y mezclaría validaciones. |
| `app/(dashboard)/components/activity-list.tsx` | 1 | Configuración de columnas de la tabla de actividad; no es solo markup. |
| `clientes/[id]/cuenta-corriente/components/metricas-cuenta.tsx` | 2 | Métricas de cuenta corriente; negocio. |
| `clientes/[id]/cuenta-corriente/components/transacciones-list.tsx` | 2 | Listado de transacciones; negocio. |
| `src/app/components/{hero-section,problem-agitation,how-it-works,faq-section,final-cta,navbar}.tsx` | 1 c/u | Secciones distintas de la landing. Cada una expresa un bloque de contenido; no son wrappers. |

---

## D. Plan de acción priorizado

> Orden pensado para reducir riesgo: primero lo que no cambia comportamiento, después lo que mueve código. **No aplicar todo junto.** El repo está mid-reorg; conviene congelar la reorganización antes de borrar.

### Fase 0 — Estabilizar (sin cambios)
1. Confirmar que la reorganización terminó o está pausada.
2. Re-correr `npx knip --reporter json`, `python3 /tmp/opencode/graph.py` y `npx tsc --noEmit` para validar que los conteos de esta auditoría siguen vigentes.
3. Revisar `git status`: hay 164 entradas; no mezclar borrados de esta auditoría con movimientos de la reorg.

### Fase 1 — Borrar muertos (impacto alto, riesgo bajo)
1. Borrar los 16 archivos de código de B.1 (incluye `select.tsx` como cadena de `select-input.tsx`).
2. Borrar los 5 barrels `src/features/*/index.ts`.
3. Borrar los 9 directorios vacíos.
4. Quitar los 5 exports muertos de `skeletons/index.ts` (o colapsar el índice, Fase 3).
5. Quitar las 16 dependencias de B.6 con `npm uninstall` (excepto `critters`).
6. Des-exportar `getAuthUser`; borrar `getStatusColor`, `PaginatedResponse`, `useUpdateProfile`, `getPageLayout` y las server actions muertas.
7. `materialSchema`/`cobroSchema`: no borrarlos en seco. O se usan en el resolver del form, o se reemplaza `z.infer<typeof materialSchema>` por un `type MaterialFormValues` explícito y recién ahí se eliminan.

**Comando de verificación después de borrar:** `npx tsc --noEmit --incremental false` y `npx knip --reporter json` (debería bajar de 40 issues).

### Fase 2 — Inlinear wrappers presentacionales (impacto medio, riesgo bajo)
1. `trabajo-detail-content.tsx` → mover el `Suspense` a `src/app/(dashboard)/trabajos/[id]/page.tsx`.
2. `page-header.tsx` → inlinear en `tareas-content.tsx`.
3. `stat-cards.tsx`, `alerts-list.tsx`, `actions-list.tsx` → inlinear en `dashboard-content.tsx` (pasa de 69 a ~150 líneas; aceptable).
4. `tareas-empty.tsx` → inlinear en `tareas-list.tsx` (opcional; solo si se busca reducir archivos).

**No inlinear:** `activity-list.tsx` (configuración de columnas), `Row`, `SectionLabel`, `Toggle`, `mobile-page-header`.

### Fase 3 — Colapsar capas de reenvío (impacto alto, riesgo bajo)
1. `skeletons/index.ts`: reemplazar los 15 alias por los 3 nombres genéricos (`ListSkeleton`, `DetailSkeleton`, `FormSkeleton`) en los ~20 call sites. Si se quiere evitar el churn, mínimo: borrar los 5 exports sin uso y dejar los alias usados.
2. `MasterDetail`: eliminar `showCreationForm`, `renderCreationForm` y `onDetailBack`, y toda la rama de creación in-place. Los callers ya usan `Modal`/`creationHref`.
3. `ConfirmModal`: dejar solo `variant="danger"` (o eliminar el prop) y fijar `cancelText="Cancelar"`.
4. `DataTable`: borrar `rowLabel` y `topContent` (y el `topContent={undefined}` de `material-list.tsx`).
5. `Modal`: borrar `footer`.
6. `MobileHeaderActions`: borrar `isSaving` y el estado de loading que solo él usa.
7. `PriorityTaskGroup`/`TareaItem`: borrar `viewMode`.
8. `TaskForm`/`MaterialForm`/`CobroForm`: borrar `hideFooter`.
9. `StatCards`: borrar `row` y la rama grid.

### Fase 4 — Limpiar props y API (impacto medio, riesgo bajo)
1. Aplicar los cambios de B.3 que no se hayan hecho en Fase 3.
2. Revisar `ConfirmModal`/`useConfirm`: si se elimina `variant`, actualizar los 10 call sites.
3. Revisar `MasterDetail`: eliminar imports y helpers que queden sin uso tras quitar la rama de creación.

### Fase 5 — Extraer duplicación 3+ (impacto medio, riesgo bajo/medio)
1. Extraer `useFormShortcuts(onSave, onCancel)` para los 3 formularios (`Enter`/`Escape`).
2. Extraer `FormFooter` con props mínimas (`onCancel`, `onSave`, `isSaving`, `canSave`, `submitLabel`, `className`) para los 3 formularios. Validar visualmente los 3 porque las clases difieren.
3. Extraer en `generate-budget.ts` un `drawItemsTable(title, items)` que reciba título e items y reutilice el `autoTable` de trabajos/materiales (~46 líneas menos).
4. Extraer en `use-materials`/`use-payments` un helper `invalidateJobQueries(queryClient, trabajoId, keys)` o una función local compartida; eliminar los 6 `try/catch` que solo re-lanzan.

**No extraer:** el guard `if (error) throw ...` (41×) ni el branding de login/register (2 lugares). No cumplen la regla y agregarían indirección.

### Fase 6 — Estructura (impacto alto, riesgo medio; después de estabilizar)
1. Mover los componentes/hooks app-locales de `trabajos/[id]` a `src/features/trabajos/` para romper el ciclo features → app.
2. Dejar `src/app/**` como composición: páginas que importan features, no al revés.
3. Borrar `src/lib/pdf` y `src/shared/**` vacíos.
4. Re-evaluar `src/features/finanzas/components` cuando la UI de finanzas se mueva.

### Fase 7 — Verificación final
1. `npx tsc --noEmit --incremental false`
2. `npm run build`
3. `npm test` (hoy hay 1 test; no cubre componentes)
4. `npx jscpd src --min-tokens 40` → esperar < 3 % y menos clones en los 3 formularios/PDF.
5. `npx knip --reporter json` → esperar 0 issues de archivos/exports/deps (salvo `critters` y los tipos de schemas por barrels, que desaparecen al borrar los barrels).

---

## E. Límites de la auditoría

- **Solo lectura.** No se aplicó ningún cambio, no se borraron archivos y no se instalaron dependencias permanentes. La única escritura fue este informe.
- **Foto, no línea base.** El repo estaba siendo editado durante la auditoría (se vieron archivos cambiar entre las 21:42 y las 21:58). Los conteos son de ~21:58. Re-verificar antes de borrar.
- **Knip no ve todo.** No detecta imports dinámicos, rutas por string, `require` condicional ni convenciones de Next.js. Se revisaron manualmente los `dynamic()` y los barrels; no se encontraron consumidores ocultos de los archivos marcados.
- **Grafo propio.** Resuelve `@/` y `.`; trata `index.*` como transparente. No resuelve alias distintos de `@/` ni imports de paquetes. Los conteos de "importadores reales" pueden subestimar si hay un barrel no detectado, pero se contrastaron con `grep`.
- **Falsos positivos de knip.** `critters` es necesario para `optimizeCss`; `jsdom` no fue marcado (knip lo asume por Vitest); los tipos de `src/features/*/schemas.ts` se consumen vía `@/types`/`@/lib/schemas` y no deben borrarse.
- **Sin análisis de runtime.** No se midió performance, bundle size ni comportamiento en navegador. Las conclusiones son estáticas.
- **Sin tests de componentes.** Solo existe `get-back-url.test.ts`; no hay suite que cubra los componentes tocados. Cualquier fase de borrado/inline requiere `tsc` + `build` + prueba manual.
- **Certeza.** `Alta` = verificado por knip/grafo/grep. `Media` = juicio de diseño con evidencia de uso. `Baja` = no se usó en esta auditoría (no hay filas de baja).
- **Alcance.** El inventario principal son componentes bajo `src/components/**` y `src/features/**/components/**`; los 40 componentes app-locales se reportan como anexo (C.3 y B.2). Los servicios, hooks y actions se incluyen solo cuando son parte de una cadena muerta o duplicación.

---

## Anexo 1 — Inventario de componentes del alcance (51)

Conteo de importadores reales (barrels transparentes). `0` = muerto; `1` = candidato a inline si es presentacional; `2+` = compartido.

| Usos | Archivo | Veredicto |
|---:|---|---|
| 9 | `src/components/ui/aurora-background.tsx` | MANTENER |
| 9 | `src/components/ui/modal.tsx` | MANTENER (quitar `footer`) |
| 23 | `src/components/ui/skeletons/page-skeletons.tsx` | MANTENER |
| 4 | `src/components/ui/data-table.tsx` | MANTENER (quitar `rowLabel`/`topContent`) |
| 3 | `src/components/ui/mobile-header-actions.tsx` | MANTENER (quitar `isSaving`) |
| 3 | `src/components/ui/pagination-buttons.tsx` | MANTENER |
| 3 | `src/features/perfil/components/row.tsx` | MANTENER |
| 4 | `src/features/perfil/components/section-label.tsx` | MANTENER |
| 2 | `src/components/layout/theme-provider.tsx` | MANTENER |
| 2 | `src/components/ui/master-detail.tsx` | MANTENER (colapsar creación in-place) |
| 2 | `src/components/ui/mobile-page-header.tsx` | MANTENER |
| 2 | `src/features/clientes/components/client-detail-pane.tsx` | MANTENER |
| 2 | `src/features/tareas/components/tarea-item.tsx` | MANTENER (quitar `viewMode`) |
| 2 | `src/features/trabajos/components/trabajo-detail.tsx` | MANTENER |
| 1 | `src/components/budgets/BudgetPreview.tsx` | MANTENER |
| 1 | `src/components/budgets/PDFPreviewModal.tsx` | MANTENER |
| 1 | `src/components/layout/bottom-nav.tsx` | MANTENER |
| 1 | `src/components/layout/theme-script.tsx` | MANTENER |
| 1 | `src/components/layout/top-nav.tsx` | MANTENER |
| 1 | `src/components/ui/color-picker.tsx` | MANTENER |
| 1 | `src/components/ui/confirm-modal.tsx` | MANTENER (colapsar variantes) |
| 1 | `src/components/ui/page-header.tsx` | INLINEAR |
| 1 | `src/features/clientes/components/ajuste-manual-form.tsx` | MANTENER |
| 1 | `src/features/clientes/components/client-form.tsx` | MANTENER |
| 1 | `src/features/clientes/components/client-item.tsx` | MANTENER |
| 1 | `src/features/clientes/components/client-list.tsx` | MANTENER |
| 1 | `src/features/perfil/components/account-actions-section.tsx` | MANTENER |
| 1 | `src/features/perfil/components/account-section.tsx` | MANTENER |
| 1 | `src/features/perfil/components/perfil-content.tsx` | MANTENER |
| 1 | `src/features/perfil/components/preferences-section.tsx` | MANTENER |
| 1 | `src/features/perfil/components/profile-form.tsx` | MANTENER |
| 1 | `src/features/perfil/components/profile-picture.tsx` | MANTENER |
| 1 | `src/features/perfil/components/subscription-section.tsx` | MANTENER |
| 1 | `src/features/perfil/components/toggle.tsx` | MANTENER |
| 1 | `src/features/tareas/components/priority-task-group.tsx` | MANTENER (quitar `viewMode`) |
| 1 | `src/features/tareas/components/tarea-detail-content.tsx` | MANTENER |
| 1 | `src/features/tareas/components/tareas-content.tsx` | MANTENER |
| 1 | `src/features/tareas/components/tareas-empty.tsx` | INLINEAR (opcional) |
| 1 | `src/features/tareas/components/tareas-filter.tsx` | MANTENER |
| 1 | `src/features/tareas/components/tareas-list.tsx` | MANTENER |
| 1 | `src/features/trabajos/components/job-list.tsx` | MANTENER |
| 1 | `src/features/trabajos/components/trabajo-detail-content.tsx` | INLINEAR |
| 0 | `src/components/ui/calendar.tsx` | BORRAR |
| 0 | `src/components/ui/date-picker.tsx` | BORRAR |
| 0 | `src/components/ui/select-input.tsx` | BORRAR |
| 1* | `src/components/ui/select.tsx` | BORRAR (cadena muerta: solo lo usa `select-input`) |
| 0 | `src/components/ui/success-modal.tsx` | BORRAR |
| 0 | `src/features/clientes/components/client-jobs-card.tsx` | BORRAR |
| 0 | `src/features/tareas/components/client-alerts.tsx` | BORRAR |
| 0 | `src/features/tareas/components/financial-summary.tsx` | BORRAR |
| 0 | `src/features/tareas/components/shopping-list.tsx` | BORRAR |

\* `select.tsx` tiene 1 importador, pero es `select-input.tsx`, que a su vez tiene 0 importadores.

## Anexo 2 — Inventario app-local (40)

| Usos | Archivo |
|---:|---|
| 2 | `src/app/(dashboard)/clientes/[id]/cuenta-corriente/components/metricas-cuenta.tsx` |
| 2 | `src/app/(dashboard)/clientes/[id]/cuenta-corriente/components/transacciones-list.tsx` |
| 1 | `src/app/(dashboard)/components/actions-list.tsx` |
| 1 | `src/app/(dashboard)/components/activity-list.tsx` |
| 1 | `src/app/(dashboard)/components/alerts-list.tsx` |
| 1 | `src/app/(dashboard)/components/stat-cards.tsx` |
| 1 | `src/app/(dashboard)/trabajos/[id]/components/cobro-form.tsx` |
| 1 | `src/app/(dashboard)/trabajos/[id]/components/emit-pdf-dialog.tsx` |
| 1 | `src/app/(dashboard)/trabajos/[id]/components/job-header.tsx` |
| 1 | `src/app/(dashboard)/trabajos/[id]/components/job-status.tsx` |
| 1 | `src/app/(dashboard)/trabajos/[id]/components/job-summary-cards.tsx` |
| 2 | `src/app/(dashboard)/trabajos/[id]/components/material-form.tsx` |
| 1 | `src/app/(dashboard)/trabajos/[id]/components/material-item.tsx` |
| 2 | `src/app/(dashboard)/trabajos/[id]/components/material-list.tsx` |
| 2 | `src/app/(dashboard)/trabajos/[id]/components/payments-dashboard.tsx` |
| 1 | `src/app/(dashboard)/trabajos/[id]/components/photo-upload.tsx` |
| 1 | `src/app/(dashboard)/trabajos/[id]/components/progress-bar.tsx` |
| 2 | `src/app/(dashboard)/trabajos/[id]/components/task-detail-panel.tsx` |
| 2 | `src/app/(dashboard)/trabajos/[id]/components/task-form.tsx` |
| 1 | `src/app/(dashboard)/trabajos/[id]/components/task-item.tsx` |
| 1 | `src/app/(dashboard)/trabajos/[id]/components/task-list.tsx` |
| 1 | `src/app/(dashboard)/trabajos/[id]/components/task-photos.tsx` |
| 1 | `src/app/(dashboard)/trabajos/[id]/components/transactions-timeline.tsx` |
| 1 | `src/app/(dashboard)/trabajos/nuevo/components/nuevo-trabajo-wizard.tsx` |
| 1 | `src/app/(dashboard)/trabajos/nuevo/components/step-cliente.tsx` |
| 1 | `src/app/(dashboard)/trabajos/nuevo/components/step-direccion.tsx` |
| 1 | `src/app/(dashboard)/trabajos/nuevo/components/step-fechas.tsx` |
| 1 | `src/app/(dashboard)/trabajos/nuevo/components/step-presupuesto.tsx` |
| 1 | `src/app/(dashboard)/trabajos/nuevo/components/step-resumen.tsx` |
| 1 | `src/app/(dashboard)/trabajos/nuevo/components/step-titulo.tsx` |
| 1 | `src/app/(dashboard)/trabajos/nuevo/components/wizard-header.tsx` |
| 1 | `src/app/(dashboard)/trabajos/nuevo/components/wizard-navigation.tsx` |
| 1 | `src/app/(dashboard)/trabajos/nuevo/components/wizard-progress.tsx` |
| 1 | `src/app/components/faq-section.tsx` |
| 1 | `src/app/components/final-cta.tsx` |
| 1 | `src/app/components/hero-section.tsx` |
| 1 | `src/app/components/how-it-works.tsx` |
| 1 | `src/app/components/navbar.tsx` |
| 1 | `src/app/components/problem-agitation.tsx` |
| 0 | `src/app/components/social-proof.tsx` |

---

*Fin del informe. No se aplicó ningún cambio; queda a decisión del usuario qué fases ejecutar.*
