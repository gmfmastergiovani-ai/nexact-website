import type { NextRequest } from "next/server";

import {
  nexactIdResponse,
  parseNexactIdBody,
  runNexactIdAction,
} from "@/server/nexact-id/route-handlers";
import { nexactIdVerifyEmailSchema } from "@/server/nexact-id/schemas";
import { nexactIdService } from "@/server/nexact-id/service";

export async function GET(request: NextRequest) {
  const token = new URL(request.url).searchParams.get("token");
  if (!token) {
    return nexactIdResponse({
      error: {
        code: "VALIDATION_ERROR",
        message: "Token de verificação não informado.",
      },
      ok: false,
    });
  }

  return nexactIdResponse(
    await runNexactIdAction(() => nexactIdService.verifyEmail(token)),
  );
}

export async function POST(request: NextRequest) {
  const parsed = await parseNexactIdBody(request, nexactIdVerifyEmailSchema);
  if (!parsed.ok) return nexactIdResponse(parsed);

  return nexactIdResponse(
    await runNexactIdAction(() =>
      nexactIdService.verifyEmail(parsed.data.token),
    ),
  );
}
