import { createClient } from "@/utils/supabase/client";

const supabase = createClient();

export interface ClientDetailData {
  jobs: any[];
  tasks: any[];
}

export async function fetchClientDetailData(clientId: string): Promise<ClientDetailData> {
  const { data: jobs, error: jobsError } = await supabase
    .from("trabajos")
    .select("*")
    .eq("cliente_id", clientId)
    .order("created_at", { ascending: false });

  if (jobsError) throw jobsError;
  const jobIds = jobs?.map((j) => j.id) || [];

  if (jobIds.length === 0) {
    return { jobs: [], tasks: [] };
  }

  const { data: tasks } = await supabase
    .from("tareas")
    .select("*")
    .in("trabajo_id", jobIds);

  return {
    jobs: jobs || [],
    tasks: tasks || [],
  };
}
