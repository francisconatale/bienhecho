import { NextRequest, NextResponse } from "next/server";
import { jobsService } from "@/features/trabajos/services/jobs.service";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);
    const pageSize = Math.min(100, Math.max(1, Number(searchParams.get("pageSize") ?? "20") || 20));
    const filter = searchParams.get("filter") ?? undefined;

    const result = await jobsService.getPaginated(page, pageSize, filter);
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error al obtener trabajos";
    const status = message.toLowerCase().includes("no autenticado") || message.toLowerCase().includes("auth") ? 401 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
