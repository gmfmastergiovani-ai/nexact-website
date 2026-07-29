import type { NextRequest } from "next/server";

import {
  nexactIdResponse,
  parseNexactIdBody,
  runNexactIdAction,
} from "@/server/nexact-id/route-handlers";
import { nexactIdVerifyEmailSchema } from "@/server/nexact-id/schemas";
import { nexactIdService } from "@/server/nexact-id/service";

export async function POST(request: NextRequest) {
  const parsed = await parseNexactIdBody(request, nexactIdVerifyEmailSchema);
  if (!parsed.ok) return nexactIdResponse(parsed);

  return nexactIdResponse(
    await runNexactIdAction(() => nexactIdService.verifyEmail(parsed.data.token)),
  );
}
