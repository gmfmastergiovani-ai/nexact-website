import type { NextRequest } from "next/server";

import {
  parseApiListQuery,
  platformApiFromServiceResult,
  platformApiListMeta,
} from "@/server/api/platform-api";
import { services } from "@/server/services/platform-services";

export async function GET(request: NextRequest) {
  const query = parseApiListQuery(request);

  return platformApiFromServiceResult(await services.downloads.list(), {
    meta: platformApiListMeta(query),
    request,
  });
}
