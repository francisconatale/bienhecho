---
name: Bien Hecho
description: Minimalist sage-neutral workspace for tradespeople and service pros to manage jobs, clients, and quotes.
colors:
  primary: "#30A46C"
  primary-dark: "#2B9A66"
  primary-container: "#E6F6EB"
  on-primary: "#FFFFFF"
  on-primary-container: "#218358"
  background: "#EEF2EF"
  surface: "#FFFFFF"
  surface-container: "#EEF2EF"
  surface-container-high: "#E4EBE6"
  surface-container-highest: "#D2DDD6"
  surface-variant: "#F4F7F5"
  on-background: "#18201B"
  on-surface: "#18201B"
  on-surface-variant: "#5A665E"
  outline: "#D2DDD6"
  outline-variant: "#B8C7BD"
  error: "#C23B32"
  error-dark: "#A63028"
  error-container: "#FEE2E2"
  on-error-container: "#991B1B"
  warning: "#B7791F"
  warning-container: "#FEF3C7"
  on-warning-container: "#B45309"
  info: "#3B82F6"
  info-container: "#DBEAFE"
  on-info-container: "#1D4ED8"
typography:
  display:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  heading:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "0em"
  caption:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: "0.02em"
rounded:
  default: "4px"
  lg: "8px"
  xl: "12px"
  card: "16px"
  sheet: "28px"
  pill: "9999px"
spacing:
  stack-gap: "8px"
  gutter: "12px"
  safe-area-inset: "16px"
  section-margin: "20px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.xl}"
    padding: "10px 16px"
  button-primary-hover:
    backgroundColor: "{colors.primary-dark}"
  button-secondary:
    backgroundColor: "rgba(24, 32, 27, 0.05)"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.xl}"
    padding: "10px 16px"
  button-danger:
    backgroundColor: "{colors.error}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.xl}"
    padding: "10px 16px"
  input-field:
    backgroundColor: "rgba(24, 32, 27, 0.05)"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.xl}"
    padding: "12px 16px"
    height: "48px"
  card-surface:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.card}"
    padding: "16px"
---

# Design System: Bien Hecho

## Overview
**Creative North Star: "The Workshop Ledger"**

Bien Hecho is designed as a calm, tactile, and precise digital ledger for tradespeople and service professionals managing jobs, clients, materials, and quotes. Instead of loud SaaS gradients or decorative chrome, the interface pairs a soft sage-tinted canvas with crisp white work surfaces so numbers, client details, and job statuses remain effortless to scan in both office and field lighting.

Every interaction favors physical clarity and restraint: generous touch targets (48px minimum on inputs and list rows), tabular numerals for financial figures, and subtle tonal elevation that separates interactive cards from the grouped background without heavy borders.

**Key Characteristics:**
- Sage-neutral grouped canvas (`#EEF2EF` light, `#1E1E24` dark) paired with clean card surfaces.
- Single focused brand accent (`Radix Green 9`) reserved for primary actions, active navigation, and completion states.
- Compact, optical Inter type scale with tabular figures for prices and totals.
- Mobile-first list and bottom-sheet ergonomics that expand cleanly into multi-column desktop grids.

## Colors
A calm sage-neutral foundation anchored by a single functional green accent and semantic status containers.

### Primary
- **Workshop Green** (`#30A46C` / `var(--green-9)`): Primary CTAs, active toggles, completion checkboxes, and focus indicators.
- **Workshop Green Deep** (`#2B9A66` / `var(--green-10)`): Hover and pressed states for primary actions.
- **Mint Container** (`#E6F6EB` / `var(--green-3)`): Soft tinted badges, avatar initials, and completed status pills paired with `#218358` (`var(--green-11)`).

### Neutral
- **Sage Canvas** (`#EEF2EF` light / `#1E1E24` dark): Outer grouped workspace background.
- **Paper White** (`#FFFFFF` light / `#282830` dark): Primary elevated card, modal, and input surface.
- **Ink Slate** (`#18201B` light / `#F4F4F6` dark): High-contrast primary copy and numerical totals.
- **Muted Sage** (`#5A665E` light / `#B4B2BC` dark): Secondary metadata, timestamps, and helper labels.
- **Hairline Sage** (`#D2DDD6` light / `#52505A` dark): Subtle dividers and input outlines.

### Semantic Status
- **Ledger Red** (`#C23B32` light / `#EF4444` dark): Destructive actions, validation errors, and error containers.
- **Estimate Amber** (`#B7791F` light / `#FBBF24` dark): Pending quotes (`presupuestado`) and manual adjustment warnings.
- **Draft Blue** (`#3B82F6` light / `#60A5FA` dark): Draft jobs (`borrador`) and informational states.

