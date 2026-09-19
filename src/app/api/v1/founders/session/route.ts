import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { z } from "zod";

import {
  assertSameOrigin,
  createFounderSession,
  destroyFounderSession,
  forwardFounderRequest,
} from "@/server/founders/experience-api";

const login = z
  .object({ email: z.email().max(320), password: z.string().min(1).max(128) })
  .strict();

export const GET = (request: NextRequest) =>
  forwardFounderRequest(request, "/v1/founders/me");

export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request))
    return NextResponse.json({ error: "Origem inválida." }, { status: 403 });
  const parsed = login.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ error: "Credenciais inválidas." }, { status: 400 });
  return createFounderSession(request, parsed.data);
}

export async function DELETE(request: NextRequest) {
  if (!assertSameOrigin(request))
    return NextResponse.json({ error: "Origem inválida." }, { status: 403 });
  return destroyFounderSession(request);
}

