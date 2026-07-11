import { apiFromServiceResult, apiOk } from "@/server/api/http";
import { isDatabaseConfigured, prisma } from "@/server/database/prisma";
import { services } from "@/server/services/platform-services";

export async function GET() {
  if (isDatabaseConfigured()) {
    const apps = await prisma.app.findMany({
      orderBy: [{ order: "asc" }, { name: "asc" }],
      where: { deletedAt: null },
    });

    return apiOk(apps);
  }

  return apiFromServiceResult(await services.apps.list());
}
