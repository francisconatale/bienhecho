import { NextRequest, NextResponse } from "next/server";
import { transactionsService } from "@/features/finanzas/services/transactions.service";
import { apiErrorResponse } from "@/lib/api-response";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const transactions = await transactionsService.getByJobId(id);
    return NextResponse.json(transactions);
  } catch (error) {
    return apiErrorResponse(error, "Error al obtener transacciones del trabajo");
  }
}
