import type { NextRequest } from "next/server";

import { parseJsonBody } from "@/server/api/request";
import {
  parseApiListQuery,
  platformApiFromServiceResult,
  platformApiListMeta,
} from "@/server/api/platform-api";
import {
  feedbackCenterService,
  feedbackCreateSchema,
  feedbackListQuerySchema,
} from "@/server/feedback";
import { serviceError } from "@/server/services/service-result";
import { requireNexactIdUser } from "@/server/nexact-id/route-handlers";

export async function GET(request: NextRequest) {
  const query = parseApiListQuery(request);
  const parsed = feedbackListQuerySchema.partial().safeParse({
    category: query.filters.category,
    channel: query.filters.channel,
    order: query.order,
    platform: query.filters.platform,
    priority: query.filters.priority,
    product: query.filters.product,
    q: query.search ?? undefined,
    sort: query.sort ?? undefined,
    status: query.filters.status,
  });

  if (!parsed.success) {
    return platformApiFromServiceResult(
      serviceError("VALIDATION_ERROR", "Filtros de feedback inválidos.", {
        issues: parsed.error.issues,
      }),
      { request },
    );
  }

  const result = await feedbackCenterService.listFeedbacks(parsed.data);

  return platformApiFromServiceResult<unknown>(result, {
    meta: platformApiListMeta(query, result.ok ? result.data.total : null),
    request,
  });
}

export async function POST(request: NextRequest) {
  const user = request.headers.has("authorization")
    ? await requireNexactIdUser(request)
    : null;
  if (user && !user.ok) {
    return platformApiFromServiceResult(user, { request });
  }

  const body = await parseJsonBody<unknown>(request);
  if (!body.ok) return platformApiFromServiceResult(body, { request });

  const parsed = feedbackCreateSchema.safeParse(body.data);
  if (!parsed.success) {
    return platformApiFromServiceResult(
      serviceError("VALIDATION_ERROR", "Feedback inválido.", {
        issues: parsed.error.flatten(),
      }),
      { request },
    );
  }

  return platformApiFromServiceResult(
    await feedbackCenterService.createFeedback(parsed.data, user?.data),
    {
      meta: {
        module: "feedback",
      },
      request,
      status: 201,
    },
  );
}
