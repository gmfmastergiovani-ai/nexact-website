import type { NextRequest } from "next/server";

import {
  parseApiListQuery,
  platformApiFromServiceResult,
  platformApiListMeta,
} from "@/server/api/platform-api";
import {
  downloadCenterQuerySchema,
  downloadCenterService,
} from "@/server/downloads";
import { serviceError } from "@/server/services/service-result";

const queryValue = (
  request: NextRequest,
  filters: Record<string, string>,
  key: string,
) => filters[key] ?? request.nextUrl.searchParams.get(key) ?? undefined;

export async function GET(request: NextRequest) {
  const query = parseApiListQuery(request);
  const parsed = downloadCenterQuerySchema.partial().safeParse({
    access: queryValue(request, query.filters, "access"),
    architecture: queryValue(request, query.filters, "architecture"),
    category: queryValue(request, query.filters, "category"),
    channel: queryValue(request, query.filters, "channel"),
    includeUnavailable: queryValue(
      request,
      query.filters,
      "includeUnavailable",
    ),
    order: query.order,
    platform: queryValue(request, query.filters, "platform"),
    product: queryValue(request, query.filters, "product"),
    q: query.search ?? undefined,
    recommendedOnly: queryValue(request, query.filters, "recommendedOnly"),
    sort: query.sort ?? undefined,
  });

  if (!parsed.success) {
    return platformApiFromServiceResult(
      serviceError("VALIDATION_ERROR", "Filtros de downloads inválidos.", {
        issues: parsed.error.issues,
      }),
      { request },
    );
  }

  const result = await downloadCenterService.getCatalog(parsed.data);

  return platformApiFromServiceResult<unknown>(result, {
    meta: platformApiListMeta(query, result.ok ? result.data.total : null),
    request,
  });
}
