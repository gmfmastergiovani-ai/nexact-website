import type { NextRequest } from "next/server";

import { apiFromServiceResult } from "@/server/api/http";
import { assertAdminUser } from "@/server/admin/admin-auth";
import {
  requireNexactIdUser,
  runNexactIdAction,
} from "@/server/nexact-id/route-handlers";
import { observabilityService } from "@/server/observability";
import type { ServiceResult } from "@/server/services/service-result";

export async function GET(request: NextRequest) {
  const user = await requireNexactIdUser(request);
  if (!user.ok) return apiFromServiceResult(user);

  const admin = assertAdminUser(user.data);
  if (!admin.ok) return apiFromServiceResult(admin);

  return apiFromServiceResult(
    await runNexactIdAction(
      () =>
        observabilityService.getDashboard() as Promise<ServiceResult<unknown>>,
    ),
  );
}
