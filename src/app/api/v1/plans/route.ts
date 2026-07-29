import type { NextRequest } from "next/server";

import {
  parseApiListQuery,
  platformApiFromServiceResult,
  platformApiListMeta,
  platformApiOk,
} from "@/server/api/platform-api";
import { isDatabaseConfigured, prisma } from "@/server/database/prisma";
import { services } from "@/server/services/platform-services";

export async function GET(request: NextRequest) {
  const query = parseApiListQuery(request);

  if (isDatabaseConfigured()) {
    const plans = await prisma.plan.findMany({
      take: query.limit,
      skip: (query.page - 1) * query.limit,
      orderBy: { name: "asc" },
      where: { deletedAt: null },
    });
    const total = await prisma.plan.count({ where: { deletedAt: null } });

    return platformApiOk(plans, {
      meta: platformApiListMeta(query, total),
      request,
    });
  }

  return platformApiFromServiceResult(await services.plans.list(), {
    meta: platformApiListMeta(query),
    request,
  });
}
