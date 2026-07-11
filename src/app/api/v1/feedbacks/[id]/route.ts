import type { NextRequest } from "next/server";

import { apiFromServiceResult, apiOk } from "@/server/api/http";
import { parseJsonBody } from "@/server/api/request";
import { isDatabaseConfigured, prisma } from "@/server/database/prisma";
import { serviceError } from "@/server/services/service-result";
import { feedbackSchema } from "@/server/validation/schemas";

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

  const feedback = await prisma.feedback.findFirst({
    include: { app: true, attachments: true, comments: true },
    where: { deletedAt: null, id },
  });

  if (!feedback) {
    return apiFromServiceResult(
      serviceError("NOT_FOUND", "Feedback não encontrado."),
    );
  }

  return apiOk(feedback);
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const body = await parseJsonBody<unknown>(request);
  if (!body.ok) return apiFromServiceResult(body);

  const parsed = feedbackSchema.partial().safeParse(body.data);
  if (!parsed.success) {
    return apiFromServiceResult(
      serviceError("VALIDATION_ERROR", "Feedback inválido."),
    );
  }

  if (!isDatabaseConfigured()) {
    return apiFromServiceResult(
      serviceError("INTERNAL_ERROR", "DATABASE_URL não configurado."),
    );
  }

  const feedback = await prisma.feedback.update({
    data: parsed.data,
    where: { id },
  });

  return apiOk(feedback);
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const { id } = await context.params;

  if (!isDatabaseConfigured()) {
    return apiFromServiceResult(
      serviceError("INTERNAL_ERROR", "DATABASE_URL não configurado."),
    );
  }

  const feedback = await prisma.feedback.update({
    data: { archivedAt: new Date(), deletedAt: new Date(), status: "ARCHIVED" },
    where: { id },
  });

  return apiOk(feedback);
}
