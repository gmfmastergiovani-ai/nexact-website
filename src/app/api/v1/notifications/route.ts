import { apiFromServiceResult, apiOk } from "@/server/api/http";
import { isDatabaseConfigured, prisma } from "@/server/database/prisma";
import { services } from "@/server/services/platform-services";

export async function GET() {
  if (isDatabaseConfigured()) {
    const notifications = await prisma.notification.findMany({
      orderBy: { createdAt: "desc" },
      where: { deletedAt: null },
    });

    return apiOk(notifications);
  }

  return apiFromServiceResult(await services.notifications.list());
}
