import type { NextRequest } from "next/server";

import { serviceError } from "@/server/services/service-result";
import {
  nexactIdResponse,
  requireNexactIdUser,
  runNexactIdAction,
} from "@/server/nexact-id/route-handlers";
import { nexactIdService } from "@/server/nexact-id/service";

export async function GET(request: NextRequest) {
  const user = await requireNexactIdUser(request);
  if (!user.ok) return nexactIdResponse(user);

  return nexactIdResponse(
    await runNexactIdAction(() => nexactIdService.listSessions(user.data.id)),
  );
}

export async function DELETE(request: NextRequest) {
  const user = await requireNexactIdUser(request);
  if (!user.ok) return nexactIdResponse(user);

  const sessionId = new URL(request.url).searchParams.get("sessionId");
  if (!sessionId) {
    return nexactIdResponse(
      serviceError(
        "VALIDATION_ERROR",
        "Informe o sessionId para encerrar a sessão.",
      ),
    );
  }

  return nexactIdResponse(
    await runNexactIdAction(() =>
      nexactIdService.logout({ sessionId }, user.data.id),
    ),
  );
}
