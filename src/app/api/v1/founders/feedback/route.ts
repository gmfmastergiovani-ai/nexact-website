import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { assertSameOrigin, forwardFounderRequest } from "@/server/founders/experience-api";

export const GET = (request: NextRequest) =>
  forwardFounderRequest(request, "/v1/founders/me/feedback");

export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request))
    return NextResponse.json({ error: "Origem inválida." }, { status: 403 });
  const body = await request.text();
  return forwardFounderRequest(request, "/v1/founders/me/feedback", {
    body,
    headers: {
      "Content-Type": "application/json",
      "Idempotency-Key": request.headers.get("idempotency-key") ?? crypto.randomUUID(),
    },
    method: "POST",
  });
}

