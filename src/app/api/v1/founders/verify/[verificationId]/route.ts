import { NextResponse } from "next/server";
import { z } from "zod";

import { forwardPublicFounderRequest } from "@/server/founders/experience-api";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ verificationId: string }> },
) {
  const parsed = z.uuid().safeParse((await params).verificationId);
  if (!parsed.success)
    return NextResponse.json({ error: "Certificado não encontrado." }, { status: 404 });
  return forwardPublicFounderRequest(`/v1/founders/verify/${parsed.data}`);
}

