import type { NextRequest } from "next/server";

import {
  nexactIdResponse,
  parseNexactIdBody,
  requireNexactIdUser,
  runNexactIdAction,
} from "@/server/nexact-id/route-handlers";
import { nexactIdChangePasswordSchema } from "@/server/nexact-id/schemas";
import { nexactIdService } from "@/server/nexact-id/service";

export async function POST(request: NextRequest) {
  const user = await requireNexactIdUser(request);
  if (!user.ok) return nexactIdResponse(user);

  const parsed = await parseNexactIdBody(request, nexactIdChangePasswordSchema);
  if (!parsed.ok) return nexactIdResponse(parsed);

  return nexactIdResponse(
    await runNexactIdAction(() =>
      nexactIdService.changePassword(parsed.data, user.data.id),
    ),
  );
}
