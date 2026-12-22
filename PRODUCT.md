# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Solo independent tradespeople and field contractors in Argentina (electricians, plumbers, gas fitters, builders, technicians, and similar trades) who quote, execute, and collect payments on the street from their phone and review/organize their ledger from desktop. Multi-user teams or crews are out of scope for now.

## Product Purpose

**Bien Hecho** lets an independent worker create and send a professional PDF quote via WhatsApp in minutes from the job site, then track the job through execution, tasks, materials, payments, and each client's current account (`cuenta corriente`) without spreadsheets, scattered WhatsApp notes, or heavy accounting software.

## Positioning

Built specifically for a solo tradesperson working on the street—not for offices, accountants, or multi-seat ERPs. Combines a 2-minute mobile-first quoting-to-WhatsApp flow with a unified client ledger (`transacciones`) and priority task tracking, avoiding fiscal/AFIP/ARCA complexity and administrative bloat.

## Operating Context

- **In the field (mobile):** Quick client lookup, creating draft/quoted jobs, capturing task photos, recording materials and payments, and sharing PDF budgets directly to WhatsApp.
- **At the desk (desktop):** Reviewing the dashboard, scanning the client directory, organizing pending tasks (`Hoy`, `Próximamente`, `Tareas a resolver`), and auditing client account balances.
- **Documents:** Non-fiscal PDF budgets and payment summaries (`jsPDF`) customized with the worker's profile/logo and trade.

## Capabilities and Constraints

- **Core workflows:** Clients & `cuenta corriente` (`transacciones` cargo/abono), Jobs (`borrador` → `presupuestado` → `pagado`), Tasks by priority + task photos, Materials per job, PDF budget generation + WhatsApp sharing, Worker profile & trade settings.
- **Locale & copy:** Argentina (`es-AR`), ARS (`$`) formatting, and natural Rioplatense Spanish (`voseo`) for all user-facing copy.
- **Explicit non-goals:** No AFIP/ARCA electronic fiscal invoicing; no multi-user/team permissions or crew scheduling (solo operator only).
- **Mobile speed constraint:** Field actions must stay lightweight—no heavy multi-step forms or desktop-only interactions blocking mobile flows.
- **Existing design system:** `DESIGN.md` records the incumbent visual system and rules; `init` leaves it untouched.

## Brand Commitments

- **Name:** Bien Hecho
- **Logo/Icon:** `public/icon.svg`
- **Voice:** Direct, practical, respectful, no corporate jargon ("Presupuestos profesionales. Sin vueltas.").

## Evidence on Hand

- Landing copy and product positioning in `src/app/components/hero-section.tsx` and `src/app/page.tsx`.
- Trades catalog in `src/lib/trades.ts`.
- Incumbent visual system in `DESIGN.md`.
- No external testimonials, case studies, or press quotes are on hand; do not fabricate claims.

## Product Principles

1. **Speed in the street first:** Every core flow (quote, task update, payment, WhatsApp send) must work effortlessly one-handed on a phone.
2. **Non-fiscal simplicity:** Keep quotes, jobs, and `cuenta corriente` clear and practical without turning into an accounting/AFIP system.
3. **Single source of truth:** Client balances and job statuses stay consistent from one unified transaction ledger.
4. **Desktop for overview, mobile for action:** Desktop adapts for wider scanability (directories, multi-column task boards, dashboard overview) without regressing mobile ergonomics.

## Accessibility & Inclusion

Target accessible keyboard navigation, clear focus states, and ≥44px touch targets for field use on mobile devices (React Aria primitives + `design-system.test.ts` checks). Formal WCAG certification level is undecided.
