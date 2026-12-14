import { NextRequest, NextResponse } from "next/server";
import { tasksService } from "@/features/tareas/services/tasks.service";
import { apiErrorResponse } from "@/lib/api-response";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const task = await tasksService.getById(id);
    return NextResponse.json(task);
  } catch (error) {
    return apiErrorResponse(error, "Error al obtener tarea");
  }
}
