import type { NextRequest } from "next/server";

import { apiFromServiceResult } from "@/server/api/http";
import { assertAdminWriteUser } from "@/server/admin/admin-auth";
import { identityManagementService } from "@/server/identity-management";
import {
  requireNexactIdUser,
  runNexactIdAction,
} from "@/server/nexact-id/route-handlers";
import type { ServiceResult } from "@/server/services/service-result";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function DELETE(request: NextRequest, context: RouteContext) {
  const user = await requireNexactIdUser(request);
  if (!user.ok) return apiFromServiceResult(user);

  const admin = assertAdminWriteUser(user.data);
  if (!admin.ok) return apiFromServiceResult(admin);

  const { id } = await context.params;
  return apiFromServiceResult(
    await runNexactIdAction(
      () =>
        identityManagementService.cancelInvitation(id, user.data) as Promise<
          ServiceResult<unknown>
        >,
    ),
  );
}
