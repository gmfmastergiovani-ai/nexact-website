import type { NextRequest } from "next/server";

import { isDatabaseConfigured } from "@/server/database/prisma";
import { adminDeviceListQuerySchema, deviceService } from "@/server/devices";
import {
  nexactIdResponse,
  requireNexactIdUser,
  runNexactIdAction,
} from "@/server/nexact-id/route-handlers";
import { serviceError } from "@/server/services/service-result";

const adminRoles = new Set(["ADMIN", "DEVELOPER", "SUPPORT"]);

export async function GET(request: NextRequest) {
  if (!isDatabaseConfigured()) {
    return nexactIdResponse(
      serviceError(
        "INTERNAL_ERROR",
        "DATABASE_URL não configurado para consulta administrativa de dispositivos.",
      ),
    );
  }

  const user = await requireNexactIdUser(request);
  if (!user.ok) return nexactIdResponse(user);

  if (!adminRoles.has(user.data.role)) {
    return nexactIdResponse(
      serviceError(
        "FORBIDDEN",
        "Acesso restrito ao NEXACT Admin.",
      ),
    );
  }

  const params = Object.fromEntries(new URL(request.url).searchParams.entries());
  const parsed = adminDeviceListQuerySchema.safeParse(params);
  if (!parsed.success) {
    return nexactIdResponse(
      serviceError("VALIDATION_ERROR", "Filtros administrativos inválidos.", {
        issues: parsed.error.issues,
      }),
    );
  }

  return nexactIdResponse(
    await runNexactIdAction(() => deviceService.listForAdmin(parsed.data)),
  );
}
