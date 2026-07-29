import type { NextRequest } from "next/server";

import { isDatabaseConfigured } from "@/server/database/prisma";
import { licensingService, validateLicenseSchema } from "@/server/licensing";
import {
  nexactIdResponse,
  parseNexactIdBody,
  requireNexactIdUser,
  runNexactIdAction,
} from "@/server/nexact-id/route-handlers";
import { serviceError } from "@/server/services/service-result";

export async function POST(request: NextRequest) {
  if (!isDatabaseConfigured()) {
    return nexactIdResponse(
      serviceError(
        "INTERNAL_ERROR",
        "DATABASE_URL não configurado para validação real de licenças.",
      ),
    );
  }

  const user = await requireNexactIdUser(request);
  if (!user.ok) return nexactIdResponse(user);

  const parsed = await parseNexactIdBody(request, validateLicenseSchema);
  if (!parsed.ok) return nexactIdResponse(parsed);

  return nexactIdResponse(
    await runNexactIdAction(() =>
      licensingService.validateAccess(parsed.data, user.data),
    ),
  );
}
