import type { NextRequest } from "next/server";

import {
  nexactIdResponse,
  parseNexactIdBody,
  runNexactIdAction,
} from "@/server/nexact-id/route-handlers";
import { nexactIdResetPasswordSchema } from "@/server/nexact-id/schemas";
import { nexactIdService } from "@/server/nexact-id/service";

export async function POST(request: NextRequest) {
  const parsed = await parseNexactIdBody(request, nexactIdResetPasswordSchema);
  if (!parsed.ok) return nexactIdResponse(parsed);

  return nexactIdResponse(
    await runNexactIdAction(() => nexactIdService.resetPassword(parsed.data)),
  );
}
