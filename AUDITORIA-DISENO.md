# Auditoría de diseño hardcodeado — `presupuestito`

> **Alcance y método.** Auditoría de solo lectura sobre el snapshot actual del working tree. No se modificó código. El repo está en plena reorganización (`src/features/agenda/**` desapareció durante la revisión y `dashboard-content.tsx` aún importa `./components/visits-list`, que no existe), así que los números son una foto del momento, no una línea base estable. Solo se citan archivos que existen hoy.
>
> **Medición:** búsqueda con `grep`/ripgrep sobre `src/**/*.{ts,tsx}`. Los conteos son conservadores: no incluyen clases compuestas por `cn()`, variantes `dark:`/`hover:` en todos los casos, ni valores dentro de objetos de configuración.

---

## A. Resumen ejecutivo

El proyecto **sí tiene un sistema de tokens**, y es más completo de lo que su uso sugiere. `src/app/globals.css` define primitivos, semánticos (`primary`, `surface`, `on-surface`, `error`, `accent`…), overrides dark, utilidades (`input-field`, `glass-*`, `text-display/heading/body/caption`) y hasta una escala tipográfica óptica. El problema no es la ausencia de sistema, sino que **la mayoría del código no lo usa**.

Los tres focos más caros:

1. **Tipografía arbitraria.** `text-[11px]` aparece **69 veces en 29 archivos**; `text-[13px]` **27 veces en 15 archivos**. Hay **155 utilidades de tamaño de texto arbitrarias** (14 valores distintos, de `9px` a `38px`) frente a una escala semántica (`text-display/heading/body/caption`) que suma **17 usos**. Es el mayor foco de duplicación y el que más fricción genera al ajustar densidad.
2. **Dos verdes de marca conviviendo.** El token primario es `#16A34A` (`--color-green-600`), pero sobreviven usos legacy de `#3D8B6E` en calendario, manifest, PDF y previews. No es “un tono más”: son dos identidades visuales distintas.
3. **Colores de estado sin semántica.** Estados de trabajo (`borrador` azul, `presupuestado` ámbar, `pagado` esmeralda), prioridades (`alta` naranja/rojo), deuda (`#DC2626`) y saldo (`#16A34A`) se escriben con paleta cruda o hex. No existen tokens para ellos, y los mapas están duplicados entre `job-status.tsx` y `job-header.tsx`.

A esto se suman **39 sombras arbitrarias** (19 recetas únicas, varias casi idénticas), **13 radios arbitrarios**, **≥110 usos directos de paleta Tailwind**, **44 literales hex** fuera de `globals.css` y **26 `bg-primary text-white`** frente a solo 7 `text-on-primary`.

**Veredicto:** no hace falta inventar un design system. Hace falta (1) decidir el verde de marca, (2) crear ~12 tokens semánticos que ya están implícitos en el código, (3) reemplazar los patrones de mayor frecuencia y (4) borrar el andamiaje muerto de `globals.css`. La relación esfuerzo/impacto es alta porque los patrones están muy concentrados.

---

## B. Inventario de tokens existentes

### B.1 Primitivos (`:root`)

| Grupo | Tokens | Estado |
|---|---|---|
| Neutrales | `--color-white`, `gray-50…950` | Sanos, pero la escala no coincide exactamente con Tailwind (`gray-100 = #F3F4F6`, etc.). |
| Verdes | `green-50`, `green-500 (#22C55E)`, `green-600 (#16A34A)`, `green-900` | **Falta `green-100/200`**, usados implícitamente en containers. |
| Rojos | `red-100`, `red-500 (#ef4444)`, `red-800` | **Falta `red-600 (#DC2626)`**, que se usa hardcodeado en deuda. |
| Ámbar | `amber-400`, `amber-500`, `amber-600` | Suficiente para acento; no cubre prioridades. |

### B.2 Semánticos (`@theme`)

