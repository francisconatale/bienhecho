import { NextRequest, NextResponse } from "next/server";
import { jobsService } from "@/features/trabajos/services/jobs.service";
import { apiErrorResponse } from "@/lib/api-response";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const bundle = await jobsService.getDetailBundle(id);
    return NextResponse.json(bundle);
  } catch (error) {
    return apiErrorResponse(error, "Error al obtener detalle del trabajo");
  }
}
