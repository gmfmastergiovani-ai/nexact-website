import type { NextRequest } from "next/server";

import {
  parseApiListQuery,
  platformApiFromServiceResult,
  platformApiListMeta,
} from "@/server/api/platform-api";
import { identityManagementService } from "@/server/identity-management";
import type { ServiceResult } from "@/server/services/service-result";

export async function GET(request: NextRequest) {
  const query = parseApiListQuery(request);

  return platformApiFromServiceResult(
    (await identityManagementService.listOrganizations({
      order: query.order,
      q: query.search ?? undefined,
      sort: query.sort === "name" ? "name" : "createdAt",
    })) as ServiceResult<unknown>,
    {
      meta: platformApiListMeta(query),
      request,
    },
  );
}
