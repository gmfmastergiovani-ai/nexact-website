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
import { services } from "@/server/services/platform-services";
import { serviceError } from "@/server/services/service-result";
import { registerSchema } from "@/server/validation/schemas";

export async function GET(request: NextRequest) {
  const query = parseApiListQuery(request);

  if (isDatabaseConfigured()) {
    const users = await prisma.user.findMany({
      take: query.limit,
      skip: (query.page - 1) * query.limit,
      orderBy: { createdAt: "desc" },
      select: {
        companyId: true,
        createdAt: true,
        email: true,
        fullName: true,
        id: true,
        role: true,
        status: true,
        updatedAt: true,
      },
      where: {
        deletedAt: null,
        email: query.search
          ? { contains: query.search, mode: "insensitive" }
          : undefined,
      },
    });
    const total = await prisma.user.count({
      where: {
        deletedAt: null,
        email: query.search
          ? { contains: query.search, mode: "insensitive" }
          : undefined,
      },
    });

    return platformApiOk(users, {
      meta: platformApiListMeta(query, total),
      request,
    });
  }

  return platformApiFromServiceResult(await services.users.list(), {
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
