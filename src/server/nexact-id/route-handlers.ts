import type { NextRequest } from "next/server";
import type { z } from "zod";

import { apiFromServiceResult } from "@/server/api/http";
import { parseJsonBody } from "@/server/api/request";
import {
  serviceError,
  type ServiceResult,
} from "@/server/services/service-result";

import { getBearerToken, getNexactIdClientContext } from "./context";
import { nexactIdService } from "./service";

export async function parseNexactIdBody<T extends z.ZodType>(
  request: NextRequest,
  schema: T,
) {
  const body = await parseJsonBody<unknown>(request);
  if (!body.ok) return body;

  const parsed = schema.safeParse(body.data);
  if (!parsed.success) {
    return serviceError("VALIDATION_ERROR", "Dados inválidos.", {
      issues: parsed.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  return { data: parsed.data as z.infer<T>, ok: true as const };
}

export async function requireNexactIdUser(request: NextRequest) {
  const accessToken = getBearerToken(request);
  if (!accessToken) {
    return serviceError("UNAUTHORIZED", "Token de acesso não informado.");
  }

  return nexactIdService.getAuthenticatedUser(accessToken);
}

export function nexactIdContext(request: NextRequest) {
  return getNexactIdClientContext(request);
}

export const nexactIdResponse = apiFromServiceResult;

export async function runNexactIdAction<T>(
  operation: () => Promise<ServiceResult<T>>,
): Promise<ServiceResult<T>> {
  try {
    return await operation();
  } catch (error) {
    console.error("[NEXACT ID]", error);

    return serviceError(
      "INTERNAL_ERROR",
      "Não foi possível processar a solicitação do NEXACT ID.",
    );
  }
}
