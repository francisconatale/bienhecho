import { NextRequest, NextResponse } from "next/server";
import { clientsService } from "@/features/clientes/services/clients.service";
import { apiErrorResponse } from "@/lib/api-response";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const client = await clientsService.getById(id);
    return NextResponse.json(client);
  } catch (error) {
    return apiErrorResponse(error, "Error al obtener cliente");
  }
}
