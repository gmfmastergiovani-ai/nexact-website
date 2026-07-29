import type { NextRequest } from "next/server";

import { isDatabaseConfigured } from "@/server/database/prisma";
import { deviceService, updateDeviceSchema } from "@/server/devices";
import {
  nexactIdContext,
  nexactIdResponse,
  parseNexactIdBody,
  requireNexactIdUser,
  runNexactIdAction,
} from "@/server/nexact-id/route-handlers";
import { serviceError } from "@/server/services/service-result";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(request: NextRequest, context: RouteContext) {
  if (!isDatabaseConfigured()) {
    return nexactIdResponse(
      serviceError(
        "INTERNAL_ERROR",
        "DATABASE_URL não configurado para gerenciamento de dispositivos.",
      ),
    );
  }

  const user = await requireNexactIdUser(request);
  if (!user.ok) return nexactIdResponse(user);

  const { id } = await context.params;
  return nexactIdResponse(
    await runNexactIdAction(() => deviceService.getForUser(id, user.data.id)),
  );
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  if (!isDatabaseConfigured()) {
    return nexactIdResponse(
      serviceError(
        "INTERNAL_ERROR",
        "DATABASE_URL não configurado para gerenciamento de dispositivos.",
      ),
    );
  }

  const user = await requireNexactIdUser(request);
  if (!user.ok) return nexactIdResponse(user);

  const parsed = await parseNexactIdBody(request, updateDeviceSchema);
  if (!parsed.ok) return nexactIdResponse(parsed);

  const { id } = await context.params;
  return nexactIdResponse(
    await runNexactIdAction(() =>
      deviceService.updateForUser(
        id,
        user.data,
        parsed.data,
        nexactIdContext(request),
      ),
    ),
  );
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  if (!isDatabaseConfigured()) {
    return nexactIdResponse(
      serviceError(
        "INTERNAL_ERROR",
        "DATABASE_URL não configurado para gerenciamento de dispositivos.",
      ),
    );
  }

  const user = await requireNexactIdUser(request);
  if (!user.ok) return nexactIdResponse(user);

  const action = new URL(request.url).searchParams.get("action") ?? "remove";
  const { id } = await context.params;

  if (action === "revoke") {
    return nexactIdResponse(
      await runNexactIdAction(() =>
        deviceService.revokeForUser(id, user.data, nexactIdContext(request)),
      ),
    );
  }

  return nexactIdResponse(
    await runNexactIdAction(() =>
      deviceService.removeForUser(id, user.data, nexactIdContext(request)),
    ),
  );
}
