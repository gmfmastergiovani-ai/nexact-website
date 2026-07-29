import type { NextRequest } from "next/server";

import { apiFromServiceResult } from "@/server/api/http";
import { parseJsonBody } from "@/server/api/request";
import {
  assertAdminUser,
  assertAdminWriteUser,
} from "@/server/admin/admin-auth";
import {
  releaseManagementService,
  updateReleaseSchema,
} from "@/server/releases";
import {
  requireNexactIdUser,
  runNexactIdAction,
} from "@/server/nexact-id/route-handlers";
import { serviceError } from "@/server/services/service-result";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(request: NextRequest, context: RouteContext) {
  const user = await requireNexactIdUser(request);
  if (!user.ok) return apiFromServiceResult(user);

  const admin = assertAdminUser(user.data);
  if (!admin.ok) return apiFromServiceResult(admin);

  const { id } = await context.params;
  return apiFromServiceResult(
    await runNexactIdAction(() => releaseManagementService.getRelease(id)),
  );
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const user = await requireNexactIdUser(request);
  if (!user.ok) return apiFromServiceResult(user);

  const admin = assertAdminWriteUser(user.data);
  if (!admin.ok) return apiFromServiceResult(admin);

  const body = await parseJsonBody<unknown>(request);
  if (!body.ok) return apiFromServiceResult(body);

  const parsed = updateReleaseSchema.safeParse(body.data);
  if (!parsed.success) {
    return apiFromServiceResult(
      serviceError("VALIDATION_ERROR", "Atualização de release inválida.", {
        issues: parsed.error.issues,
      }),
    );
  }

  const { id } = await context.params;
  return apiFromServiceResult(
    await runNexactIdAction(() =>
      releaseManagementService.updateRelease(id, parsed.data, user.data),
    ),
  );
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const user = await requireNexactIdUser(request);
  if (!user.ok) return apiFromServiceResult(user);

  const admin = assertAdminWriteUser(user.data);
  if (!admin.ok) return apiFromServiceResult(admin);

  const { id } = await context.params;
  return apiFromServiceResult(
    await runNexactIdAction(() =>
      releaseManagementService.cancelPublication(id, user.data),
    ),
  );
}
