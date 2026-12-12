# Architecture Guide — Presupuestito

This project follows a **Feature-First** architecture inside `src/`, keeping `src/app/` thin for Next.js App Router routing and isolating business logic by domain module.

## Directory Structure

```text
src/
├── app/                    # Next.js App Router (routes, layouts, thin page entrypoints)
├── features/               # Isolated domain modules
│   ├── clientes/           # Client management & directory
│   ├── trabajos/           # Jobs, budgets & PDF generation
│   ├── tareas/             # Tasks, photos & materials
│   ├── agenda/             # Scheduled visits & calendar
│   ├── finanzas/           # Payments (cobros) & running accounts (cuenta corriente)
│   └── perfil/             # Business profile & settings
├── shared/                 # Cross-cutting utilities, UI primitives & shared hooks
├── components/             # Global UI components (gradually moving to shared/components)
├── hooks/                  # Global hooks (gradually moving to shared/hooks)
├── lib/                    # Shared helpers, schemas & Supabase clients
└── types/                  # Legacy/shared type exports
```

## Inside Each Feature

Every module under `src/features/<feature>/` is organized by responsibility:

- `actions/` — Next.js Server Actions for the feature
- `services/` — Supabase queries and data-access logic
- `hooks/` — Feature-specific React hooks
- `components/` — Feature-specific UI components
- `schemas.ts` — Zod base entity schema, derived use-case schemas (`.pick()`, `.omit()`, `.partial()`), and inferred TypeScript types
- `index.ts` — Public API of the feature

## Dependency Rules

1. **No cross-feature deep imports:** A feature must never import internal files from another feature (`@/features/clientes/services/...`). Import only from `@/features/<name>` (its `index.ts`) or `@/shared/...`.
2. **Thin `src/app/` pages:** Route files in `src/app/` should compose feature components and hooks, without embedding business logic or direct database queries.
3. **Schemas drive types:** Define validation with Zod in `schemas.ts` and infer TypeScript types with `z.infer<typeof Schema>`.
