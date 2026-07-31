import type { NextRequest } from "next/server";

import { isDatabaseConfigured } from "@/server/database/prisma";
import {
  deviceListQuerySchema,
  deviceService,
  registerDeviceSchema,
} from "@/server/devices";
import {
  nexactIdContext,
  nexactIdResponse,
  parseNexactIdBody,
  requireNexactIdUser,
  runNexactIdAction,
} from "@/server/nexact-id/route-handlers";
import { serviceError } from "@/server/services/service-result";

export async function GET(request: NextRequest) {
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

  const params = Object.fromEntries(
    new URL(request.url).searchParams.entries(),
  );
  const parsed = deviceListQuerySchema.safeParse(params);
  if (!parsed.success) {
    return nexactIdResponse(
      serviceError("VALIDATION_ERROR", "Filtros de dispositivos inválidos.", {
        issues: parsed.error.issues,
      }),
    );
  }

  return nexactIdResponse(
    await runNexactIdAction(() =>
      deviceService.listForUser(user.data.id, parsed.data),
    ),
  );
}

export async function POST(request: NextRequest) {
  if (!isDatabaseConfigured()) {
    return nexactIdResponse(
      serviceError(
        "INTERNAL_ERROR",
        "DATABASE_URL não configurado para registro de dispositivos.",
      ),
    );
  }

  const user = await requireNexactIdUser(request);
  if (!user.ok) return nexactIdResponse(user);

  const parsed = await parseNexactIdBody(request, registerDeviceSchema);
  if (!parsed.ok) return nexactIdResponse(parsed);

  return nexactIdResponse(
    await runNexactIdAction(() =>
      deviceService.register(parsed.data, user.data, nexactIdContext(request)),
    ),
  );
}
