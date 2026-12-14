import { NextResponse } from "next/server";
import { alertsService } from "@/services/alerts.service";
import { apiErrorResponse } from "@/lib/api-response";

export async function GET() {
  try {
    const alerts = await alertsService.getDashboardAlerts();
    return NextResponse.json(alerts);
  } catch (error) {
    return apiErrorResponse(error, "Error al obtener alertas");
  }
}
