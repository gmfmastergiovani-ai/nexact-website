import { apiFromServiceResult, apiOk } from "@/server/api/http";
import { isDatabaseConfigured, prisma } from "@/server/database/prisma";
import { services } from "@/server/services/platform-services";

export async function GET() {
  if (isDatabaseConfigured()) {
    const licenses = await prisma.license.findMany({
      include: { app: true, history: true, plan: true },
      orderBy: { createdAt: "desc" },
      where: { deletedAt: null },
    });

    return apiOk(licenses);
  }

  return apiFromServiceResult(await services.licenses.list());
}
