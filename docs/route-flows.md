# Route Flows — `(dashboard)`

Canonical map of every authenticated route under `src/app/(dashboard)/`, its navigation transitions, loading boundaries, cache/prefetching rules, and back-navigation contracts.

## Global Shell & Navigation Rules

- **Layout**: `src/app/(dashboard)/layout.tsx` renders the desktop sidebar + mobile `BottomNav`.
- **SPA Routing**: `src/app/providers.tsx` wraps the app in React Aria `<RouterProvider navigate={router.push}>` so `GridListItem` / `Link` navigations stay client-side without wiping React Query cache.
- **No-Flicker Contract**:
  1. Every `page.tsx` under `src/app/(dashboard)/**` MUST have a sibling `loading.tsx`.
  2. Never use `<Suspense fallback={null}>` in `(dashboard)` or `features/`.
  3. Never return `null` on `isLoading` for primary route views (always render the matching skeleton).
  4. Never use `animate-fade-in*` (`opacity: 0` mount flash) on route containers.
  5. Never link to legacy query-param detail routes (`/trabajos?id=`, `/clientes?clienteId=`); always use `/trabajos/[id]` and `/clientes/[id]`.

---

## 1. Dashboard (`/dashboard`)

- **Entry**: `src/app/(dashboard)/dashboard/page.tsx`
  - Streams `<DashboardData />` (`jobsService_getDashboardStats`, `jobsService_getPaginated(1, 5, "")`, `profileService_get`, `alertsService_getDashboardAlerts`) inside `<Suspense fallback={<DashboardSkeleton />}>`.
- **Loading Boundary**: `src/app/(dashboard)/dashboard/loading.tsx` -> `<DashboardSkeleton />`.
- **Client View**: `src/app/(dashboard)/dashboard-content.tsx` (`DashboardSkeleton` when `isLoading`).
- **Outbound Flows**:
  - Quick actions (`ActionsList`):
    - Nuevo Trabajo -> `/trabajos/nuevo`
    - Clientes -> `/clientes`
    - Tareas -> `/tareas`
  - Recent jobs / activity (`ActivityList`):
    - Tap row -> `/trabajos/[id]`
  - Alerts (`AlertsList`):
    - Tap alert -> target job/client detail route.

---

## 2. Trabajos (`/trabajos/**`)

### 2.1 `/trabajos`
- **Entry**: `src/app/(dashboard)/trabajos/page.tsx` -> `<Suspense fallback={<TrabajosSkeleton />}><TrabajosData /></Suspense>`.
- **Loading Boundary**: `src/app/(dashboard)/trabajos/loading.tsx` -> `<TrabajosSkeleton />`.
- **Client View**: `src/features/trabajos/components/job-list.tsx`
  - Seeds `["jobs", job.id]` cache and prefetches job detail bundle on `onPointerEnter` / `onTouchStart`.
  - **Outbound Flows**:
    - New job CTA -> `/trabajos/nuevo`
    - Tap job row -> `/trabajos/[id]`

### 2.2 `/trabajos/nuevo`
- **Entry**: `src/app/(dashboard)/trabajos/nuevo/page.tsx` -> `<WizardHeader />` + `<NuevoTrabajoWizard />`.
- **Loading Boundary**: `src/app/(dashboard)/trabajos/nuevo/loading.tsx`.
- **Steps**: Cliente (`step-cliente`) -> Título (`step-titulo`) -> Dirección (`step-direccion`) -> Fechas (`step-fechas`) -> Presupuesto (`step-presupuesto`) -> Resumen (`step-resumen`).
- **Exit / Back**:
  - Back in `WizardHeader` -> `/trabajos` (or `/clientes/[id]` when started from a client).
  - On creation success -> `/trabajos/[id]`.

### 2.3 `/trabajos/[id]`
- **Entry**: `src/app/(dashboard)/trabajos/[id]/page.tsx` -> `<TrabajoDetailContent id={id} />`.
- **Loading Boundary**: `src/app/(dashboard)/trabajos/[id]/loading.tsx` -> `<TrabajoDetailSkeleton />`.
- **Client View**: `src/features/trabajos/components/trabajo-detail.tsx`
  - Reads `from` search param (`backDest`, e.g., `/dashboard`, `/clientes/[id]`, or default `/trabajos`).
  - **In-page sub-views**:
    - Task detail -> inline panel (`TaskDetailPanel` dynamically loaded).
  - **Outbound Flows**:
    - Materiales card -> `/trabajos/[id]/materiales?from=...`
    - Pagos / Cobros card -> `/trabajos/[id]/pagos?from=...`
    - Back button -> `backDest` (preserves origin context).

### 2.4 `/trabajos/[id]/materiales`
- **Entry**: `src/app/(dashboard)/trabajos/[id]/materiales/page.tsx`
- **Loading Boundary**: `src/app/(dashboard)/trabajos/[id]/materiales/loading.tsx` -> `<MaterialesSkeleton />`.
- **Client View**: `src/app/(dashboard)/trabajos/[id]/materiales/materiales-content.tsx`
- **Back Navigation**: `getBackUrl` in `navigation.ts` -> `/trabajos/[id]` (preserving `from` when present).

