import { NextRequest, NextResponse } from "next/server";
import { materialsService } from "@/features/tareas/services/materials.service";
import { apiErrorResponse } from "@/lib/api-response";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const materials = await materialsService.getByJobId(id);
    return NextResponse.json(materials);
  } catch (error) {
    return apiErrorResponse(error, "Error al obtener materiales del trabajo");
  }
}