### Named Rules
**The Single-Accent Rule.** Reserve brand green strictly for primary actions, active states, and completed statuses; never use raw Tailwind palette utilities (`bg-emerald-500`, `bg-red-500`, `bg-amber-100`) outside semantic tokens.

## Typography
**Display / Body / Mono Fonts:** Inter (`--font-inter`) across all roles, configured for high legibility on compact mobile viewports and financial tables.

### Hierarchy
- **Display** (`600`, `1.75rem`, line-height `1.2`, tracking `-0.02em`): Page titles and prominent task/job headers.
- **Heading** (`600`, `1.125rem`, line-height `1.2`, tracking `-0.01em`): Modal titles, section headers, and detail panes.
- **Body** (`400`, `0.875rem`, line-height `1.4`, tracking `0em`): Primary descriptions, list items, and form copy (`1rem` inside inputs to prevent mobile iOS zoom).
- **Caption** (`500`, `0.75rem`, line-height `1.3`, tracking `0.02em`): Metadata, section labels, and status pills.

## Layout
Mobile-first single-column flows inside a centered `max-w-[1200px]` workspace container, expanding at `md` (`768px`) and `lg` (`1024px`) into 2–3 column card grids or sticky summary sidebars.
- **Shell:** Persistent left sidebar on desktop (`md+`) and floating bottom navigation bar on mobile (`pb-safe`).
- **Rhythm:** `8px` stack gap between tightly coupled items, `12px` gutter between grid cards, `16px` safe-area inset, and `20px` section margin.

## Elevation & Depth
Elevation uses soft, low-opacity ambient shadows paired with subtle surface shifts rather than thick borders.

**Shadow Vocabulary:**
- **Control (`shadow-control`):** `0 1px 2px rgba(0, 0, 0, 0.03)` light / `0 1px 2px rgba(0, 0, 0, 0.2)` dark — Sidebar brand/action pills and compact controls.
- **Card (`shadow-card`):** `0 2px 12px rgba(0, 0, 0, 0.04)` light / `0 2px 12px rgba(0, 0, 0, 0.25)` dark — Default list items, search bars, and grouped cards.
- **Card Hover (`shadow-card-hover`):** `0 6px 20px rgba(0, 0, 0, 0.07)` light / `0 8px 24px rgba(0, 0, 0, 0.35)` dark — Interactive desktop cards on pointer hover.
- **Panel (`shadow-panel`):** `0 8px 32px rgba(0, 0, 0, 0.06)` light / `0 8px 32px rgba(0, 0, 0, 0.3)` dark — Sticky summary panels, dashboards, and dialogs.
- **Sheet (`shadow-sheet`):** `0 8px 32px -12px rgba(0, 0, 0, 0.1)` light / `0 20px 40px -16px rgba(0, 0, 0, 0.5)` dark — Settings sections and grouped option sheets.
- **Primary Glow (`shadow-primary-glow`):** `0 4px 12px color-mix(in srgb, var(--green-9) 30%, transparent)` — Active toggles and primary confirmation CTAs.

**The Glass Restraint Rule.** Reserve `glass-thick` and `glass-thin` exclusively for floating overlays, sticky headers, and dialogs—never apply backdrop blur to static list cards.

## Shapes
- **Inputs & Buttons:** Moderately rounded (`12px` radius) for tactile clarity.
- **Cards & Search Bars:** Softly rounded (`16px` radius) to group related job and client information.
- **Bottom Sheets & Dialogs:** Generous (`28px` top radius on mobile sheets, `24px` on desktop modals).
- **Status Pills & Toggles:** Full pill (`9999px` radius).