| Categoría | Tokens | Uso real |
|---|---|---|
| Marca | `primary`, `primary-dark`, `secondary`, `success` | Alto. |
| Fondos | `background`, `grouped-bg-light`, `grouped-bg-dark` | Alto / bajo / **0**. |
| Superficies | `surface`, `surface-container`, `-low`, `-high`, `-highest`, `surface-variant` | `-high` y `-highest`: **0 usos**. |
| Texto/íconos | `on-background`, `on-surface`, `on-surface-variant`, `on-primary`, `on-secondary`, `on-success` | `on-secondary` y `on-success`: **0**. |
| Bordes | `outline`, `outline-variant` | Alto, pero a menudo con opacidad arbitraria (`/10`, `/20`, `/25`). |
| Error | `error`, `on-error`, `error-container`, `on-error-container` | `error` se usa, pero compite con `red-500`. |
| Acento | `accent`, `accent-dark`, `accent-foreground` | Poco; el código prefiere `amber-*`. |
| Containers | `primary-container`, `secondary-container`, `on-primary-container`, `on-secondary-container` | `on-secondary-container`: **0**. |
| Utilidades | `ring`, `input`, `popover`, `muted` | Correctas, uso medio. |

### B.3 Tipografía

| Token | Valor | Uso |
|---|---|---|
| `--text-display-*` | 28px / 1.2 / -0.02em / 600 | **9 usos**. |
| `--text-heading-*` | 18px / 1.2 / -0.01em / 600 | **2 usos**. |
| `--text-body-*` | 14px / 1.4 / 0 / 400 | **2 usos**. |
| `--text-caption-*` | 12px / 1.3 / 0.02em / 500 | **4 usos**. |
| `--font-sans/footnote/label-caps/headline/body/headline-large/headline-large-mobile/mono/tabular-nums` | Todos apuntan a `--font-inter` | Solo `font-sans` (2) y `font-body`/`font-mono` (1 cada uno). **Arquitectura muerta.** |

### B.4 Radios y espaciado

| Token | Valor | Uso |
|---|---|---|
| `--radius-default` | 0.25rem | **0**. |
| `--radius-lg` | 0.5rem | Probablemente sombreado por `rounded-lg` de Tailwind. |
| `--radius-xl` | 0.75rem | Usado solo vía `--input-radius`. |
| `--spacing-safe-area-inset/gutter/stack-gap/section-margin` | 16/12/8/20px | **0 usos**. |

### B.5 Utilidades propias

| Utilidad | Definición | Uso |
|---|---|---|
| `.input-field` | Input completo con foco, radio y transición | **6 usos** (solo wizard). Hay ~20 inputs con clases inline equivalentes. |
| `.glass-thick` / `.glass-thin` | Fondo + blur + borde + sombra | **5 usos**. |
| `.text-display/heading/body/caption` | Escala óptica | 17 usos totales. |
| `.animate-page-in`, `slide-in-*`, `fade-in-up`, `shimmer` | Animaciones | Uso disperso. |
| `.pb-safe`, `.pt-safe`, `.hit-padding` | Safe areas / hit target | Correctas, bajo uso. |

### B.6 Materiales y motion

- `--glass-*` (light/dark), `--ease-spring`, `--ease-momentum`: bien definidos. `ease-momentum` se usa; `ease-spring` casi no.
- `prefers-reduced-motion` y `prefers-reduced-transparency`: **bien resueltos**, no tocar.

### B.7 Deuda inmediata dentro de `globals.css`

- `--color-surface: var(--color-white);` **declarado dos veces** (líneas 56–57).
- `--color-surface-container-high/-highest`, `--color-on-secondary`, `--color-on-success`, `--color-on-secondary-container`, `--color-grouped-bg-dark`, todos los `--spacing-*`, `--radius-default` y 7 de 9 alias `--font-*`: **0 usos**.
- El comentario `/* Containers (semánticos faltantes) */` contiene tokens que sí existen, pero no los que el código realmente necesita (estado, prioridad, deuda).

---

## C. Hallazgos

> Convención: “ocurrencias” = apariciones literales en `src`. “Similares” = valores que conviven y deberían converger.

### C.1 Marca: dos verdes

