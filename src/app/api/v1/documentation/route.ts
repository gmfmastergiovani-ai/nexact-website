import { apiFromServiceResult, apiOk } from "@/server/api/http";
import { isDatabaseConfigured, prisma } from "@/server/database/prisma";
import { services } from "@/server/services/platform-services";

export async function GET() {
  if (isDatabaseConfigured()) {
    const articles = await prisma.documentationArticle.findMany({
      include: { app: true, category: true },
      orderBy: { updatedAt: "desc" },
      where: { deletedAt: null },
    });

    return apiOk(articles);
  }

  return apiFromServiceResult(await services.documentation.list());
}
