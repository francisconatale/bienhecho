# Auditoría y Plan de Unificación: Modales, Formularios y Design System

Documento técnico con los hallazgos observados en `src/` y el plan concreto para completar la unificación del design system sobre `Bien Hecho`.

---

## 1. Estado actual (lo que ya quedó unificado)

- **Tokens globales (`src/app/globals.css`)**:
  - Colores semánticos completos (`primary`, `on-primary`, `error`, `on-error`, `error-dark`, `warning`, `warning-container`, `on-warning-container`, `info`, `info-container`, `on-info-container`, `success-container`, `on-success-container`) en claro y oscuro.
  - Elevaciones semánticas (`shadow-control`, `shadow-card`, `shadow-card-hover`, `shadow-panel`, `shadow-sheet`, `shadow-primary-glow`).
  - Variables globales de interacción (`--press-scale`, `--press-scale-subtle`, `--press-duration`, `--press-ease`, `--tap-surface`, `--hover-surface`, `--tap-opacity`, `--focus-ring-width`, `--focus-ring-color`, `--disabled-opacity`) y utilidades (`tap-press`, `tap-press-subtle`, `tap-surface`, `hover-surface`, `tap-opacity`, `focus-ring`, `hit-padding`).
  - Base táctil global (`touch-action: manipulation`, `-webkit-tap-highlight-color: transparent`).
- **Primitivos en `src/components/ui/`**:
  - `Button` (`button.tsx`), `Input` y `SearchInput` (`input.tsx`), `Textarea` (`textarea.tsx`), `Select` (`select.tsx`), `FormField` (`form-field.tsx`), `Modal` con prop `size` (`modal.tsx`), `Row`, `SectionLabel` y `Toggle`.
- **Modales P0 ya corregidos**:
  - `confirm-modal.tsx`: usa `<Button>` y `Modal.footer`.
  - `emit-pdf-dialog.tsx`: migrado de overlay manual `z-50` a `<Modal position="center" size="sm">` + `<Button>`.
  - `cobro-form.tsx`: eliminado el doble header/card/botón `X` interno; migrado a `FormField`, `Input`, `Select` y `Button`.
  - `material-form.tsx` y `material-item.tsx`: eliminado el hack de márgenes negativos; edición de material unificada en `<Modal title="Editar Material">` con `await updateMaterial(...)` y error inline.
  - `PDFPreviewModal.tsx`: migrado a `Modal` `size="lg"` + `footer` con `<Button>`.
- **Documentación y tests base**:
  - `DESIGN.md` y `.impeccable/design.json` generados.
  - `src/components/ui/design-system.test.ts` (5 tests) y `src/components/ui/primitives.test.tsx` (5 tests) pasando junto con `get-back-url.test.ts` (6 tests).

---

## 2. Hallazgos pendientes de la auditoría

### A. Modales, overlays y bugs críticos (P0)
1. **Edición de cliente rota en mobile (`src/features/clientes/components/client-detail-pane.tsx:163-183`)**:
   - Al activar edición desde el menú de `NavBar` en mobile (`clientes/[id]/page.tsx:100-106`), los botones `Cancelar` y `Guardar` tienen `hidden md:flex`, dejando al usuario mobile sin forma de guardar ni cancelar.
   - `email` tiene `aria-describedby="client-email-error"` (`:121`), pero nunca renderiza el `<p id="client-email-error">` para `errors.email`.
   - `use-client-form.ts:79-80` tiene `catch (error) {}` vacío que traga errores al guardar.
2. **Overlays mobile sin semántica ni Escape (`src/features/trabajos/components/trabajo-detail.tsx:406-432`)**:
   - Los dos overlays mobile (`selectedTaskId` y `viewParam`) usan `fixed inset-0 z-[60]` sin `role="dialog"`, `aria-modal="true"` ni cierre con tecla `Escape`.
   - El overlay de `viewParam` (`:418`) aplica `pt-4 px-4 pb-8` envolviendo a `<NavBar>`, desalineando la barra superior sticky respecto al resto de la app.

### B. Formularios, botones, inputs y labels (P1)
1. **Botones crudos en lugar de `<Button>`**:
   - Variantes inconsistentes en `client-form.tsx`, `task-form.tsx`, `photo-upload.tsx`, `ajuste-manual-form.tsx`, `change-password-modal.tsx`, `client-detail-pane.tsx`, `job-header.tsx`, `nuevo-trabajo-wizard.tsx` y auth forms (`rounded-full` vs `rounded-xl` vs `rounded-2xl`, `py-2` vs `py-2.5` vs `py-3` vs `py-4`, spinners CSS vs `Loader2`, faltantes `type="button"`).
2. **Inputs, textareas y selects divergentes (y riesgo de zoom en iOS)**:
   - `change-password-modal.tsx:97-133`, `ajuste-manual-form.tsx:125-158`, `photo-upload.tsx:104-111`, `client-detail-pane.tsx:121-129`, `login-form.tsx` y `register-form.tsx` usan `<input>`, `<textarea>` o `<select>` con `text-sm` (< 16px, lo que dispara auto-zoom en iOS Safari) y estilos ad-hoc en vez de `<Input>`, `<Textarea>` y `<Select>`.
   - Los steps de `trabajos/nuevo/components/step-*.tsx` usan `.input-field` manual en vez de `<Input>` y `<Textarea>`.
