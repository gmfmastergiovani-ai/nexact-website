import type { NextRequest } from "next/server";
import { z } from "zod";

import { apiFromServiceResult } from "@/server/api/http";
import { foundersPilotInterestStatusSchema } from "@/server/founders/pilot-schemas";
import { platformApiAuthService } from "@/server/platform-api";
import {
  serviceError,
  type ServiceResult,
} from "@/server/services/service-result";

const querySchema = z.object({
  q: z.string().trim().min(1).max(120).optional(),
  status: foundersPilotInterestStatusSchema.optional(),
});

export async function GET(request: NextRequest) {
  const admin = await platformApiAuthService.requireAdminRead(request);
  if (!admin.ok) return apiFromServiceResult(admin);

  const parsed = querySchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams.entries()),
  );

  if (!parsed.success) {
    return apiFromServiceResult(
      serviceError("VALIDATION_ERROR", "Filtros Founders inválidos.", {
        issues: parsed.error.issues,
      }),
    );
  }

  try {
    const { foundersPilotService } =
      await import("@/server/founders/pilot-service");

    return apiFromServiceResult(
      (await foundersPilotService.listInterests(
        parsed.data,
      )) as ServiceResult<unknown>,
    );
  } catch (error) {
    console.error("[admin-founders]", error);

    return apiFromServiceResult(
      serviceError(
        "INTERNAL_ERROR",
        "Não foi possível carregar a Interest List do NEXACT Founders.",
      ),
    );
  }
}
