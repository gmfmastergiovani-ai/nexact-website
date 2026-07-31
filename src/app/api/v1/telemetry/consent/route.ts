import type { NextRequest } from "next/server";

import { parseJsonBody } from "@/server/api/request";
import { platformApiFromServiceResult } from "@/server/api/platform-api";
import { serviceError } from "@/server/services/service-result";
import { telemetryService } from "@/server/telemetry";

export async function GET(request: NextRequest) {
  const search = request.nextUrl.searchParams;
  const appId = search.get("appId");
  const subjectId = search.get("subjectId");

  if (!appId || !subjectId) {
    return platformApiFromServiceResult(
      serviceError(
        "VALIDATION_ERROR",
        "Informe appId e subjectId para consultar o consentimento.",
      ),
      { request },
    );
  }

  return platformApiFromServiceResult(
    await telemetryService.getConsentStatus({ appId, subjectId }),
    {
      meta: { module: "telemetry", privacy: "opt-in" },
      request,
    },
  );
}

export async function POST(request: NextRequest) {
  const body = await parseJsonBody<unknown>(request);
  if (!body.ok) return platformApiFromServiceResult(body, { request });

  return platformApiFromServiceResult(
    await telemetryService.setConsent(body.data),
    {
      meta: { module: "telemetry", privacy: "opt-in" },
      request,
      status: 201,
    },
  );
}