| # | Ubicación | Valor | Ocurrencias | Similares | Problema | Recomendación |
|---|---|---|---|---|---|---|
| C1 | `src/components/ui/date-picker.tsx:40` | `--rc-color-primary: #3D8B6E` | 1 (bloque de ~20 colores derivados) | `--color-primary: #16A34A` | El calendario tiene su propia marca. | Reemplazar por `var(--color-primary)` o, si el picker necesita un verde más oscuro por contraste, definir `--color-primary-strong` y usarlo en ambos. |
| C2 | `src/features/trabajos/pdf/types.ts:11` | `primaryColor: "#3D8B6E"` | 1 | `#16A34A` | Default del PDF con marca vieja. | Cambiar el default a `#16A34A`; el color sigue siendo configurable por presupuesto. |
| C3 | `src/components/budgets/PDFPreviewModal.tsx:92` | `accent-[#3D8B6E]` | 1 | `accent-primary` | Slider de zoom con marca vieja. | `accent-primary`. |
| C4 | `src/app/manifest.ts:12` | `theme_color: "#3D8B6E"` | 1 | `background_color: "#E8F2EB"` | PWA con marca vieja y fondo verde pálido ajeno a la paleta. | `#16A34A`; fondo `#F5F5F7` o `#F0FDF4`. |
| C5 | Glows y sombras | `rgba(61,139,110,…)` ×3, `rgba(74,140,127,…)` ×1 | 4 | `rgba(0,0,0,…)` | Halos de marca vieja mezclados con halos neutros. | Un solo `--shadow-brand-glow` basado en el verde decidido. |

**Impacto:** alto. Es la inconsistencia más visible entre pantallas y la más difícil de explicar a un usuario (“¿por qué el PDF sale de otro verde?”).

### C.2 Tipografía arbitraria

| # | Ubicación | Valor | Ocurrencias | Similares | Problema | Recomendación |
|---|---|---|---|---|---|---|
| C6 | 29 archivos | `text-[11px]` | **69** | `text-caption` (12px), `text-xs` (12px) | Tamaño “micro” usado como base de badges, labels y metadatos. No existe token. | Crear `--text-micro` (11px/1.2/600) y una utilidad `text-micro`; migrar los 69 usos. |
| C7 | 15 archivos | `text-[13px]` | **27** | `text-sm` (14px), `text-body` (14px) | Densidad intermedia usada a mano. | Decidir: o se elimina (usar `text-sm`) o se crea `--text-compact` (13px). Dado el volumen, token es defendible. |
| C8 | 7 archivos | `text-[10px]` | **12** | `text-[9px]` (10) | Dos micro-tamaños casi iguales. | Unificar en `text-[10px]`/`text-micro`; eliminar 9px salvo iconografía. |
| C9 | Varios | `text-[9px]` | **10** | `text-[10px]` | Ilegible en mobile y accesibilidad. | Subir a 10–11px. |
| C10 | Varios | `text-[12px]` | **8** | `text-xs` | Duplica exactamente `text-xs`. | `text-xs`. |
| C11 | Varios | `text-[14px]` | **6** | `text-sm` / `text-body` | Duplica `text-sm`. | `text-sm` o `text-body`. |
| C12 | Varios | `text-[15px]` | **10** | `text-base` (16px) | Tamaño huérfano. | `text-base` o `text-sm` según jerarquía. |
| C13 | Métricas | `text-[28px]` (4), `text-[32px]` (3), `text-[34px]` (2), `text-[38px]` (1), `text-2xl` (13) | **23** | `text-display` (28px) | Cinco tamaños para “número grande”. | `text-display` para 28px; `--text-metric-lg` (32px) solo si se necesita jerarquía extra. |
| C14 | `metricas-cuenta.tsx`, dashboard, agenda, payments | `text-[32px]` vs `text-2xl` vs `text-display` | — | — | La misma tarjeta métrica cambia de tamaño según pantalla. | Un componente/token de métrica. |

**Impacto:** alto. Es el foco con más ocurrencias y el que más se rompe al cambiar densidad o responsive.

### C.3 Colores de estado y prioridad

