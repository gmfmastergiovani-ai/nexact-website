import type { NextRequest } from "next/server";

import {
  platformApiFromServiceResult,
  parseApiListQuery,
  platformApiListMeta,
} from "@/server/api/platform-api";
import { catalogService } from "@/server/catalog";
import type { ServiceResult } from "@/server/services/service-result";

export async function GET(request: NextRequest) {
  const query = parseApiListQuery(request);

  return platformApiFromServiceResult(
    (await catalogService.listProducts({
      order: query.order,
      q: query.search ?? undefined,
      sort: query.sort === "name" ? "name" : "order",
    })) as ServiceResult<unknown>,
    {
      meta: platformApiListMeta(query),
      request,
    },
  );
}
