import { NextRequest, NextResponse } from "next/server";
import { tasksService } from "@/features/tareas/services/tasks.service";
import { apiErrorResponse } from "@/lib/api-response";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const tasks = await tasksService.getByJobId(id);
    return NextResponse.json(tasks);
  } catch (error) {
    return apiErrorResponse(error, "Error al obtener tareas del trabajo");
  }
}
