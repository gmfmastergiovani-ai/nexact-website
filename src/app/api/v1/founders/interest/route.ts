import type { NextRequest } from "next/server";

import { apiFromServiceResult } from "@/server/api/http";
import { parseJsonBody } from "@/server/api/request";
import {
  foundersInterestSchema,
  foundersInterestService,
} from "@/server/founders";
import { serviceError } from "@/server/services/service-result";

const getRequestIp = (request: NextRequest) =>
  request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
  request.headers.get("x-real-ip") ??
  null;

export async function POST(request: NextRequest) {
  const body = await parseJsonBody<unknown>(request);
  if (!body.ok) return apiFromServiceResult(body);

  const parsed = foundersInterestSchema.safeParse(body.data);
  if (!parsed.success) {
    return apiFromServiceResult(
      serviceError("VALIDATION_ERROR", "Dados de interesse inválidos.", {
        issues: parsed.error.flatten(),
      }),
    );
  }

  return apiFromServiceResult<unknown>(
    await foundersInterestService.register(parsed.data, {
      ipAddress: getRequestIp(request),
      userAgent: request.headers.get("user-agent"),
    }),
  );
}
