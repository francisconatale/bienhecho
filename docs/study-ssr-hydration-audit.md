# Guía de estudio: Auditoría de SSR, hidratación y renderizado en Next.js

Este documento resume los problemas detectados en la auditoría de SSR, hidratación, arquitectura de renderizado y rendimiento, junto con la explicación conceptual de por qué ocurren y cómo se resolvieron (o cómo abordarlos).

---

## 1. Bloqueo de SSR por estado de autenticación cliente (`H-01`)

### Problema
`DashboardPage` ([`src/app/(dashboard)/dashboard/page.tsx`](../src/app/(dashboard)/dashboard/page.tsx)) hacía prefetch paralelo en el servidor (`Promise.all`) y pasaba `initialData` a `DashboardContent`. Sin embargo, `useDashboard` llamaba a `useProfile(initialData?.profile)`, que devolvía `isLoading: isLoading || authLoading`. Como `AuthProvider` inicia con `loading = true` hasta que `supabase.auth.onAuthStateChange` se ejecuta en `useEffect`, el componente renderizaba `<main id="main-content">null</main>` tanto en SSR como en el primer render del cliente.

### Concepto clave
En Next.js App Router, si un Server Component ya validó la sesión (`requireAuth()`) y obtuvo los datos iniciales, un hook cliente **no debe bloquear el render inicial** esperando un listener cliente (`onAuthStateChange`). Además, escribir `null` directamente dentro de JSX (`<main>null</main>`) renderiza el texto literal `"null"`; en React se debe usar `return null` o `{null}`.

### Solución aplicada
- En [`src/features/perfil/hooks/use-profile.ts`](../src/features/perfil/hooks/use-profile.ts): cuando `initialData !== undefined`, `isLoading` no queda bloqueado por `authLoading`.
- En [`src/app/(dashboard)/dashboard-content.tsx`](../src/app/(dashboard)/dashboard-content.tsx): se reemplazó el `"null"` textual por `return null`.

---

## 2. Flash de tema claro (FOUC) por script en `useEffect` (`H-02`)

### Problema
`ThemeScript` ([`src/components/layout/theme-script.tsx`](../src/components/layout/theme-script.tsx)) era un Client Component que aplicaba la clase `.dark` dentro de `useEffect`. En React, `useEffect` siempre corre **después** de la hidratación y del primer pintado del navegador, por lo que los usuarios en modo oscuro veían un destello claro en cada recarga.

### Concepto clave
Para evitar el flash de tema en aplicaciones SSR, la lectura de `localStorage` / `prefers-color-scheme` debe ejecutarse de forma **síncrona antes del primer paint** mediante un `<script>` inline en `<head>`, fuera del ciclo de hidratación de React.

### Solución aplicada
- `ThemeScript` pasó a ser un Server Component que renderiza un `<script>` síncrono inline dentro de `<head>` en [`src/app/layout.tsx`](../src/app/layout.tsx).

---

## 3. Hydration mismatch por fechas y números sin `timeZone` ni `locale` (`H-03`)

### Problema
- `JobList` ([`src/features/trabajos/components/job-list.tsx`](../src/features/trabajos/components/job-list.tsx)) formateaba `job.created_at` con `toLocaleDateString("es-AR", ...)` sin especificar `timeZone`. Si el servidor corre en UTC y el cliente en UTC-3 (`America/Argentina/Buenos_Aires`), las fechas entre `00:00Z` y `02:59Z` muestran un día distinto entre servidor y cliente.
- `ActivityList` ([`src/app/(dashboard)/components/activity-list.tsx`](../src/app/(dashboard)/components/activity-list.tsx)) llamaba `.toLocaleString()` sin argumento de locale (dependiendo del locale por defecto de Node vs. el navegador).

### Concepto clave
Todo formateo de fechas o números ejecutado durante SSR e hidratación debe ser **100% determinista**: fijar explícitamente tanto `locale` (`"es-AR"`) como `timeZone` (`"America/Argentina/Buenos_Aires"`).

### Solución aplicada
- Se agregaron `formatDateAR` y `formatNumberAR` en [`src/lib/utils.ts`](../src/lib/utils.ts) y se aplicaron en `JobList` y `ActivityList`.

