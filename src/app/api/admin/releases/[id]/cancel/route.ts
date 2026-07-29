import type { NextRequest } from "next/server";

import { apiFromServiceResult } from "@/server/api/http";
import { assertAdminWriteUser } from "@/server/admin/admin-auth";
import { releaseManagementService } from "@/server/releases";
import {
  requireNexactIdUser,
  runNexactIdAction,
} from "@/server/nexact-id/route-handlers";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(request: NextRequest, context: RouteContext) {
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
