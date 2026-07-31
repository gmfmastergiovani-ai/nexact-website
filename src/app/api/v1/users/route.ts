import type { NextRequest } from "next/server";

import { apiFromServiceResult } from "@/server/api/http";
import { parseJsonBody } from "@/server/api/request";
import {
  parseApiListQuery,
  platformApiFromServiceResult,
  platformApiListMeta,
  platformApiOk,
} from "@/server/api/platform-api";
import { isDatabaseConfigured, prisma } from "@/server/database/prisma";
import { identityManagementService } from "@/server/identity-management";
import type { ServiceResult } from "@/server/services/service-result";
import { serviceError } from "@/server/services/service-result";
import { registerSchema } from "@/server/validation/schemas";

export async function GET(request: NextRequest) {
  const query = parseApiListQuery(request);
  const result = await identityManagementService.listUsers({
    order: query.order,
    q: query.search ?? undefined,
    sort:
      query.sort === "email" || query.sort === "name"
        ? query.sort
        : "createdAt",
  });

  return platformApiFromServiceResult(result as ServiceResult<unknown>, {
    meta: platformApiListMeta(query),
    request,
  });
}

export async function POST(request: NextRequest) {
  const body = await parseJsonBody<unknown>(request);
  if (!body.ok) return apiFromServiceResult(body);

  const parsed = registerSchema.safeParse(body.data);
  if (!parsed.success) {
    return apiFromServiceResult(
      serviceError("VALIDATION_ERROR", "Dados de usuário inválidos.", {
        issues: parsed.error.flatten(),
      }),
    );
  }

  if (!isDatabaseConfigured()) {
    return apiFromServiceResult(
      serviceError(
        "INTERNAL_ERROR",
        "DATABASE_URL não configurado para criação real de usuários.",
      ),
    );
  }

  const user = await prisma.user.create({
    data: {
      email: parsed.data.email,
      fullName: parsed.data.fullName,
      nexactId: `nxt_${crypto.randomUUID()}`,
      preferences: { create: {} },
      profile: { create: {} },
      supabaseAuthId: `pending-${crypto.randomUUID()}`,
    },
    select: {
      createdAt: true,
      email: true,
      fullName: true,
      id: true,
      role: true,
      status: true,
    },
  });

  return platformApiOk(user, {
    meta: {
      module: "users",
    },
    request,
    status: 201,
  });
}
