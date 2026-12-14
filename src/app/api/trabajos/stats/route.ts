import { NextResponse } from "next/server";
import { jobsService } from "@/features/trabajos/services/jobs.service";
import { apiErrorResponse } from "@/lib/api-response";

export async function GET() {
  try {
    const stats = await jobsService.getDashboardStats();
    return NextResponse.json(stats);
  } catch (error) {
    return apiErrorResponse(error, "Error al obtener estadísticas");
  }
}
