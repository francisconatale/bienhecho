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

<!-- impeccable:design-map -->
Name: Bien Hecho
Colors: primary: primary #30A46C; neutral: background #EEF2EF; error: error #C23B32; warning: warning #B7791F; info: info #3B82F6; neutral: surface #FFFFFF
Fonts: Inter (display, heading, body, caption)
Type sizes: display 1.75rem, heading 1.125rem, body 0.875rem, caption 0.75rem
Spacing: stack-gap 8px, gutter 12px, safe-area-inset 16px, section-margin 20px
Radius: default 4px, lg 8px, xl 12px, card 16px, sheet 28px, pill 9999px
North Star: "The Workshop Ledger"
Rules:
- The Single-Accent Rule. Reserve brand green strictly for primary actions, active states, and completed statuses; never use raw Tailwind palette utilities (`bg-emerald-500`, `bg-red-500`, `bg-amber-100`) outside semantic tokens.
- The Glass Restraint Rule. Reserve `glass-thick` and `glass-thin` exclusively for floating overlays, sticky headers, and dialogs—never apply backdrop blur to static list cards.
- The Clients Tap Parity Rule. Use `tap-surface` with `md:` hover guards on all list and detail rows.
Elevation:
- Control (`shadow-control`): 0 1px 2px rgba(0, 0, 0, 0.03)
- Card (`shadow-card`): 0 2px 12px rgba(0, 0, 0, 0.04)
- Card Hover (`shadow-card-hover`): 0 6px 20px rgba(0, 0, 0, 0.07)
- Panel (`shadow-panel`): 0 8px 32px rgba(0, 0, 0, 0.06)
- Sheet (`shadow-sheet`): 0 8px 32px -12px rgba(0, 0, 0, 0.1)
- Primary Glow (`shadow-primary-glow`): 0 4px 12px color-mix(in srgb, var(--green-9) 30%, transparent)
Don't:
- Don't hardcode hex colors, `rgba(...)` shadows, or raw Tailwind palette classes (`bg-red-500`, `bg-emerald-500`, `bg-amber-100`) in UI components.
- Don't add ad-hoc `active:scale-*` classes—always use `tap-press` or `tap-press-subtle`.
- Don't apply unprefixed `hover:bg-*` without `tap-surface` on mobile list or detail-section rows (such as materials or tasks)—it causes sticky hover and dead-feeling taps inconsistent with `Clients`.
- Don't use `text-white` on semantic buttons or badges—pair `bg-primary` with `text-on-primary` and `bg-error` with `text-on-error`.
- Don't create custom modal overlays with raw `<div>` backdrops when `Modal` from `src/components/ui/modal.tsx` covers the interaction.
Do:
- Do use semantic color tokens (`bg-error`, `text-error`, `bg-warning-container`, `bg-info-container`, `bg-primary-container`) for all states and feedback.
- Do use `shadow-control`, `shadow-card`, `shadow-card-hover`, `shadow-panel`, and `shadow-sheet` instead of arbitrary `shadow-[...]` values.
- (+4 more)
Components (7): Primary Button, Secondary Button, Danger Button, Text Input, Search Input, Status Pill, Work Card
Map: src/components/ui/button.tsx
Map: src/components/ui/input.tsx
Map: src/components/ui/modal.tsx
Map: src/components/ui/row.tsx
Map: src/components/ui/
Full: .impeccable/design-full.md (read a section when you need its detail)
