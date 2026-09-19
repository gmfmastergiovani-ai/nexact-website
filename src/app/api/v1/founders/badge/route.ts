import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { assertSameOrigin, forwardFounderRequest } from "@/server/founders/experience-api";

export const GET = (request: NextRequest) =>
  forwardFounderRequest(request, "/v1/founders/me/badge.svg");

export function POST(request: NextRequest) {
  if (!assertSameOrigin(request))
    return NextResponse.json({ error: "Origem inválida." }, { status: 403 });
  return forwardFounderRequest(request, "/v1/founders/me/badge", {
    body: "{}",
    headers: {
      "Content-Type": "application/json",
      "Idempotency-Key": request.headers.get("idempotency-key") ?? crypto.randomUUID(),
    },
    method: "POST",
  });
}

