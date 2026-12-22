import { Job, Task, Cobro, Material } from "@/types";
import { requireAuth } from "@/utils/supabase/require-auth";
import { sanitizeSearchTerm } from "@/lib/utils";
import { cobrosService } from "@/features/finanzas/services/cobros.service";
import { applyDefaults as applyTaskDefaults } from "@/features/tareas/services/tasks.service";

export type JobStatusFilter = "activos" | "pagados" | "todos";

export interface JobDetailBundle {
  job: Job | null;
  tasks: Task[];
  cobros: Cobro[];
  materials: Material[];
}

export interface MarcarTrabajoPagadoDTO {
  trabajoId: string;
  montoRestante: number;
}

export const jobsService = {
  getAll: async (): Promise<Job[]> => {
    const { supabase, user } = await requireAuth();
    const { data, error } = await supabase.from("trabajos").select("*, clientes(nombre)").eq("user_id", user.id).order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data as Job[];
  },

  getDashboardStats: async () => {
    const { supabase, user } = await requireAuth();

    const [jobsResult, tasksResult] = await Promise.all([
      supabase.from("trabajos").select("id, estado, presupuesto").eq("user_id", user.id),
      supabase.from("tareas").select("id, completada").eq("user_id", user.id),
    ]);

    if (jobsResult.error) throw new Error(jobsResult.error.message);
    if (tasksResult.error) throw new Error(tasksResult.error.message);

    const jobs = jobsResult.data || [];
    const tasks = tasksResult.data || [];

    const totalToInvoice = jobs
      .filter((j: any) => j.estado !== "pagado")
      .reduce((sum: number, j: any) => sum + (j.presupuesto || 0), 0);

    return { totalJobs: jobs.length, totalToInvoice };
  },

  getPaginated: async (
    page: number = 1,
    pageSize: number = 10,
    filter?: string,
    statusFilter: JobStatusFilter = "todos"
  ) => {
    const { supabase, user } = await requireAuth();

    let query = supabase
      .from("trabajos")
      .select("*, clientes(nombre), tareas(id, completada)", { count: "exact" })
      .eq("user_id", user.id);

    const term = filter && filter !== "todos" ? sanitizeSearchTerm(filter) : "";

    if (!term) {
      if (statusFilter === "activos") {
        query = query.in("estado", ["borrador", "presupuestado"]);
      } else if (statusFilter === "pagados") {
        query = query.eq("estado", "pagado");
      }
    }

    if (term) {
      const { data: matchingClients, error: clientsError } = await supabase
        .from("clientes")
        .select("id")
        .eq("user_id", user.id)
        .ilike("nombre", `%${term}%`);

      if (clientsError) throw new Error(clientsError.message);

      const orParts = [
        `titulo.ilike.%${term}%`,
        `descripcion.ilike.%${term}%`,
        `direccion.ilike.%${term}%`,
      ];
      const clientIds = (matchingClients || []).map((c) => c.id);
      if (clientIds.length > 0) {
        orParts.push(`cliente_id.in.(${clientIds.join(",")})`);
      }
      query = query.or(orParts.join(","));
    }

    query = query.order("created_at", { ascending: false });

    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    const { data, error, count } = await query.range(from, to);
    if (error) throw new Error(error.message);

    return { data: data || [], total: count || 0 };
  },

  getById: async (id: string): Promise<Job | null> => {
    const { supabase, user } = await requireAuth();
    const { data, error } = await supabase.from("trabajos").select("*, clientes(*)").eq("id", id).eq("user_id", user.id).single();
    if (error) throw new Error(error.message);
    return data as Job;
  },

  getDetailBundle: async (id: string): Promise<JobDetailBundle> => {
    const { supabase, user } = await requireAuth();
    const { data, error } = await supabase
      .from("trabajos")
      .select("*, clientes(*), tareas(*), cobros(*), materiales(*)")
      .eq("id", id)
      .eq("user_id", user.id)
      .single();

    if (error) throw new Error(error.message);

    const { tareas = [], cobros = [], materiales = [], ...job } = data as any;

    return {
      job: job as Job,
      tasks: (tareas as any[])
        .map(applyTaskDefaults)
        .sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0)),
      cobros: [...(cobros as Cobro[])].sort((a, b) =>
        (b.fecha_cobro || "").localeCompare(a.fecha_cobro || "")
      ),
      materials: [...(materiales as Material[])].sort((a, b) =>
        (b.created_at || "").localeCompare(a.created_at || "")
      ),
    };
  },

  getByClientId: async (clientId: string): Promise<Job[]> => {
    const { supabase, user } = await requireAuth();
    const { data, error } = await supabase.from("trabajos").select("*, clientes(nombre)").eq("cliente_id", clientId).eq("user_id", user.id).order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data as Job[];
  },

  create: async (jobData: Omit<Job, "id" | "created_at" | "user_id" | "total_estimado" | "total_cobrado" | "saldo_pendiente">): Promise<Job> => {
    const { supabase, user } = await requireAuth();

    const { data, error } = await supabase
      .from("trabajos")
      .insert({ ...jobData, user_id: user.id })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as Job;
  },

  update: async (id: string, jobData: Partial<Job>): Promise<Job> => {
    const { supabase, user } = await requireAuth();
    const { data, error } = await supabase.from("trabajos").update(jobData).eq("id", id).eq("user_id", user.id).select().single();
    if (error) throw new Error(error.message);
    return data as Job;
  },

  delete: async (id: string): Promise<void> => {
    const { supabase, user } = await requireAuth();
    const { error } = await supabase.from("trabajos").delete().eq("id", id).eq("user_id", user.id);
    if (error) throw new Error(error.message);
  },

  emitirPresupuesto: async (id: string): Promise<Job> => {
    const { supabase } = await requireAuth();
    const { data, error } = await supabase.rpc("emitir_presupuesto", { p_trabajo_id: id });
    if (error) throw new Error(error.message);
    return data as Job;
  },

  revertirABorrador: async (id: string): Promise<Job> => {
    const { supabase } = await requireAuth();
    const { data, error } = await supabase.rpc("revertir_trabajo_a_borrador", { p_trabajo_id: id });
    if (error) throw new Error(error.message);
    return data as Job;
  },

  marcarComoPagado: async ({ trabajoId, montoRestante }: MarcarTrabajoPagadoDTO): Promise<Job> => {
    if (montoRestante > 0) {
      await cobrosService.create({
        trabajo_id: trabajoId,
        monto_cobrado: montoRestante,
        fecha_cobro: new Date().toISOString().slice(0, 10),
        forma_pago: "transferencia",
        notas: "Pagado manualmente",
      });
    }
    return jobsService.update(trabajoId, { estado: "pagado" });
  },
};
