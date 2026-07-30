import type { NextRequest } from "next/server";

import { platformApiFromServiceResult } from "@/server/api/platform-api";
import {
  downloadCenterQuerySchema,
  downloadCenterService,
} from "@/server/downloads";
import { serviceError } from "@/server/services/service-result";

export async function GET(request: NextRequest) {
  const params = Object.fromEntries(request.nextUrl.searchParams.entries());
  const parsed = downloadCenterQuerySchema.partial().safeParse(params);
  if (!parsed.success) {
    return platformApiFromServiceResult(
      serviceError("VALIDATION_ERROR", "Filtros de download inválidos.", {
        issues: parsed.error.issues,
      }),
      { request },
    );
  }

  return platformApiFromServiceResult<unknown>(
    await downloadCenterService.getLatest(parsed.data),
    { request },
  );
}
