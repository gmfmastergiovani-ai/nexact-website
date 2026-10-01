import type { NextRequest } from "next/server";

import { isDatabaseConfigured } from "@/server/database/prisma";
import {
  createSelfServiceLicenseSchema,
  licenseListQuerySchema,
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
        "DATABASE_URL não configurado para consulta real de licenças.",
      ),
    );
  }

  const user = await requireNexactIdUser(request);
  if (!user.ok) return nexactIdResponse(user);

  const params = Object.fromEntries(
    new URL(request.url).searchParams.entries(),
  );
  const parsed = licenseListQuerySchema.safeParse(params);
  if (!parsed.success) {
    return nexactIdResponse(
      serviceError("VALIDATION_ERROR", "Filtros de licenças inválidos.", {
        issues: parsed.error.issues,
      }),
    );
  }

  return nexactIdResponse(
    await runNexactIdAction(() =>
      licensingService.listForUser(user.data, parsed.data),
    ),
  );
}

export async function POST(request: NextRequest) {
  if (!isDatabaseConfigured()) {
    return nexactIdResponse(
      serviceError(
        "INTERNAL_ERROR",
        "DATABASE_URL não configurado para criação real de licenças.",
      ),
    );
  }

  const user = await requireNexactIdUser(request);
  if (!user.ok) return nexactIdResponse(user);

  const parsed = await parseNexactIdBody(
    request,
    createSelfServiceLicenseSchema,
  );
  if (!parsed.ok) return nexactIdResponse(parsed);

  return nexactIdResponse(
    await runNexactIdAction(() =>
      licensingService.createSelfService(parsed.data, user.data),
    ),
  );
}
