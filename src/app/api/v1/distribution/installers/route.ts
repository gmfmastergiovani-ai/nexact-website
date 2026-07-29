import type { NextRequest } from "next/server";

import {
  parseApiListQuery,
  platformApiFromServiceResult,
  platformApiListMeta,
} from "@/server/api/platform-api";
import { distributionService } from "@/server/distribution";

export async function GET(request: NextRequest) {
  const query = parseApiListQuery(request);

  return platformApiFromServiceResult(
    await distributionService.listInstallers({
      channel:
        query.filters.channel ?? request.nextUrl.searchParams.get("channel"),
      platform:
        query.filters.platform ?? request.nextUrl.searchParams.get("platform"),
      product:
        query.filters.product ?? request.nextUrl.searchParams.get("product"),
    }),
    {
      meta: {
        ...platformApiListMeta(query),
        module: "distribution-installers",
      },
      request,
    },
  );
}
