import type { NextRequest } from "next/server";

import {
  nexactIdContext,
  nexactIdResponse,
  parseNexactIdBody,
  runNexactIdAction,
} from "@/server/nexact-id/route-handlers";
import { nexactIdRefreshSchema } from "@/server/nexact-id/schemas";
import { nexactIdService } from "@/server/nexact-id/service";

export async function POST(request: NextRequest) {
  const parsed = await parseNexactIdBody(request, nexactIdRefreshSchema);
  if (!parsed.ok) return nexactIdResponse(parsed);

  return nexactIdResponse(
    await runNexactIdAction(() =>
      nexactIdService.refresh(
        parsed.data.refreshToken,
        nexactIdContext(request),
      ),
    ),
  );
}
