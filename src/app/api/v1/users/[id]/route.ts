import type { NextRequest } from "next/server";

import { apiFromServiceResult, apiOk } from "@/server/api/http";
import { parseJsonBody } from "@/server/api/request";
import { isDatabaseConfigured, prisma } from "@/server/database/prisma";
import { serviceError } from "@/server/services/service-result";
import { userUpdateSchema } from "@/server/validation/schemas";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: NextRequest, context: RouteContext) {
  const { id } = await context.params;

  if (!isDatabaseConfigured()) {
    return apiFromServiceResult(
      serviceError("INTERNAL_ERROR", "DATABASE_URL não configurado."),
    );
  }

  const user = await prisma.user.findFirst({
    include: { preferences: true, profile: true },
    where: { deletedAt: null, id },
  });

  if (!user)
    return apiFromServiceResult(
      serviceError("NOT_FOUND", "Usuário não encontrado."),
    );
  return apiOk(user);
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const body = await parseJsonBody<unknown>(request);
  if (!body.ok) return apiFromServiceResult(body);

  const parsed = userUpdateSchema.safeParse(body.data);
  if (!parsed.success) {
    return apiFromServiceResult(
      serviceError("VALIDATION_ERROR", "Dados inválidos."),
    );
  }

  if (!isDatabaseConfigured()) {
    return apiFromServiceResult(
      serviceError("INTERNAL_ERROR", "DATABASE_URL não configurado."),
    );
  }

  const user = await prisma.user.update({
    data: parsed.data,
    where: { id },
  });

  return apiOk(user);
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const { id } = await context.params;

  if (!isDatabaseConfigured()) {
    return apiFromServiceResult(
      serviceError("INTERNAL_ERROR", "DATABASE_URL não configurado."),
    );
  }

  const user = await prisma.user.update({
    data: { deletedAt: new Date(), status: "ARCHIVED" },
    where: { id },
  });

  return apiOk(user);
}
