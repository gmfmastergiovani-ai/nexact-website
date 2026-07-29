import type { NextRequest } from "next/server";

import {
  nexactIdResponse,
  parseNexactIdBody,
  requireNexactIdUser,
  runNexactIdAction,
} from "@/server/nexact-id/route-handlers";
import { nexactIdLogoutSchema } from "@/server/nexact-id/schemas";
import { nexactIdService } from "@/server/nexact-id/service";

export async function POST(request: NextRequest) {
  const parsed = await parseNexactIdBody(request, nexactIdLogoutSchema);
  if (!parsed.ok) return nexactIdResponse(parsed);

  const user = await requireNexactIdUser(request);
  const authenticatedUserId = user.ok ? user.data.id : undefined;

  return nexactIdResponse(
    await runNexactIdAction(() =>
      nexactIdService.logout(parsed.data, authenticatedUserId),
    ),
  );
}
