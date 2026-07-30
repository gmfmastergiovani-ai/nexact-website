import type { NextRequest } from "next/server";

import { parseJsonBody } from "@/server/api/request";
import { platformApiFromServiceResult } from "@/server/api/platform-api";
import { feedbackCenterService, feedbackUpdateSchema } from "@/server/feedback";
import { serviceError } from "@/server/services/service-result";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;

  return platformApiFromServiceResult<unknown>(
    await feedbackCenterService.getFeedback(id),
    { request },
  );
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const body = await parseJsonBody<unknown>(request);
  if (!body.ok) return platformApiFromServiceResult(body, { request });

  const parsed = feedbackUpdateSchema.safeParse(body.data);
  if (!parsed.success) {
    return platformApiFromServiceResult(
      serviceError("VALIDATION_ERROR", "Feedback inválido.", {
        issues: parsed.error.flatten(),
      }),
      { request },
    );
  }

  return platformApiFromServiceResult<unknown>(
    await feedbackCenterService.updateFeedback(id, parsed.data),
    { request },
  );
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;

  return platformApiFromServiceResult<unknown>(
    await feedbackCenterService.archiveFeedback(id),
    { request },
  );
}
