import { NextRequest, NextResponse } from "next/server";
import { transaccionesService } from "@/features/finanzas/services/transacciones.service";
import { apiErrorResponse } from "@/lib/api-response";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const transactions = await transaccionesService.getByClientId(id);
    return NextResponse.json(transactions);
  } catch (error) {
    return apiErrorResponse(error, "Error al obtener transacciones del cliente");
  }
}