| # | Ubicación | Valor | Ocurrencias | Similares | Problema | Recomendación |
|---|---|---|---|---|---|---|
| C15 | `job-status.tsx:22-29` | `STATUS_COLORS`: `blue-500/10 + blue-600`, `amber-500/10 + amber-600`, `emerald-500/10 + emerald-600` | 3 estados | Mismos colores repetidos en `job-header.tsx:182-184` | Mapa duplicado; sin tokens. | Extraer `statusStyles` compartido y tokens `--color-status-draft/quoted/paid` + containers. |
| C16 | `job-header.tsx:180-184` | Mismas clases inline | 3 | `job-status.tsx` | Además el badge usa `px-3 py-1 text-[11px]` vs `px-4 py-2` en el selector. | Reutilizar un `<JobStatusBadge>` único. |
| C17 | `task-form.tsx:30-32` | `alta` = `red-500`, `media` = `amber-500`, `baja` = `primary` | 3 | `task-detail-panel.tsx:260-282` usa `orange-500` para `alta`; `tarea-item.tsx:78-83` usa `orange-500`/`amber-500` | **“Alta” es roja en el formulario y naranja en el detalle/listado.** | Unificar en naranja (`--color-priority-high`) o rojo; una sola fuente. |
| C18 | `tarea-item.tsx:76-83` | `fill-orange-500` / `fill-amber-500` | 2 | `text-orange-500`, `text-amber-500` | Icono lleno vs texto; no hay token. | `--color-priority-high/medium`. |
| C19 | `client-detail-pane.tsx:20-33,217-230` | `#E8F5E9`, `#2E7D32`, `#81C784`, `#4CAF50`, `#DC2626`, `#FCA5A5`, `#16A34A`, `#86EFAC` | 20 literales | `emerald-*`, `--color-success`, `--color-error` | Tercer sistema verde/rojo, ajeno a tokens. | Migrar a `success/error` + containers; borrar hex. |
| C20 | `tareas-filter.tsx` | `bg-emerald-500` junto a `bg-primary` | 1 | `--color-primary` | Dos verdes en el mismo control. | `bg-primary` o `bg-success` según semántica. |
| C21 | `text-red-500` | 11 archivos | ≥13 | `#DC2626`, `--color-error` | El mismo rojo se escribe de tres formas. | `text-error`; agregar `--color-error-strong: #DC2626` si se necesita contraste. |
| C22 | Formularios | `border-red-500` vs `text-error` | Varios | — | Borde y texto usan fuentes distintas. | `border-error`. |

**Impacto:** alto. Un cambio de estado o prioridad obliga a tocar 3–6 archivos y produce resultados distintos.

### C.4 Acento ámbar

| # | Ubicación | Valor | Ocurrencias | Similares | Problema | Recomendación |
|---|---|---|---|---|---|---|
| C23 | Varios | `bg-amber-500`, `text-amber-600/700`, `bg-amber-500/10`, `border-amber-500/20` | 35 usos raw | `--color-accent`, `--color-accent-dark` | El token existe pero casi no se usa. | Migrar a `accent`/`accent-dark` + opacidades. |
| C24 | `confirm-modal.tsx` | `bg-accent-dark` + `shadow-yellow-500/20` | 1 | `shadow-amber-*` | Sombra de otro tono que el fondo. | `shadow-accent/20` o token de sombra. |
| C25 | `confirm-modal.tsx` | `bg-error` + `shadow-red-500/20` | 1 | — | Mismo patrón, correcto en tono pero no tokenizado. | `shadow-error/20`. |

### C.5 Sombras

| # | Patrón | Ocurrencias | Problema | Recomendación |
|---|---|---|---|---|
| C26 | `shadow-[0_8px_32px_-12px_rgba(0,0,0,0.1)]` | **5** | Sombra “card elevada” repetida. | `--shadow-card`. |
| C27 | `shadow-[0_20px_40px_-16px_rgba(0,0,0,0.5)]` | **5** | Variante dark de la anterior, hardcodeada. | Incluir en el mismo token con override dark. |
| C28 | `shadow-[0_8px_32px_rgba(0,0,0,0.3)]` | **4** | Overlay/menú. | `--shadow-overlay`. |
| C29 | `shadow-[0_8px_32px_rgba(0,0,0,0.06)]` | **4** | Card sutil. | `--shadow-soft`. |
| C30 | `shadow-[0_4px_16px_rgba(0,0,0,0.02)]` | **3** | Card casi plana. | `--shadow-subtle`. |
| C31 | `shadow-[0_16px_48px_rgba(0,0,0,0.1)]` | **3** | Modal/popover. | `--shadow-modal`. |
| C32 | Glows de marca/prioridad | `rgba(61,139,110,…)` ×3, `rgba(249,115,22,…)`, `rgba(245,158,11,…)`, `rgba(74,140,127,…)` | 6 | Halos ad hoc. | `--shadow-brand-glow`, `--shadow-priority-high/medium`. |

En total: **39 utilidades `shadow-[…]`, 19 recetas únicas**, y varias son el mismo concepto con 1–2px de diferencia. También conviven `shadow-sm` (69), `shadow-lg` (23), `shadow-md` (10), `shadow-inner` (7).

### C.6 Radios

