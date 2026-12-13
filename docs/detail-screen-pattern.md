# Patrón de Pantalla de Detalle (Referencia: `TrabajoDetail`)

Este documento define la jerarquía visual y estructural estándar para pantallas de detalle y sub-recursos (como **Materiales** o **Cuentas a Cobrar**), basada en `TrabajoDetail`.

## 1. Estructura (de arriba hacia abajo)

1. **`NavBar`**: acción "Volver", título de la sección y subtítulo con el contexto (ej. nombre del trabajo). Sin botón `+` en el header.
2. **Card Resumen (`surface-section`)**: ancla numérica principal.
   - Etiqueta secundaria: `text-xs font-medium text-on-surface-variant/70`
   - Cifra protagonista: `text-[28px] leading-none font-bold text-on-surface tracking-tight mt-1 tabular-nums`
   - Texto de apoyo: `text-xs font-medium text-on-surface-variant/60 mt-2`
3. **Acción Primaria (`Button`)**: botón `variant="primary" size="lg" className="w-full"` separado de la lista.
4. **Desglose (`DataTable`)**:
   - Contenedor con `title` de sección.
   - Filas con densidad uniforme (`px-3 py-2.5 md:px-4 md:py-3 tap-surface md:hover:bg-primary/5`).
   - Título de fila a la izquierda (`text-[14px] font-bold text-on-surface`), monto a la derecha (`text-[14px] font-semibold text-on-surface tabular-nums`) y detalle secundario debajo solo cuando aporta contexto (ej. `cant x precio` si `cantidad > 1`).
   - Sin botones de editar/eliminar por fila: tocar la fila abre la edición y eliminar vive dentro de ese flujo.
5. **Estado vacío**: mensaje corto con `text-sm font-medium text-on-surface-variant/60` + el mismo botón primario de agregar.
6. **Espaciado**: fondo de pantalla `bg-background` y padding inferior `pb-28 md:pb-12` para evitar que la barra de navegación flotante tape el último ítem.

## 2. Qué transmite

- **Claridad y orden**: primero se lee *cuánto es* (total), luego *qué se puede hacer* (acción principal) y por último *el detalle* (desglose).
- **Confianza financiera**: cifras alineadas con `tabular-nums` y cero ruido de acciones repetidas por fila.

## 3. Estandarización recomendada

- Reutilizar la secuencia `NavBar` → `SummaryCard` → `Button` (`w-full`) → `DataTable` en todas las sub-pantallas de detalle.
- Extraer un componente `SummaryCard` (`label`, `value`, `hint`) para centralizar los tokens de tipografía y padding de la card resumen.
