import { NextResponse } from "next/server";

export function apiErrorResponse(error: unknown, fallbackMessage: string) {
  const message = error instanceof Error ? error.message : fallbackMessage;
  const lower = message.toLowerCase();
  const status =
    lower.includes("no autenticado") || lower.includes("auth") ? 401 : 500;
  return NextResponse.json({ error: message }, { status });
}