| # | Ubicación | Valor | Ocurrencias | Similares | Problema | Recomendación |
|---|---|---|---|---|---|---|
| C33 | Varios | `rounded-[12px]` | **6** | `rounded-xl` (0.75rem = 12px) | Duplica exactamente `rounded-xl`. | `rounded-xl`. |
| C34 | Varios | `rounded-[10px]` | **3** | `rounded-lg` (8px), `rounded-xl` (12px) | Medida huérfana. | `rounded-lg` o `rounded-xl`. |
| C35 | Auth / perfil / modal | `rounded-[24px]`, `rounded-[32px]`, `rounded-t-[28px]` | 3 | `rounded-2xl` (16px), `rounded-3xl` (24px) | Tres radios de “contenedor grande” sin semántica. | Tokens `--radius-card-lg`, `--radius-modal`, `--radius-sheet`. |
| C36 | `pagination-buttons.tsx`, `row.tsx` | `rounded-[12px]` vs `rounded-xl` | — | — | Mismo valor, dos formas. | Unificar. |

Distribución actual: `rounded-xl` 174, `rounded-full` 102, `rounded-lg` 47, `rounded-2xl` 31, `rounded-3xl` 5, `rounded-md` 6, `rounded-sm` 1. La escala de Tailwind está bien usada; el problema son los 13 arbitrarios.

### C.7 Tokens de color puenteados

| # | Patrón | Ocurrencias | Problema | Recomendación |
|---|---|---|---|---|
| C37 | `bg-primary text-white` | **26** | Ignora `--color-on-primary` (7 usos). En dark, `on-primary` es `green-50`, no blanco puro. | `bg-primary text-on-primary`. |
| C38 | `text-white` en general | 53 en 29 archivos | Muchos son sobre `bg-error`/`bg-primary`; deberían ser `on-error`/`on-primary`. | Auditar caso por caso; no reemplazar ciegamente. |
| C39 | Opacidades de borde | `border-outline-variant/10`, `/20`, `/25` | Muchas variantes del mismo borde. | Definir 2–3 niveles (`/10`, `/20`) o tokens `--border-subtle/strong`. |

### C.8 Layout, contenedores y z-index

| # | Ubicación | Valor | Ocurrencias | Problema | Recomendación |
|---|---|---|---|---|---|
| C40 | Páginas dashboard | `max-w-[1400px]` | 7 archivos (incl. skeletons) | Ancho de app repetido. | `--container-app: 1400px` o clase `.page-container`. |
| C41 | `top-nav.tsx` | `max-w-[1600px]` | 1 | La nav es más ancha que el contenido. Puede ser intencional, pero no está documentado. | Confirmar y, si se mantiene, token `--container-nav`. |
| C42 | `client-detail-pane.tsx` | `max-w-[1200px]` | 1 | Tercer ancho. | Alinear a 1400px o justificar. |
| C43 | `master-detail.tsx`, skeleton | `w-[360px]` | 2 | Ancho de lista duplicado. | `--sidebar-list-width`. |
| C44 | `trabajo-detail.tsx`, skeleton | `w-[260px]`/`w-[300px]` | 2+ | Columna lateral duplicada. | `--detail-aside-width`. |
| C45 | Paddings | `px-4/5/8/10/12/16`, `pt-10/12/14/16/24/28` | Muchos | Sin escala de página. | Definir `.page-shell` con padding responsive. |
| C46 | z-index | `z-50` (nav/menús), `z-[60]` (overlay), `z-[100]` (modal), `z-[110]` (select), `z-[9999]` (lightbox), `z-[-1]` (aurora) | 6 niveles | Números mágicos; `emit-pdf-dialog` usa `z-50` siendo modal. | Escala `--z-nav/overlay/modal/popover/lightbox`. |
| C47 | `modal.tsx` | `rounded-t-[28px]` | 1 | Radio de sheet sin token. | `--radius-sheet`. |

### C.9 Inputs y componentes duplicados

| # | Ubicación | Hallazgo | Problema | Recomendación |
|---|---|---|---|---|
| C48 | `.input-field` (6 usos) vs ~20 inputs inline | Clases `w-full bg-on-surface/5 border border-outline-variant/20 px-4 py-3 …` repetidas | La utilidad existe y no se usa. | Migrar los inputs inline a `.input-field`; ajustar la utilidad si falta algún caso. |
| C49 | `row.tsx`, `toggle.tsx`, `account-section.tsx` | Iconos `36px`/`rounded-[12px]` vs `32px`/`rounded-xl` | Filas de ajustes con dos métricas. | Unificar a 32/36 con token `--icon-tile-size`. |
| C50 | `job-status.tsx` vs `job-header.tsx` | Mapa de estados duplicado + padding distinto | Ya cubierto en C15/C16. | Componente único. |
| C51 | `payments-dashboard.tsx` | `bg-primary/10 dark:bg-primary/5 bg-surface/80` | Dos `background-color` en el mismo elemento; una gana según orden. | Dejar solo `bg-surface/80` + acento en borde/icono. |
| C52 | `preferences-section.tsx` | Receta de sombra de card repetida | Duplica C26/C29. | `--shadow-card`. |

