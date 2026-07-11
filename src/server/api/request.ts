import type { NextRequest } from "next/server";

import {
  serviceError,
  serviceOk,
  type ServiceResult,
} from "@/server/services/service-result";

export const parseJsonBody = async <T>(
  request: NextRequest,
): Promise<ServiceResult<T>> => {
  try {
    return serviceOk((await request.json()) as T);
  } catch {
    return serviceError("VALIDATION_ERROR", "JSON inválido.");
  }
};