### 2.5 `/trabajos/[id]/pagos`
- **Entry**: `src/app/(dashboard)/trabajos/[id]/pagos/page.tsx`
- **Loading Boundary**: `src/app/(dashboard)/trabajos/[id]/pagos/loading.tsx` -> `<PagosSkeleton />`.
- **Client View**: `src/app/(dashboard)/trabajos/[id]/pagos/pagos-content.tsx`
- **Back Navigation**: `/trabajos/[id]` (preserving `from` when present).

---

## 3. Clientes (`/clientes/**`)

### 3.1 `/clientes`
- **Entry**: `src/app/(dashboard)/clientes/page.tsx` -> `<Suspense fallback={<ClientesSkeleton />}><ClientesData /></Suspense>`.
- **Loading Boundary**: `src/app/(dashboard)/clientes/loading.tsx` -> `<ClientesSkeleton />`.
- **Client View**: `src/features/clientes/components/client-list.tsx`
  - Seeds `["clients", client.id]` and prefetches `["client-data", client.id]` on pointer/touch intent.
  - **Outbound Flows**:
    - Create client -> modal (`client-form-modal`).
    - Tap client row -> `/clientes/[id]`.

### 3.2 `/clientes/[id]`
- **Entry**: `src/app/(dashboard)/clientes/[id]/page.tsx` -> `<Suspense fallback={<ClientDetailSkeleton />}><ClientDetailContent id={id} /></Suspense>`.
- **Loading Boundary**: `src/app/(dashboard)/clientes/[id]/loading.tsx` -> `<ClientDetailSkeleton />`.
- **Client View**: `ClientDetailContent` + `ClientDetailPane` (`useSuspenseQueries` for `["clients", id]` and `["client-data", id]`).
- **Outbound Flows**:
  - Tap job item -> `/trabajos/[id]?from=/clientes/[id]`
  - Cuenta Corriente CTA -> `/clientes/[id]/cuenta-corriente`
  - Back -> `/clientes`

### 3.3 `/clientes/[id]/cuenta-corriente`
- **Entry**: `src/app/(dashboard)/clientes/[id]/cuenta-corriente/page.tsx` -> `<CuentaCorrientePageClient id={id} />`.
- **Loading Boundary**: `src/app/(dashboard)/clientes/[id]/cuenta-corriente/loading.tsx` -> `<CuentaCorrienteSkeleton />`.
- **Outbound Flows**:
  - Back -> `/clientes/[id]`.

---

## 4. Tareas (`/tareas/**`)

### 4.1 `/tareas`
- **Entry**: `src/app/(dashboard)/tareas/page.tsx` -> `<Suspense fallback={<TareasSkeleton />}><TareasData /></Suspense>`.
- **Loading Boundary**: `src/app/(dashboard)/tareas/loading.tsx` -> `<TareasSkeleton />`.
- **Client View**: `src/features/tareas/components/tareas-content.tsx` + `useTareas`
  - **In-page view states** (must never render `null` or flash `<TareasEmpty />` during transitions):
    - `filter`: `"pendientes"` | `"completadas"`
    - `category`: `"resumen"` | `"alta"` | `"media"` | `"baja"`
    - `isViewLoading`: renders `<TareasListSkeleton showFilters={false} />` while a newly selected filter/category fetches its first page; `keepPreviousData` prevents layout jumps on pagination.
  - **Outbound Flows**:
    - Tap task (`TareaItem`) -> prefetches `["tasks", task.id]`, `["jobs", task.trabajo_id]`, `["tasks", task.trabajo_id]` on pointer/touch intent, then navigates to `/tareas/[id]`.

### 4.2 `/tareas/[id]`
- **Entry**: `src/app/(dashboard)/tareas/[id]/page.tsx` -> `<TareaDetailContent id={id} />`.
- **Loading Boundary**: `src/app/(dashboard)/tareas/[id]/loading.tsx` -> `<TareaDetailSkeleton />`.
- **Client View**: `TareaDetailContent` -> `<TaskDetailPanel jobId={task.trabajo_id} taskId={task.id} ... />`.
  - Both `TareaDetailContent` and `TaskDetailPanel` render `<TareaDetailSkeleton />` (never `null`) while loading.
- **Outbound Flows**:
  - Back / Delete -> `/tareas`.

---

## 5. Ajustes (`/ajustes/**`)

### 5.1 `/ajustes`
- **Entry**: `src/app/(dashboard)/ajustes/page.tsx`
  - Renders `<AjustesShell>` with 3 independent `<Suspense fallback={<AjustesSectionFallback />}>` slots (`AccountSectionData`, `PreferencesSection`, `AccountActionsSection`).
- **Loading Boundary**: `src/app/(dashboard)/ajustes/loading.tsx` -> `<AjustesShell>` with fallbacks.
- **Outbound Flows**:
  - Account row -> `/ajustes/perfil`
  - Password / Theme / Logout -> in-page modals/actions.

### 5.2 `/ajustes/perfil`
- **Entry**: `src/app/(dashboard)/ajustes/perfil/page.tsx` -> `<EditarPerfilContent />`.
- **Loading Boundary**: `src/app/(dashboard)/ajustes/perfil/loading.tsx`.
- **Outbound Flows**:
  - Back -> `/ajustes`.
