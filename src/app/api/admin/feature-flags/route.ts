import type { NextRequest } from "next/server";

import {
  assertAdminSettingsUser,
  assertAdminUser,
} from "@/server/admin/admin-auth";
import { apiFromServiceResult } from "@/server/api/http";
import { parseJsonBody } from "@/server/api/request";
import {
  createFeatureFlagSchema,
  remoteConfigService,
  updateFeatureFlagSchema,
} from "@/server/remote-config";
import {
  requireNexactIdUser,
  runNexactIdAction,
} from "@/server/nexact-id/route-handlers";
import { serviceError } from "@/server/services/service-result";

export async function GET(request: NextRequest) {
  const user = await requireNexactIdUser(request);
  if (!user.ok) return apiFromServiceResult(user);
  const admin = assertAdminUser(user.data);
  if (!admin.ok) return apiFromServiceResult(admin);
  return apiFromServiceResult(
    await remoteConfigService.listFeatureFlags({
      appId: request.nextUrl.searchParams.get("appId") ?? undefined,
      q: request.nextUrl.searchParams.get("q") ?? undefined,
      status: request.nextUrl.searchParams.get("status") ?? undefined,
    }),
  );
}

export async function POST(request: NextRequest) {
  const user = await requireNexactIdUser(request);
  if (!user.ok) return apiFromServiceResult(user);
  const admin = assertAdminSettingsUser(user.data);
  if (!admin.ok) return apiFromServiceResult(admin);
  const body = await parseJsonBody<unknown>(request);
  if (!body.ok) return apiFromServiceResult(body);
  const parsed = createFeatureFlagSchema.safeParse(body.data);
  if (!parsed.success)
    return apiFromServiceResult(
      serviceError("VALIDATION_ERROR", "Feature Flag inválida.", {
        issues: parsed.error.issues,
      }),
    );
  return apiFromServiceResult(
    await runNexactIdAction(() =>
      remoteConfigService.createFeatureFlag(parsed.data, user.data),
    ),
  );
}

export async function PATCH(request: NextRequest) {
  const user = await requireNexactIdUser(request);
  if (!user.ok) return apiFromServiceResult(user);
  const admin = assertAdminSettingsUser(user.data);
  if (!admin.ok) return apiFromServiceResult(admin);
  const body = await parseJsonBody<unknown>(request);
  if (!body.ok) return apiFromServiceResult(body);
  const parsed = updateFeatureFlagSchema.safeParse(body.data);
  if (!parsed.success)
    return apiFromServiceResult(
      serviceError("VALIDATION_ERROR", "Alteração de Feature Flag inválida.", {
        issues: parsed.error.issues,
      }),
    );
  return apiFromServiceResult(
    await runNexactIdAction(() =>
      remoteConfigService.updateFeatureFlag(parsed.data, user.data),
    ),
  );
}

export async function DELETE(request: NextRequest) {
  const user = await requireNexactIdUser(request);
  if (!user.ok) return apiFromServiceResult(user);
  const admin = assertAdminSettingsUser(user.data);
  if (!admin.ok) return apiFromServiceResult(admin);
  const id = request.nextUrl.searchParams.get("id");
  if (!id)
    return apiFromServiceResult(
      serviceError("VALIDATION_ERROR", "Identificador não informado."),
    );
  return apiFromServiceResult(
    await runNexactIdAction(() =>
      remoteConfigService.deleteFeatureFlag(id, user.data),
    ),
  );
}