### C.10 PDF y datos dinámicos

| # | Ubicación | Hallazgo | Problema | Recomendación |
|---|---|---|---|---|
| C53 | `PDFPreviewModal.tsx`, `features/trabajos/pdf/**` | Colores derivados de la marca del presupuesto | **No es hardcode a centralizar**: es data dinámica. | Mantener; solo corregir defaults legacy (C1–C4). |
| C54 | `manifest.ts` | `background_color`/`theme_color` | Branding PWA. | Alinear con tokens (C4). |

### C.11 Tokens muertos o contradictorios

| # | Token | Uso | Acción |
|---|---|---|---|
| C55 | `--color-surface-container-high`, `-highest` | 0 | Borrar o usar. |
| C56 | `--color-on-secondary`, `--color-on-success`, `--color-on-secondary-container` | 0 | Borrar. |
| C57 | `--color-grouped-bg-dark` | 0 | Borrar. |
| C58 | `--spacing-*` (4 tokens) | 0 | Borrar; Tailwind ya cubre. |
| C59 | `--radius-default` | 0 | Borrar. |
| C60 | 7 alias `--font-*` | 0–1 uso | Borrar; dejar `--font-sans` y `--font-mono` reales. |
| C61 | `--color-surface` duplicado | — | Eliminar la línea repetida. |

---

## D. Oportunidades de centralización

> Criterio: solo se propone un token si tiene **≥3 usos** o un rol semántico claro que hoy se repite en ≥2 archivos. No se propone tokenizar valores únicos.

### D.1 Tokens recomendados (con justificación)

| Token propuesto | Valor | Reemplaza | Justificación |
|---|---|---|---|
| `--text-micro` + `text-micro` | 11px / 1.2 / 600 | 69 usos de `text-[11px]` | El tamaño más usado del proyecto. |
| `--text-compact` + `text-compact` | 13px / 1.4 / 400 | 27 usos de `text-[13px]` | Segundo más usado; densidad propia. |
| `--text-metric-lg` | 32px / 1.1 / 600 | `text-[32px]`, `text-[34px]` | Métricas de cuenta/pagos. |
| `--color-status-draft` / `-container` | `blue-600` / `blue-500/10` | 2 mapas duplicados | Estado de trabajo. |
| `--color-status-quoted` / `-container` | `amber-600` / `amber-500/10` | ídem | Estado de trabajo. |
| `--color-status-paid` / `-container` | `emerald-600` / `emerald-500/10` | ídem | Estado de trabajo. |
| `--color-priority-high` | `orange-500` (decidir) | `red-500` vs `orange-500` | Unifica la contradicción C17. |
| `--color-priority-medium` | `amber-500` | `amber-500` | Prioridad media. |
| `--color-debt` | `#DC2626` | Hex en `client-detail-pane` | Deuda vencida. |
| `--color-balance` | `#16A34A` | Hex en `client-detail-pane` | Saldo a favor. |
| `--shadow-card` | `0 8px 32px -12px rgba(0,0,0,.1)` + dark | 5+5 usos | Sombra principal. |
| `--shadow-soft` | `0 8px 32px rgba(0,0,0,.06)` + dark | 4+4 | Card sutil. |
| `--shadow-overlay` | `0 8px 32px rgba(0,0,0,.3)` | 4 | Menús/overlays. |
| `--shadow-modal` | `0 16px 48px rgba(0,0,0,.1)` | 3 | Modales. |
| `--shadow-brand-glow` | `0 0 16px rgba(<primary>,.4)` | 4 glows legacy | Halos de marca. |
| `--radius-card` | 12px | `rounded-[12px]` (6) | Cards/botones. |
| `--radius-sheet` | 28px | `rounded-t-[28px]` | Bottom sheet. |
| `--container-app` | 1400px | 7 archivos | Ancho de app. |
| `--sidebar-list-width` | 360px | 2 archivos | Master-detail. |
| `--detail-aside-width` | 260/300px | 2 archivos | Detalle de trabajo. |
| `--z-nav/overlay/modal/popover/lightbox` | 50/60/100/110/9999 | 6 niveles | Orden explícito. |

