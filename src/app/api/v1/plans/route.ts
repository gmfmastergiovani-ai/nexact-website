import { apiFromServiceResult, apiOk } from "@/server/api/http";
import { isDatabaseConfigured, prisma } from "@/server/database/prisma";
import { services } from "@/server/services/platform-services";

export async function GET() {
  if (isDatabaseConfigured()) {
    const plans = await prisma.plan.findMany({
      orderBy: { name: "asc" },
      where: { deletedAt: null },
    });

    return apiOk(plans);
  }

  return apiFromServiceResult(await services.plans.list());
}
