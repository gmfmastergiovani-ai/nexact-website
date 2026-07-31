import type { NextRequest } from "next/server";

import { apiFromServiceResult } from "@/server/api/http";
import { assertAdminWriteUser } from "@/server/admin/admin-auth";
import { iamService } from "@/server/iam";
import {
  requireNexactIdUser,
  runNexactIdAction,
} from "@/server/nexact-id/route-handlers";
import type { ServiceResult } from "@/server/services/service-result";

export async function POST(request: NextRequest) {
  const user = await requireNexactIdUser(request);
  if (!user.ok) return apiFromServiceResult(user);

  const admin = assertAdminWriteUser(user.data);
  if (!admin.ok) return apiFromServiceResult(admin);

  return apiFromServiceResult(
    await runNexactIdAction(
      () => iamService.ensureSystemCatalog() as Promise<ServiceResult<unknown>>,
    ),
  );
}
