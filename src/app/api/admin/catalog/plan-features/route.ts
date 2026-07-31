import type { NextRequest } from "next/server";

import { apiFromServiceResult } from "@/server/api/http";
import { parseJsonBody } from "@/server/api/request";
import { assertAdminWriteUser } from "@/server/admin/admin-auth";
import { catalogService, linkPlanFeatureSchema } from "@/server/catalog";
import {
  requireNexactIdUser,
  runNexactIdAction,
} from "@/server/nexact-id/route-handlers";
import type { ServiceResult } from "@/server/services/service-result";
import { serviceError } from "@/server/services/service-result";

export async function POST(request: NextRequest) {
  const user = await requireNexactIdUser(request);
  if (!user.ok) return apiFromServiceResult(user);

  const admin = assertAdminWriteUser(user.data);
  if (!admin.ok) return apiFromServiceResult(admin);

  const body = await parseJsonBody<unknown>(request);
  if (!body.ok) return apiFromServiceResult(body);

  const parsed = linkPlanFeatureSchema.safeParse(body.data);
  if (!parsed.success) {
    return apiFromServiceResult(
      serviceError("VALIDATION_ERROR", "Associação de recurso inválida.", {
        issues: parsed.error.issues,
      }),
    );
  }

  return apiFromServiceResult(
    await runNexactIdAction(
      () =>
        catalogService.linkFeatureToPlan(parsed.data, user.data) as Promise<
          ServiceResult<unknown>
        >,
    ),
  );
}
