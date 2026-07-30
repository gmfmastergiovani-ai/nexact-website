import type { NextRequest } from "next/server";

import { apiFromServiceResult } from "@/server/api/http";
import { assertAdminUser } from "@/server/admin/admin-auth";
import {
  downloadCenterQuerySchema,
  downloadCenterService,
} from "@/server/downloads";
import {
  requireNexactIdUser,
  runNexactIdAction,
} from "@/server/nexact-id/route-handlers";
import type { ServiceResult } from "@/server/services/service-result";
import { serviceError } from "@/server/services/service-result";

export async function GET(request: NextRequest) {
  const user = await requireNexactIdUser(request);
  if (!user.ok) return apiFromServiceResult(user);

  const admin = assertAdminUser(user.data);
  if (!admin.ok) return apiFromServiceResult(admin);

  const parsed = downloadCenterQuerySchema
    .partial()
    .safeParse(Object.fromEntries(request.nextUrl.searchParams.entries()));
  if (!parsed.success) {
    return apiFromServiceResult(
      serviceError("VALIDATION_ERROR", "Filtros de downloads inválidos.", {
        issues: parsed.error.issues,
      }),
    );
  }

  return apiFromServiceResult(
    await runNexactIdAction<unknown>(
      async () =>
        (await downloadCenterService.getCatalog(
          parsed.data,
        )) as ServiceResult<unknown>,
    ),
  );
}