3. **7 estilos distintos de labels y falta de asociación accesible**:
   - Conviven `text-[11px] font-bold text-on-surface-variant/50` (`/40`, `/60`), `text-xs font-bold`, `text-sm font-semibold`, etc., la mayoría sin `htmlFor`/`id`.
   - `photo-upload.tsx` y `ajuste-manual-form.tsx` no tienen `<label>` visible ni `aria-label` / `type="button"` en sus botones `X` de cierre.

### C. Validación, errores y consistencia de modales inline (P2)
1. **`catch` vacíos o errores sin feedback en UI**:
   - `use-client-form.ts:79-80`, `use-nuevo-trabajo.ts:78-79`, `ajuste-manual-form.tsx:39-49` no muestran error inline si falla la acción.
2. **Cards inline con comportamiento de modal**:
   - `ajuste-manual-form.tsx` solo escucha `Escape` dentro de `<input>`/`<select>`, nunca en el paso 2 de confirmación (`:66-108`).
   - `photo-upload.tsx` no cierra con `Escape`.

---

## 3. Plan de ejecución (qué arreglar y en qué orden)

### Paso 1 — P0: Arreglar edición móvil y overlays de detalle
- [x] **`src/features/clientes/components/use-client-form.ts`**: agregar `submitError: string | null`, poblarlo en el `catch` y retornarlo desde el hook.
- [x] **`src/features/clientes/components/client-detail-pane.tsx`**:
  - Mostrar `submitError` (`role="alert"`) y errores de `email`, `telefono` y `direccion`.
  - Cambiar inputs inline a `text-base` (evitar auto-zoom iOS).
  - Agregar barra de acciones visible en mobile (`flex md:hidden gap-2 pt-3`) con `<Button>` Cancelar / Guardar cuando `isEditing === true`, y migrar botones desktop a `<Button>`.
- [x] **`src/features/trabajos/components/trabajo-detail.tsx`**:
  - Agregar `role="dialog"` y `aria-modal="true"` a los overlays mobile (`selectedTaskId` y `viewParam`), más `useEffect` para cerrar con `Escape`.
  - Quitar `pt-4 px-4 pb-8` del contenedor externo de `viewParam` y mover `px-4 pt-2 pb-8` a un wrapper debajo de `<NavBar>`.

### Paso 2 — P1: Unificar modales y formularios con `FormField`, `Input`, `Textarea`, `Select` y `Button`
- [x] **`src/features/perfil/components/change-password-modal.tsx`**: migrar los 3 inputs a `<FormField>` + `<Input>` (`text-base`), y usar `<Button>` (`Cancelar` + `Actualizar contraseña` con `isLoading`, y `Listo`).
- [x] **`src/features/clientes/components/client-form.tsx`**: migrar labels/errores a `<FormField>` (con `useId()`), botones a `<Button>` y mostrar `submitError`.
- [x] **`src/app/(dashboard)/trabajos/[id]/components/task-form.tsx`**: migrar a `<FormField>`, `<Input>`, `<Textarea>` y `<Button>`, capturando errores inline.
- [x] **`src/app/(dashboard)/trabajos/[id]/components/photo-upload.tsx`**: agregar `type="button"` y `aria-label="Cerrar"` al botón `X`, cierre con `Escape`, `<FormField>`, `<Textarea>` y `<Button>`.
- [x] **`src/features/clientes/components/ajuste-manual-form.tsx`**: agregar `type="button"` y `aria-label="Cerrar"` a los botones `X`, listener global `Escape` (paso 1 y paso 2), `<FormField>`, `<Input>`, `<Select>`, `<Button>` y error inline en `catch`.
- [x] **`src/app/(dashboard)/trabajos/nuevo/components/` (`step-titulo.tsx`, `step-direccion.tsx`, `step-presupuesto.tsx`, `step-fechas.tsx`, `use-nuevo-trabajo.ts`, `nuevo-trabajo-wizard.tsx`)**: migrar inputs/textareas a `<FormField>`, `<Input>` y `<Textarea>`, y mostrar `submitError` en `nuevo-trabajo-wizard.tsx` cuando falle el envío.
- [x] **Auth y Perfil (`login-form.tsx`, `register-form.tsx`, `recover-password-form.tsx`, `update-password-form.tsx`, `profile-form.tsx`)**: alinear tamaño de fuente a `text-base` (sin zoom iOS), unificar `Select` en `register-form.tsx`, `FormField` y `Button`.

### Paso 3 — Documentación (`DESIGN.md`) y Pruebas
- [x] **`DESIGN.md` & `.impeccable/design.json`**: documentar las reglas de **Modales y Overlays** (`position="auto"` vs `"center"`, `size`, uso obligatorio de `footer`, prohibición de doble chrome) y **Formularios** (`FormField`, `Input`, `Textarea`, `Select`, `Button`, `16px` mínimo en inputs, orden `Cancelar` / `Confirmar`).
- [x] **`src/components/ui/primitives.test.tsx`**: sumar pruebas para `Textarea`, `Select` y `FormField` (labels, `htmlFor`, `error` con `role="alert"`).
- [x] **`src/components/ui/design-system.test.ts`**: agregar guardas opcionales contra `<select` crudos o `.input-field` duplicado una vez migrados los steps.
- [x] **Verificación final**: correr `npx tsc --noEmit`, `npm test` y `npm run build` (con `next dev` detenido para evitar colisión en `.next/`).
