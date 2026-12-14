import { NextRequest, NextResponse } from "next/server";
import { cobrosService } from "@/features/finanzas/services/cobros.service";
import { apiErrorResponse } from "@/lib/api-response";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const cobros = await cobrosService.getByJobId(id);
    return NextResponse.json(cobros);
  } catch (error) {
    return apiErrorResponse(error, "Error al obtener cobros del trabajo");
  }
}