### D.2 Centralización por componente, no por token

| Oportunidad | Archivos | Acción |
|---|---|---|
| Badge de estado de trabajo | `job-status.tsx`, `job-header.tsx`, `job-list` | Extraer `<JobStatusBadge>` y un `statusStyles` único. |
| Indicador de prioridad | `task-form.tsx`, `task-detail-panel.tsx`, `tarea-item.tsx` | Extraer `<PriorityBadge>` / `priorityStyles`. |
| Input de formulario | ~20 ubicaciones + `.input-field` | Migrar a `.input-field`; agregar variantes (`input-field-sm`) si hace falta. |
| Tarjeta de métrica | dashboard, agenda, `metricas-cuenta`, `payments-dashboard`, `job-summary-cards` | Un `<MetricCard>` con tamaño `md/lg`. |
| Card + sombra | perfil, preferencias, cuentas, tareas | `--shadow-card` + `rounded-2xl`. |
| Contenedor de página | 7+ páginas | `.page-shell` (max-width + padding responsive). |
| Fila de ajustes | `row.tsx`, `toggle.tsx`, `account-section.tsx` | Un `--icon-tile-size` y un radio. |
| Glow de marca | task detail, payments, toggle | `--shadow-brand-glow`. |

### D.3 Qué **no** centralizar

- Colores del PDF derivados de la marca del presupuesto: son datos, no diseño.
- Constantes de negocio (estados, prioridades como strings, montos): no son tokens.
- Escala estándar de Tailwind (`p-4`, `h-10`, `text-sm`): ya está centralizada; solo corregir los arbitrarios que la duplican.
- Valores únicos de una sola pantalla (p. ej. `text-[38px]` si solo aparece una vez): no justifican token.

---

## E. Inconsistencias

| # | Inconsistencia | Evidencia | Severidad |
|---|---|---|---|
| E1 | Verde de marca | `#3D8B6E` vs `#16A34A` | **Crítica** |
| E2 | “Alta” prioridad | rojo en `task-form`, naranja en `task-detail-panel`/`tarea-item` | **Crítica** |
| E3 | Verdes de estado | `emerald-*` vs `#4CAF50/#2E7D32` vs `success` | **Alta** |
| E4 | Rojos de error/deuda | `red-500` vs `#DC2626` vs `error` | **Alta** |
| E5 | Badge de estado | `px-3 py-1 text-[11px]` vs `px-4 py-2` | Media |
| E6 | Métricas | 28/32/34/38px y `text-2xl` | Alta |
| E7 | Ancho de página | 1400 / 1600 / 1200px | Media |
| E8 | Radios de contenedor | 24 / 28 / 32px | Media |
| E9 | z-index | 50 / 60 / 100 / 110 / 9999 | Media |
| E10 | Inputs | `.input-field` vs clases inline | Alta |
| E11 | Texto sobre primario | `text-white` (26) vs `text-on-primary` (7) | Media |
| E12 | Fondos de payment card | `bg-primary/10` + `bg-surface/80` | Baja (bug visual) |
| E13 | Sombras de confirmación | `bg-accent-dark` + `shadow-yellow-500/20` | Baja |
| E14 | Iconos de fila | 32px/`rounded-xl` vs 36px/`rounded-[12px]` | Baja |
| E15 | Tokens muertos | 20+ tokens con 0 uso | Baja (deuda) |

---

## F. Plan de corrección priorizado

### Fase 0 — Decisión de marca (bloqueante, 0 código)

1. **Elegir el verde único.** Recomendación: `#16A34A` (token actual). Si el PDF necesita más contraste en impresión, definir `--color-primary-print` y usarlo solo ahí.
2. **Decidir “alta”**: naranja (más coherente con “media” ámbar) o rojo (más urgente). Una sola respuesta.
3. **Decidir tamaños micro**: ¿11px y 13px son parte de la escala, o se colapsan a 12/14? Dado el volumen, recomendamos conservarlos como `text-micro` y `text-compact`.

> Sin estas tres decisiones, cualquier migración crea deuda nueva.

### Fase 1 — Consistencia crítica (impacto visual inmediato)

