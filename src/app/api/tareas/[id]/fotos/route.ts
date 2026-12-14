import { NextRequest, NextResponse } from "next/server";
import { taskPhotosService } from "@/features/tareas/services/task-photos.service";
import { apiErrorResponse } from "@/lib/api-response";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const photos = await taskPhotosService.getByTaskId(id);
    return NextResponse.json(photos);
  } catch (error) {
    return apiErrorResponse(error, "Error al obtener fotos de la tarea");
  }
}
