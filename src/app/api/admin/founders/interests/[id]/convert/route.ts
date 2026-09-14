import type { NextRequest } from "next/server";

import { apiFromServiceResult } from "@/server/api/http";
import { parseJsonBody } from "@/server/api/request";
import { assertAdminWriteUser } from "@/server/admin/admin-auth";
import {
  foundersPilotConvertSchema,
  foundersPilotService,
} from "@/server/founders";
import {
  requireNexactIdUser,
  runNexactIdAction,
} from "@/server/nexact-id/route-handlers";
import {
  serviceError,
  type ServiceResult,
} from "@/server/services/service-result";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(request: NextRequest, context: RouteContext) {
  const user = await requireNexactIdUser(request);
  if (!user.ok) return apiFromServiceResult(user);

  const admin = assertAdminWriteUser(user.data);
  if (!admin.ok) return apiFromServiceResult(admin);

  const body = await parseJsonBody<unknown>(request);
  if (!body.ok) return apiFromServiceResult(body);

  const parsed = foundersPilotConvertSchema.safeParse(body.data);
  if (!parsed.success) {
    return apiFromServiceResult(
      serviceError("VALIDATION_ERROR", "Conversão Founders inválida.", {
        issues: parsed.error.issues,
      }),
    );
  }

  const { id } = await context.params;

  return apiFromServiceResult(
    await runNexactIdAction<unknown>(
      async () =>
        (await foundersPilotService.convertToApplication(
          id,
          parsed.data,
          user.data,
        )) as ServiceResult<unknown>,
    ),
  );
}