| Orden | Acción | Archivos | Riesgo |
|---|---|---|---|
| 1.1 | Reemplazar `#3D8B6E` por el verde decidido | `date-picker.tsx`, `pdf/types.ts`, `PDFPreviewModal.tsx`, `manifest.ts` | Bajo; revisar contraste del calendario. |
| 1.2 | Unificar prioridad “alta” | `task-form.tsx`, `task-detail-panel.tsx`, `tarea-item.tsx` | Bajo. |
| 1.3 | Unificar badge de estado | `job-status.tsx`, `job-header.tsx` | Bajo; elimina duplicación. |
| 1.4 | Corregir payment card | `payments-dashboard.tsx` | Bajo. |
| 1.5 | Unificar rojos de error/deuda | `client-detail-pane.tsx` + formularios | Medio; validar contraste en dark. |

### Fase 2 — Duplicación generalizada (mayor volumen)

| Orden | Acción | Alcance | Nota |
|---|---|---|---|
| 2.1 | Crear `text-micro` y migrar `text-[11px]` | 29 archivos, 69 usos | Hacer en un solo commit mecánico. |
| 2.2 | Crear `text-compact` y migrar `text-[13px]` | 15 archivos, 27 usos | ídem. |
| 2.3 | Colapsar `text-[12px]`→`text-xs`, `text-[14px]`→`text-sm`, `text-[15px]`→`text-base` | ~24 usos | Revisar jerarquía visual. |
| 2.4 | Migrar inputs a `.input-field` | ~20 ubicaciones | Revisar tamaños y textareas. |
| 2.5 | Tokens de sombra y migración | 39 usos | Empezar por las 6 recetas de ≥3 usos. |
| 2.6 | `bg-primary text-white` → `text-on-primary` | 26 usos | No tocar `text-white` sobre `bg-error` sin revisar. |

### Fase 3 — Semántica faltante

| Orden | Acción |
|---|---|
| 3.1 | Tokens de estado (`draft/quoted/paid`) + containers. |
| 3.2 | Tokens de prioridad (`high/medium/low`). |
| 3.3 | Tokens de deuda/saldo. |
| 3.4 | Tokens de layout (`container-app`, `sidebar-list-width`, `detail-aside-width`). |
| 3.5 | Escala z-index. |
| 3.6 | Radios semánticos (`card`, `modal`, `sheet`). |

### Fase 4 — Refinamientos menores y limpieza

| Orden | Acción |
|---|---|
| 4.1 | Unificar iconos de fila (32/36px). |
| 4.2 | Sombra de confirm-modal según fondo. |
| 4.3 | Tokens de métrica (`text-display` vs `metric-lg`). |
| 4.4 | Borrar tokens muertos y el `--color-surface` duplicado. |
| 4.5 | Evaluar si los alias `--font-*` se eliminan o se implementan de verdad. |
| 4.6 | Documentar el sistema en `docs/` (hoy no existe documentación de diseño). |

### Métrica de éxito sugerida

| Indicador | Hoy | Objetivo |
|---|---|---|
| Usos de `text-[…px]` | 155 | ≤ 10 (solo casos únicos) |
| Usos de `shadow-[…]` | 39 | ≤ 5 |
| Usos de paleta Tailwind cruda | ≥110 | ≤ 20 (solo data viz/PDF) |
| Hex fuera de `globals.css` | 44 | ≤ 5 (solo defaults de PDF) |
| `bg-primary text-white` | 26 | 0 |
| Tokens con 0 uso | 20+ | 0 |
| Verdes de marca | 2 | 1 |

---

## Nota final sobre el estado del repo

- `src/features/agenda/**` ya no existe; no se cita.
- `src/app/(dashboard)/dashboard-content.tsx` importa `./components/visits-list`, que no está en el árbol. **El build probablemente está roto ahora mismo**, independientemente de esta auditoría.
- Hay 95 borrados, 38 modificaciones y 2 untracked. Cualquier migración de tokens conviene hacerla **después** de estabilizar la reorganización de carpetas, o se duplicará el trabajo.

---

**No se modificó código.** Este documento es el único archivo agregado. Si se aprueba el plan, el siguiente paso recomendado es la Fase 0 (tres decisiones) y luego un PR mecánico de Fase 1.1–1.4, que es el de mejor relación impacto/riesgo.

*No se verificó el render visual en dark mode ni el contraste real de los hex legacy; tampoco se ejecutó build/lint. El conteo es estático y conservador, y el repo estaba en movimiento durante la auditoría.*
