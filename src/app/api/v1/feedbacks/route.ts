import type { NextRequest } from "next/server";

import { apiFromServiceResult, apiOk } from "@/server/api/http";
import { parseJsonBody } from "@/server/api/request";
import { isDatabaseConfigured, prisma } from "@/server/database/prisma";
import { services } from "@/server/services/platform-services";
import { serviceError } from "@/server/services/service-result";
import { feedbackSchema } from "@/server/validation/schemas";

export async function GET() {
  if (isDatabaseConfigured()) {
    const feedbacks = await prisma.feedback.findMany({
      include: { app: true, attachments: true, comments: true },
      orderBy: { createdAt: "desc" },
      where: { deletedAt: null },
    });

    return apiOk(feedbacks);
  }

  return apiFromServiceResult(await services.feedbacks.list());
}

export async function POST(request: NextRequest) {
  const body = await parseJsonBody<unknown>(request);
  if (!body.ok) return apiFromServiceResult(body);

  const parsed = feedbackSchema.safeParse(body.data);
  if (!parsed.success) {
    return apiFromServiceResult(
      serviceError("VALIDATION_ERROR", "Feedback inválido.", {
        issues: parsed.error.flatten(),
      }),
    );
  }

  if (!isDatabaseConfigured()) {
    return apiFromServiceResult(
      serviceError(
        "INTERNAL_ERROR",
        "DATABASE_URL não configurado para criação real de feedbacks.",
      ),
    );
  }

  const fallbackUser = await prisma.user.findFirst({
    where: { deletedAt: null },
  });
  if (!fallbackUser) {
    return apiFromServiceResult(
      serviceError(
        "NOT_FOUND",
        "Nenhum usuário disponível para associar o feedback.",
      ),
    );
  }

  const feedback = await prisma.feedback.create({
    data: {
      appId: parsed.data.appId,
      authorId: fallbackUser.id,
      description: parsed.data.description,
      title: parsed.data.title,
    },
  });

  return apiOk(feedback, { status: 201 });
}
