import type { NextRequest } from "next/server";

import { assertAdminUser } from "@/server/admin/admin-auth";
import { apiFromServiceResult } from "@/server/api/http";
import {
  requireNexactIdUser,
  runNexactIdAction,
} from "@/server/nexact-id/route-handlers";
import { remoteConfigService } from "@/server/remote-config";

export async function GET(request: NextRequest) {
  const user = await requireNexactIdUser(request);
  if (!user.ok) return apiFromServiceResult(user);
  const admin = assertAdminUser(user.data);
  if (!admin.ok) return apiFromServiceResult(admin);
  return apiFromServiceResult(
    await runNexactIdAction(() =>
      remoteConfigService.history({
        featureFlagId:
          request.nextUrl.searchParams.get("featureFlagId") ?? undefined,
        remoteConfigurationId:
          request.nextUrl.searchParams.get("remoteConfigurationId") ??
          undefined,
      }),
    ),
  );
}
