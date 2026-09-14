import type { NextRequest } from "next/server";
import { z } from "zod";

import { apiFromServiceResult } from "@/server/api/http";
import { assertAdminUser } from "@/server/admin/admin-auth";
import {
  foundersPilotInterestStatusSchema,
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

const querySchema = z.object({
  q: z.string().trim().min(1).max(120).optional(),
  status: foundersPilotInterestStatusSchema.optional(),
});

export async function GET(request: NextRequest) {
  const user = await requireNexactIdUser(request);
  if (!user.ok) return apiFromServiceResult(user);

  const admin = assertAdminUser(user.data);
  if (!admin.ok) return apiFromServiceResult(admin);

  const parsed = querySchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams.entries()),
  );

  if (!parsed.success) {
    return apiFromServiceResult(
      serviceError("VALIDATION_ERROR", "Filtros Founders inválidos.", {
        issues: parsed.error.issues,
      }),
    );
  }

  return apiFromServiceResult(
    await runNexactIdAction<unknown>(
      async () =>
        (await foundersPilotService.listInterests(
          parsed.data,
        )) as ServiceResult<unknown>,
    ),
  );
}
