import { NextRequest, NextResponse } from "next/server";
import { tasksService } from "@/features/tareas/services/tasks.service";
import { apiErrorResponse } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const mode = searchParams.get("mode") ?? "paginated";

    if (mode === "counts") {
      const counts = await tasksService.getCounts();
      return NextResponse.json(counts);
    }

    if (mode === "resumen") {
      const resumen = await tasksService.getResumen();
      return NextResponse.json(resumen);
    }

    const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);
    const pageSize = Math.min(100, Math.max(1, Number(searchParams.get("pageSize") ?? "12") || 12));
    const rawFilter = searchParams.get("filter");
    const filter: "pendientes" | "completadas" =
      rawFilter === "completadas" ? "completadas" : "pendientes";
    const rawCategory = searchParams.get("category");
    const category =
      rawCategory === "alta" || rawCategory === "media" || rawCategory === "baja"
        ? rawCategory
        : undefined;

    const result = await tasksService.getPaginated(page, pageSize, filter, category);
    return NextResponse.json(result);
  } catch (error) {
    return apiErrorResponse(error, "Error al obtener tareas");
  }
}
