import * as React from "react";
import { UseQueryResult } from "@tanstack/react-query";
import { Button } from "./button";

interface QueryStateProps<T> {
  query: UseQueryResult<T>;
  skeleton: React.ReactNode;
  empty?: React.ReactNode;
  isEmpty?: (data: T) => boolean;
  children: (data: T) => React.ReactNode;
}

/**
 * Wrapper visual (patrón Render Props + Async Boundary) para manejar de forma
 * uniforme los 4 estados de una query de TanStack Query:
 * 1. `loading` (`isPending`): renderiza `skeleton`.
 * 2. `error` (`isError`): muestra mensaje de error con botón de reintento (`refetch`).
 * 3. `empty` (`isEmpty(data)`): renderiza `empty` si se provee.
 * 4. `data`: ejecuta `children(data)` con los datos garantizados (no `undefined`).
 *
 * No maneja caché propia; reacciona automáticamente a la caché de `queryClient`.
 */
export function QueryState<T>({
  query,
  skeleton,
  empty,
  isEmpty,
  children,
}: QueryStateProps<T>) {
  if (query.isPending) return <>{skeleton}</>;

  if (query.isError) {
    return (
      <div className="p-6 text-center space-y-3">
        <p className="text-sm text-on-surface-variant">
          No pudimos cargar los datos.
        </p>
        <Button variant="secondary" onClick={() => query.refetch()}>
          Reintentar
        </Button>
      </div>
    );
  }

  if (empty && isEmpty?.(query.data)) return <>{empty}</>;

  return <>{children(query.data)}</>;
}
