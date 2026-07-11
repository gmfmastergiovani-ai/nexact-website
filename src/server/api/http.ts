import { NextResponse } from "next/server";

import type { ServiceResult } from "@/server/services/service-result";

export const apiOk = <T>(data: T, init?: ResponseInit) =>
  NextResponse.json({ data, ok: true }, init);

export const apiFromServiceResult = <T>(result: ServiceResult<T>) => {
  if (result.ok) return apiOk(result.data);

  const statusByCode = {
    CONFLICT: 409,
    FORBIDDEN: 403,
    INTERNAL_ERROR: 500,
    NOT_FOUND: 404,
    RATE_LIMITED: 429,
    UNAUTHORIZED: 401,
    VALIDATION_ERROR: 400,
  } satisfies Record<typeof result.error.code, number>;

  return NextResponse.json(
    { error: result.error, ok: false },
    { status: statusByCode[result.error.code] },
  );
};
