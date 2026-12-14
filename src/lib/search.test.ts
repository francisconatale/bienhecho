import { describe, it, expect, vi, beforeEach } from "vitest";
import { sanitizeSearchTerm } from "./utils";

const mockRequireAuth = vi.fn();
vi.mock("@/utils/supabase/require-auth", () => ({
  requireAuth: () => mockRequireAuth(),
}));

import { clientsService } from "@/features/clientes/services/clients.service";
import { jobsService } from "@/features/trabajos/services/jobs.service";

function createQueryChain(result: { data: unknown; error: null | { message: string }; count?: number }) {
  const calls: Record<string, unknown[][]> = {
    or: [],
    ilike: [],
    eq: [],
    in: [],
  };

  const chain: Record<string, unknown> = {
    select: vi.fn(() => chain),
    eq: vi.fn((...args: unknown[]) => {
      calls.eq.push(args);
      return chain;
    }),
    in: vi.fn((...args: unknown[]) => {
      calls.in.push(args);
      return chain;
    }),
    ilike: vi.fn((...args: unknown[]) => {
      calls.ilike.push(args);
      return chain;
    }),
    or: vi.fn((...args: unknown[]) => {
      calls.or.push(args);
      return chain;
    }),
    order: vi.fn(() => chain),
    range: vi.fn(async () => result),
    then: (resolve: (val: unknown) => void) => resolve(result),
  };

  return { chain, calls };
}

describe("sanitizeSearchTerm", () => {
  it("strips PostgREST delimiters and escapes LIKE wildcards", () => {
    expect(sanitizeSearchTerm("  Juan, (Perez) 100%_test  ")).toBe("Juan Perez 100\\%\\_test");
    expect(sanitizeSearchTerm("   ")).toBe("");
    expect(sanitizeSearchTerm(undefined)).toBe("");
  });
});

describe("clientsService.getPaginated search", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("searches across nombre, telefono, and email with .or()", async () => {
    const clientsChain = createQueryChain({ data: [{ id: "c1", nombre: "Juan" }], error: null, count: 1 });
    mockRequireAuth.mockResolvedValue({
      user: { id: "user-1" },
      supabase: { from: vi.fn(() => clientsChain.chain) },
    });

    const res = await clientsService.getPaginated(1, 20, "Juan");

    expect(res.total).toBe(1);
    expect(clientsChain.calls.or).toEqual([
      ["nombre.ilike.%Juan%,telefono.ilike.%Juan%,email.ilike.%Juan%"],
    ]);
  });
});

describe("jobsService.getPaginated search", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("matches cliente_id from matching clientes alongside titulo, descripcion, and direccion", async () => {
    const clientesChain = createQueryChain({ data: [{ id: "c-42" }, { id: "c-99" }], error: null });
    const trabajosChain = createQueryChain({ data: [{ id: "j1", titulo: "Obra" }], error: null, count: 1 });

    mockRequireAuth.mockResolvedValue({
      user: { id: "user-1" },
      supabase: {
        from: vi.fn((table: string) =>
          table === "clientes" ? clientesChain.chain : trabajosChain.chain
        ),
      },
    });

    const res = await jobsService.getPaginated(1, 20, "Gómez");

    expect(res.total).toBe(1);
    expect(clientesChain.calls.ilike).toEqual([["nombre", "%Gómez%"]]);
    expect(trabajosChain.calls.or).toEqual([
      [
        "titulo.ilike.%Gómez%,descripcion.ilike.%Gómez%,direccion.ilike.%Gómez%,cliente_id.in.(c-42,c-99)",
      ],
    ]);
  });

  it("omits cliente_id.in when no clientes match", async () => {
    const clientesChain = createQueryChain({ data: [], error: null });
    const trabajosChain = createQueryChain({ data: [], error: null, count: 0 });

    mockRequireAuth.mockResolvedValue({
      user: { id: "user-1" },
      supabase: {
        from: vi.fn((table: string) =>
          table === "clientes" ? clientesChain.chain : trabajosChain.chain
        ),
      },
    });

    await jobsService.getPaginated(1, 20, "Cocina");

    expect(trabajosChain.calls.or).toEqual([
      ["titulo.ilike.%Cocina%,descripcion.ilike.%Cocina%,direccion.ilike.%Cocina%"],
    ]);
  });

  it("applies statusFilter for activos and pagados", async () => {
    const activosChain = createQueryChain({ data: [], error: null, count: 0 });
    const pagadosChain = createQueryChain({ data: [], error: null, count: 0 });

    mockRequireAuth.mockResolvedValue({
      user: { id: "user-1" },
      supabase: { from: vi.fn(() => activosChain.chain) },
    });
    await jobsService.getPaginated(1, 20, undefined, "activos");
    expect(activosChain.calls.in).toEqual([["estado", ["borrador", "presupuestado"]]]);

    mockRequireAuth.mockResolvedValue({
      user: { id: "user-1" },
      supabase: { from: vi.fn(() => pagadosChain.chain) },
    });
    await jobsService.getPaginated(1, 20, undefined, "pagados");
    expect(pagadosChain.calls.eq).toContainEqual(["estado", "pagado"]);
  });

  it("ignores statusFilter when searching by term", async () => {
    const clientesChain = createQueryChain({ data: [], error: null });
    const trabajosChain = createQueryChain({ data: [], error: null, count: 0 });

    mockRequireAuth.mockResolvedValue({
      user: { id: "user-1" },
      supabase: {
        from: vi.fn((table: string) =>
          table === "clientes" ? clientesChain.chain : trabajosChain.chain
        ),
      },
    });

    await jobsService.getPaginated(1, 20, "Juan", "activos");
    expect(trabajosChain.calls.in).toEqual([]);
  });
});
