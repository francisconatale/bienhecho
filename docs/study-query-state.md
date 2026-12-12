# Material de Estudio: Manejo de Estados con `QueryState`

## 1. El problema que resuelve

En toda pantalla que consume datos del servidor hay **4 estados posibles**:

1. **Loading (`isPending`)**: todavía no llegaron los datos (mostrar *Skeleton*).
2. **Error (`isError`)**: falló la red o el servidor (mostrar mensaje + botón de *Reintentar*).
3. **Empty (`data` vacío)**: la consulta respondió bien, pero no hay registros (mostrar *Empty State* con una acción clara).
4. **Data**: hay datos reales para renderizar la vista.

Sin un wrapper, terminás repitiendo `if (isLoading) ... if (isError) ...` en cada componente.

---

## 2. Qué patrones usa

- **Async Boundary / State Wrapper:** centraliza en un solo componente (`QueryState`) la decisión de qué estado mostrar, dejando a la vista enfocada solo en renderizar los datos.
- **Render Props:** `children` no es JSX estático, sino una función `(data: T) => ReactNode`. Solo se ejecuta cuando `data` ya existe, lo que además le garantiza a TypeScript que `data` nunca es `undefined` ahí adentro.

---

## 3. Cómo se conecta con la caché (`queryClient`)

`QueryState` **no tiene caché propia** ni hace fetch. Es un "portero" visual que lee el estado que ya te da `useQuery`:

- Si los datos **ya están en caché**, `query.isPending` es `false` y se renderiza `children(query.data)` al instante.
- Si **no están en caché**, `query.isPending` es `true` y muestra `skeleton`.
- Si una mutación ejecuta `queryClient.invalidateQueries(...)`, TanStack Query refresca en segundo plano y `QueryState` actualiza la pantalla automáticamente.

---

## 4. Ejemplo de uso

```tsx
<QueryState
  query={jobsQuery}
  skeleton={<JobsListSkeleton />}
  isEmpty={(jobs) => jobs.length === 0}
  empty={<EmptyState title="Todavía no tenés trabajos" cta={<CrearTrabajoBtn />} />}
>
  {(jobs) => <JobsList jobs={jobs} />}
</QueryState>
```
