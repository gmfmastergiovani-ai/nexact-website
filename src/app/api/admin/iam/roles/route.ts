import type { NextRequest } from "next/server";

import { apiFromServiceResult } from "@/server/api/http";
import { parseJsonBody } from "@/server/api/request";
import {
  assertAdminUser,
  assertAdminWriteUser,
} from "@/server/admin/admin-auth";
import {
  createIamRoleSchema,
  iamListQuerySchema,
  iamService,
} from "@/server/iam";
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

  const parsed = iamListQuerySchema
    .partial()
    .safeParse(Object.fromEntries(request.nextUrl.searchParams.entries()));
  if (!parsed.success) {
    return apiFromServiceResult(
      serviceError("VALIDATION_ERROR", "Filtros de papéis inválidos.", {
        issues: parsed.error.issues,
      }),
    );
  }

  return apiFromServiceResult(
    await runNexactIdAction(
      () =>
        iamService.listRoles(parsed.data) as Promise<ServiceResult<unknown>>,
    ),
  );
}

export async function POST(request: NextRequest) {
  const user = await requireNexactIdUser(request);
  if (!user.ok) return apiFromServiceResult(user);

  const admin = assertAdminWriteUser(user.data);
  if (!admin.ok) return apiFromServiceResult(admin);

  const body = await parseJsonBody<unknown>(request);
  if (!body.ok) return apiFromServiceResult(body);

  const parsed = createIamRoleSchema.safeParse(body.data);
  if (!parsed.success) {
    return apiFromServiceResult(
      serviceError("VALIDATION_ERROR", "Papel inválido.", {
        issues: parsed.error.issues,
      }),
    );
  }

  return apiFromServiceResult(
    await runNexactIdAction(
      () =>
        iamService.createRole(parsed.data, user.data) as Promise<
          ServiceResult<unknown>
        >,
    ),
  );
}
