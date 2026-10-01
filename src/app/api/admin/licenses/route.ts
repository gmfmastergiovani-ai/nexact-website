import type { NextRequest } from "next/server";

import {
  assertAdminUser,
  assertAdminWriteUser,
} from "@/server/admin/admin-auth";
import { isDatabaseConfigured } from "@/server/database/prisma";
import {
  adminLicenseListQuerySchema,
  createLicenseSchema,
  licensingService,
} from "@/server/licensing";
import {
  nexactIdResponse,
  parseNexactIdBody,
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

export async function POST(request: NextRequest) {
  if (!isDatabaseConfigured()) {
    return nexactIdResponse(
      serviceError(
        "INTERNAL_ERROR",
        "DATABASE_URL não configurado para criação administrativa de licenças.",
      ),
    );
  }
  const user = await requireNexactIdUser(request);
  if (!user.ok) return nexactIdResponse(user);
  const admin = assertAdminWriteUser(user.data);
  if (!admin.ok) return nexactIdResponse(admin);
  const parsed = await parseNexactIdBody(request, createLicenseSchema);
  if (!parsed.ok) return nexactIdResponse(parsed);
  return nexactIdResponse(
    await runNexactIdAction(() =>
      licensingService.createAutomatic(parsed.data, user.data),
    ),
  );
}
