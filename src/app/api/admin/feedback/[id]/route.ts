import type { NextRequest } from "next/server";

import { apiFromServiceResult } from "@/server/api/http";
import { parseJsonBody } from "@/server/api/request";
import {
  assertAdminUser,
  assertAdminWriteUser,
} from "@/server/admin/admin-auth";
import { feedbackCenterService, feedbackUpdateSchema } from "@/server/feedback";
import {
  requireNexactIdUser,
  runNexactIdAction,
} from "@/server/nexact-id/route-handlers";
import type { ServiceResult } from "@/server/services/service-result";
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
    await runNexactIdAction<unknown>(
      async () =>
        (await feedbackCenterService.getFeedback(id)) as ServiceResult<unknown>,
    ),
  );
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const user = await requireNexactIdUser(request);
  if (!user.ok) return apiFromServiceResult(user);

  const admin = assertAdminWriteUser(user.data);
  if (!admin.ok) return apiFromServiceResult(admin);

  const body = await parseJsonBody<unknown>(request);
  if (!body.ok) return apiFromServiceResult(body);

  const parsed = feedbackUpdateSchema.safeParse(body.data);
  if (!parsed.success) {
    return apiFromServiceResult(
      serviceError("VALIDATION_ERROR", "Atualização de feedback inválida.", {
        issues: parsed.error.issues,
      }),
    );
  }

  const { id } = await context.params;
  return apiFromServiceResult(
    await runNexactIdAction<unknown>(
      async () =>
        (await feedbackCenterService.updateFeedback(
          id,
          parsed.data,
          user.data,
        )) as ServiceResult<unknown>,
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
    await runNexactIdAction<unknown>(
      async () =>
        (await feedbackCenterService.archiveFeedback(
          id,
          user.data,
        )) as ServiceResult<unknown>,
    ),
  );
}
