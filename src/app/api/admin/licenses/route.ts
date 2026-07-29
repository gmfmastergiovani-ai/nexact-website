import type { NextRequest } from "next/server";

import { assertAdminUser } from "@/server/admin/admin-auth";
import { isDatabaseConfigured } from "@/server/database/prisma";
import {
  adminLicenseListQuerySchema,
  licensingService,
} from "@/server/licensing";
import {
  nexactIdResponse,
  requireNexactIdUser,
  runNexactIdAction,
} from "@/server/nexact-id/route-handlers";
import { serviceError } from "@/server/services/service-result";

export async function GET(request: NextRequest) {
  if (!isDatabaseConfigured()) {
    return nexactIdResponse(
      serviceError(
        "INTERNAL_ERROR",
        "DATABASE_URL não configurado para consulta administrativa de licenças.",
      ),
    );
  }

  const user = await requireNexactIdUser(request);
  if (!user.ok) return nexactIdResponse(user);

  const admin = assertAdminUser(user.data);
  if (!admin.ok) return nexactIdResponse(admin);

  const params = Object.fromEntries(
    new URL(request.url).searchParams.entries(),
  );
  const parsed = adminLicenseListQuerySchema.safeParse(params);
  if (!parsed.success) {
    return nexactIdResponse(
      serviceError("VALIDATION_ERROR", "Filtros administrativos inválidos.", {
        issues: parsed.error.issues,
      }),
    );
  }

  return nexactIdResponse(
    await runNexactIdAction(() => licensingService.listForAdmin(parsed.data)),
  );
}
