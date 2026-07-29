import type { NextRequest } from "next/server";

import {
  platformApiFromServiceResult,
  parseApiListQuery,
  platformApiListMeta,
  platformApiOk,
} from "@/server/api/platform-api";
import { isDatabaseConfigured, prisma } from "@/server/database/prisma";
import { services } from "@/server/services/platform-services";

export async function GET(request: NextRequest) {
  const query = parseApiListQuery(request);

  if (isDatabaseConfigured()) {
    const apps = await prisma.app.findMany({
      take: query.limit,
      skip: (query.page - 1) * query.limit,
      orderBy: [{ order: "asc" }, { name: "asc" }],
      where: {
        deletedAt: null,
        name: query.search
          ? { contains: query.search, mode: "insensitive" }
          : undefined,
      },
    });
    const total = await prisma.app.count({
      where: {
        deletedAt: null,
        name: query.search
          ? { contains: query.search, mode: "insensitive" }
          : undefined,
      },
    });

    return platformApiOk(apps, {
      meta: platformApiListMeta(query, total),
      request,
    });
  }

  return platformApiFromServiceResult(await services.apps.list(), {
    meta: platformApiListMeta(query),
    request,
  });
}
