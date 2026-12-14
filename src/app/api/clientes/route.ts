import { NextRequest, NextResponse } from "next/server";
import { clientsService } from "@/features/clientes/services/clients.service";
import { apiErrorResponse } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    if (searchParams.get("all") === "true") {
      const clients = await clientsService.getAll();
      return NextResponse.json(clients);
    }

    const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);
    const pageSize = Math.min(100, Math.max(1, Number(searchParams.get("pageSize") ?? "20") || 20));
    const search = searchParams.get("search") ?? "";

    const result = await clientsService.getPaginated(page, pageSize, search);
    return NextResponse.json(result);
  } catch (error) {
    return apiErrorResponse(error, "Error al obtener clientes");
  }
}
