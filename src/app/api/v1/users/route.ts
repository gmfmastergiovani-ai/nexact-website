import type { NextRequest } from "next/server";

import { apiFromServiceResult, apiOk } from "@/server/api/http";
import { parseJsonBody } from "@/server/api/request";
import { isDatabaseConfigured, prisma } from "@/server/database/prisma";
import { services } from "@/server/services/platform-services";
import { serviceError } from "@/server/services/service-result";
import { registerSchema } from "@/server/validation/schemas";

export async function GET() {
  if (isDatabaseConfigured()) {
    const users = await prisma.user.findMany({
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
      where: { deletedAt: null },
    });

    return apiOk(users);
  }

  return apiFromServiceResult(await services.users.list());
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

  return apiOk(user, { status: 201 });
}
