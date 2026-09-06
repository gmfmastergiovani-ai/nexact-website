import { createHash, randomUUID } from "node:crypto";
import type { NextRequest } from "next/server";

import { isDatabaseConfigured } from "@/server/database/prisma";
import {
  issueProductionEntitlement,
  licensingService,
  acquireEntitlementSchema,
} from "@/server/licensing";
import {
  nexactIdResponse,
  requireNexactIdUser,
  runNexactIdAction,
} from "@/server/nexact-id/route-handlers";
import { checkRateLimit } from "@/server/middleware/rate-limit";
import { serviceError, serviceOk } from "@/server/services/service-result";

export async function POST(request: NextRequest) {
  const requestId = randomUUID();
  const startedAt = performance.now();
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (!Number.isFinite(contentLength) || contentLength > 8_192) {
    return nexactIdResponse(
      serviceError(
        "VALIDATION_ERROR",
        "Payload de entitlement excede o limite permitido.",
      ),
    );
  }
  if (!isDatabaseConfigured()) {
    return nexactIdResponse(
      serviceError(
        "INTERNAL_ERROR",
        "DATABASE_URL não configurado para aquisição de entitlement.",
      ),
    );
  }

  const user = await requireNexactIdUser(request);
  if (!user.ok) return nexactIdResponse(user);
  if (!checkRateLimit(`entitlement:${user.data.id}`, 30, 60).allowed) {
    return nexactIdResponse(
      serviceError("RATE_LIMITED", "Muitas solicitações de entitlement."),
    );
  }
  const rawBody = await request.text();
  if (Buffer.byteLength(rawBody, "utf8") > 8_192) {
    return nexactIdResponse(
      serviceError(
        "VALIDATION_ERROR",
        "Payload de entitlement excede o limite permitido.",
      ),
    );
  }
  let input: unknown;
  try {
    input = JSON.parse(rawBody);
  } catch {
    return nexactIdResponse(serviceError("VALIDATION_ERROR", "JSON inválido."));
  }
  const parsed = acquireEntitlementSchema.safeParse(input);
  if (!parsed.success) {
    return nexactIdResponse(
      serviceError("VALIDATION_ERROR", "Dados de entitlement inválidos.", {
        issues: parsed.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      }),
    );
  }
  return nexactIdResponse(
    await runNexactIdAction(async () => {
      const result = await licensingService.validateAccess(
        parsed.data,
        user.data,
      );
      if (!result.ok) return result;
      const bundle = issueProductionEntitlement(
        result.data,
        user.data.id,
        parsed.data.deviceFingerprint,
      );
      console.info("[Entitlement Authority]", {
        keyId: bundle.snapshot?.keyId,
        latencyMs: Math.round((performance.now() - startedAt) * 100) / 100,
        product: "nexactcad",
        requestId,
        result: bundle.status,
        sequence: bundle.watermark.sequence,
        subjectHash: createHash("sha256")
          .update(user.data.id)
          .digest("hex")
          .slice(0, 16),
      });
      return serviceOk(bundle);
    }),
  );
}