## Components
- **Button (`src/components/ui/button.tsx`):** Variants `primary`, `secondary`, `outline`, `ghost`, and `danger`; sizes `sm`, `md`, `lg`, and `icon`. Includes `tap-press`, `focus-ring`, and inline loading spinner.
- **Input, Textarea, Select & FormField (`src/components/ui/input.tsx`, `textarea.tsx`, `select.tsx`, `form-field.tsx`):** `48px` minimum height on inputs/selects (`96px` on textareas), `16px` (`text-base`) font size to prevent iOS Safari auto-zoom, subtle `on-surface/5` fill, `error` prop for semantic red validation rings, `SearchInput` with leading icon and `shadow-card` elevation, and `FormField` unifying label (`htmlFor`/`id`), hint, and `role="alert"` error messaging.
- **Modal (`src/components/ui/modal.tsx`):** React Aria `Dialog` + `ModalOverlay` with `position="auto"` (draggable mobile bottom sheet + desktop dialog for forms) or `position="center"` (confirmations and previews), `size` (`sm | md | lg`), and dedicated `footer` slot for action buttons. Never nest custom modal chrome or negative-margin footers inside `Modal`.
- **Row, SectionLabel & Toggle (`src/components/ui/row.tsx`, `section-label.tsx`, `toggle.tsx`):** Grouped settings rows (`nav`, `toggle`, `destructive`) with `56px` touch height and accessible `role="switch"` toggle.
- **Grouped List (`ios-list` / `ios-list-item`) & Detail Rows (`DataTable`, `MaterialItem`, `TaskItem`):** Mobile-native divided surface lists that transform into responsive grid cards on `md+`.
- **Shared Surface Primitives (`surface-card`, `surface-section`, `surface-glass`, `surface-tint`, `--border-hairline`, `--border-subtle`, `--border-control`):** Use `surface-card` (`--radius-card` + `--color-surface` + `--elevation-card`) on card grids and their skeletons, `surface-section` (`--radius-xl` + `surface/80` + `--border-subtle` + `--elevation-control`) on `DataTable`, summary cards, and their skeletons, and `surface-glass` (`--surface-glass-bg` + `blur(24px)` + `--border-subtle`) on glass auth/wizard/summary panels.
- **Layout, Controls & Type Scale Utilities:** Use `container-page` (`--container-page: 1200px`), `container-wide` (`--container-wide: 1400px`), `container-detail` (`--container-detail: 900px`), `touch-target` (`--touch-target: 44px`), `control-height` (`--control-height: 48px`), `text-label` (`11px`), `text-body-sm` (`13px`), and `text-row-title` (`15px`).

## Interaction & Tap Physics
- **The Clients Tap Parity Rule:** Every list row and detail-section item (`Clients`, `Trabajos`, `Materiales`, `Tareas`, `DataTable` rows, settings `Row`) MUST deliver the exact same mobile tap feel as `Clients`: use `tap-surface` (`--tap-surface` background highlight on `:active` / `data-pressed`) with zero mobile scale-bounce on full rows, and gate pointer hover highlights behind `md:` (`md:hover-surface`, `md:hover:bg-primary/5`, or `md:hover:shadow-card-hover md:tap-press-subtle` on desktop cards).
- **Controls & Icon Triggers:** Buttons, compact pills, and icon actions use `tap-press` (`--press-scale: 0.96`, `150ms` `--ease-spring`); iOS-style text nav actions use `tap-opacity` (`--tap-opacity: 0.5`).
- **Base Touch & Focus:** `globals.css` enforces `touch-action: manipulation`, `-webkit-tap-highlight-color: transparent`, and `focus-ring` (`--focus-ring-width: 2px`, `--focus-ring-color`).

## Do's and Don'ts

### Do:
- **Do** use semantic color tokens (`bg-error`, `text-error`, `bg-warning-container`, `bg-info-container`, `bg-primary-container`) for all states and feedback.
- **Do** use `shadow-control`, `shadow-card`, `shadow-card-hover`, `shadow-panel`, and `shadow-sheet` instead of arbitrary `shadow-[...]` values.
- **Do** use `tap-surface` for list/card touch highlights, `tap-opacity` (`--tap-opacity: 0.5`) for iOS-style text nav actions, `tap-press` (`--press-scale: 0.96`) / `tap-press-subtle` (`--press-scale-subtle: 0.985`) for press scale, and `focus-ring` (`--focus-ring-width`, `--focus-ring-color`) for keyboard focus; global base styles already enforce `touch-action: manipulation` and `-webkit-tap-highlight-color: transparent`.
- **Do** reuse `Button`, `Input`, `Textarea`, `Select`, `FormField`, `SearchInput`, `Modal`, `Row`, and `Toggle` from `src/components/ui/` before creating feature-local equivalents.
- **Do** keep `Cancel` (`variant="secondary"`, left) and `Confirm` (`variant="primary" | "danger"`, right) in modal/form footers with `isLoading`.
- **Do** maintain `44px–48px` minimum touch targets on mobile actions and inputs (or `hit-padding` on compact icon triggers).

### Don't:
- **Don't** hardcode hex colors, `rgba(...)` shadows, or raw Tailwind palette classes (`bg-red-500`, `bg-emerald-500`, `bg-amber-100`) in UI components.
- **Don't** add ad-hoc `active:scale-*` classes—always use `tap-press` or `tap-press-subtle`.
- **Don't** apply unprefixed `hover:bg-*` without `tap-surface` on mobile list or detail-section rows (such as materials or tasks)—it causes sticky hover and dead-feeling taps inconsistent with `Clients`.
- **Don't** use `text-white` on semantic buttons or badges—pair `bg-primary` with `text-on-primary` and `bg-error` with `text-on-error`.
- **Don't** create custom modal overlays with raw `<div>` backdrops when `Modal` from `src/components/ui/modal.tsx` covers the interaction.
