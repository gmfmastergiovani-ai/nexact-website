import type { NextRequest } from "next/server";

import { apiFromServiceResult } from "@/server/api/http";
import { parseJsonBody } from "@/server/api/request";
import { foundersPilotConvertSchema } from "@/server/founders/pilot-schemas";
import { platformApiAuthService } from "@/server/platform-api";
import {
  serviceError,
  type ServiceResult,
} from "@/server/services/service-result";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(request: NextRequest, context: RouteContext) {
  const admin = await platformApiAuthService.requireAdminWrite(request);
  if (!admin.ok) return apiFromServiceResult(admin);

  const body = await parseJsonBody<unknown>(request);
  if (!body.ok) return apiFromServiceResult(body);

  const parsed = foundersPilotConvertSchema.safeParse(body.data);
  if (!parsed.success) {
    return apiFromServiceResult(
      serviceError("VALIDATION_ERROR", "Conversão Founders inválida.", {
        issues: parsed.error.issues,
      }),
    );
  }

  const { id } = await context.params;

  try {
    const { foundersPilotService } =
      await import("@/server/founders/pilot-service");

    const result = (await foundersPilotService.convertToApplication(
      id,
      parsed.data,
      admin.data,
    )) as ServiceResult<unknown>;

    return apiFromServiceResult(result);
  } catch (error) {
    console.error("[admin-founders]", error);

    return apiFromServiceResult(
      serviceError(
        "INTERNAL_ERROR",
        "Não foi possível converter a candidatura Founders.",
      ),
    );
  }
}
