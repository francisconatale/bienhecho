import { NextResponse } from "next/server";
import { profileService } from "@/features/perfil/services/profile.service";
import { apiErrorResponse } from "@/lib/api-response";

export async function GET() {
  try {
    const profile = await profileService.get();
    return NextResponse.json(profile);
  } catch (error) {
    return apiErrorResponse(error, "Error al obtener perfil");
  }
}
