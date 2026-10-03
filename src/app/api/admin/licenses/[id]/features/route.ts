import type { NextRequest } from "next/server";

import { assertAdminWriteUser } from "@/server/admin/admin-auth";
import { isDatabaseConfigured } from "@/server/database/prisma";
import {
  licensingService,
  updateLicenseFeaturesSchema,
} from "@/server/licensing";
import {
  nexactIdResponse,
  parseNexactIdBody,
  requireNexactIdUser,
  runNexactIdAction,
} from "@/server/nexact-id/route-handlers";
import { serviceError } from "@/server/services/service-result";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, context: RouteContext) {
  if (!isDatabaseConfigured()) {
    return nexactIdResponse(
      serviceError(
        "INTERNAL_ERROR",
        "DATABASE_URL não configurado para administrar entitlements.",
      ),
    );
  }
  const user = await requireNexactIdUser(request);
  if (!user.ok) return nexactIdResponse(user);
  const admin = assertAdminWriteUser(user.data);
  if (!admin.ok) return nexactIdResponse(admin);
  const parsed = await parseNexactIdBody(request, updateLicenseFeaturesSchema);
  if (!parsed.ok) return nexactIdResponse(parsed);
  const { id } = await context.params;
  return nexactIdResponse(
    await runNexactIdAction(() =>
      licensingService.setFeatures(
        id,
        parsed.data.features,
        user.data,
        parsed.data.reason,
      ),
    ),
  );
}