---

## 4. HTML inválido por elementos `<main>` anidados (`H-04`)

### Problema
`DashboardLayout` ([`src/app/(dashboard)/layout.tsx`](../src/app/(dashboard)/layout.tsx)) envolvía `{children}` en `<main>`, y cada ruta hija volvía a renderizar otro `<main>`. Además, `CuentaCorrientePageClient` mostraba `"null"` literal en carga.

### Concepto clave
La especificación HTML permite un único landmark `<main>` visible por documento. Anidar `<main>` rompe la semántica de accesibilidad y la navegación por landmarks (como el skip-link `#main-content`).

### Solución aplicada
- Se centralizó `<main id="main-content">` únicamente en `DashboardLayout` y se reemplazaron los `<main>` internos de las vistas del dashboard por `<div>`.
- Se eliminó el `"null"` literal en `CuentaCorrientePageClient`.

---

## 5. `Suspense` y `useSearchParams()` (`H-06`)

### Problema
1. Varios `<Suspense>` envolvían componentes con `useQuery` estándar (que no suspende), por lo que sus `fallback` nunca se ejecutaban.
2. `ClientesPage` y `MaterialesPage` montaban Client Components que llaman a `useSearchParams()` sin un `<Suspense>` padre.

### Concepto clave
En Next.js App Router, `useSearchParams()` requiere un `<Suspense>` boundary por encima del componente cliente para evitar que toda la ruta haga bailout a renderizado exclusivamente en cliente (CSR). Por otro lado, `<Suspense>` solo captura promesas suspendidas (`use()`, `useSuspenseQuery`, `React.lazy`), no `useQuery` tradicional.

### Solución aplicada
- Se agregaron boundaries `<Suspense>` en [`src/app/(dashboard)/clientes/page.tsx`](../src/app/(dashboard)/clientes/page.tsx) y [`src/app/(dashboard)/trabajos/[id]/materiales/page.tsx`](../src/app/(dashboard)/trabajos/[id]/materiales/page.tsx).

---

## 6. Flash de email en `AccountSection` (`H-08`)

### Problema
`AccountSection` recibía `profile` por SSR pero leía `user.email` desde `useAuth()`, mostrando `"Mi Empresa"` durante SSR/hidratación hasta que el cliente resolvía la sesión.

### Solución aplicada
- `AjustesPage` obtiene `user.email` en el servidor vía `requireAuth()` (reutilizando `React.cache` sin consultas extra) y lo pasa como prop `email` a `AccountSection`.

---

## 7. Componente inestable dentro de hook en `useConfirm` (`H-09`)

### Problema
`useConfirm` ([`src/hooks/use-confirm.tsx`](../src/hooks/use-confirm.tsx)) definía `const ConfirmDialog = () => ...` dentro del cuerpo del hook en cada render, generando una identidad de componente distinta en cada re-render del padre y desmontando/remontando el modal.

### Concepto clave
Nunca definir componentes React nuevos dentro del cuerpo de otro componente o custom hook; su identidad de función cambia en cada render y fuerza a React a destruir y recrear el subárbol DOM/estado.

### Solución aplicada
- Se estabilizó la identidad de `ConfirmDialog` con `useCallback(..., [])` leyendo el estado actual desde un `ref`.

---

## 8. Pendientes arquitectónicos de mediano plazo (no modificados en este lote)

- **H-05 (Providers globales en `RootLayout`)**: mover `QueryClientProvider`, `AuthProvider` y `NavigationOriginProvider` fuera de la landing `/` hacia layouts específicos de `(dashboard)` / `(auth)` para reducir el JS enviado a la página pública.
- **H-07 / H-10 (Prefetch en páginas de detalle y unificación de `queryKey`)**: agregar prefetch en Server Components para `/trabajos/[id]`, `/clientes/[id]`, `/clientes/[id]/cuenta-corriente` y `/tareas/[id]`, y unificar keys (`["client", id]` vs `["clients", id]`, `["job", id]` vs `["jobs", id]`) junto con skeletons dedicados en lugar de `return null`.
