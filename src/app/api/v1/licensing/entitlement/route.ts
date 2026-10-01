import { createHash, randomUUID } from "node:crypto";
import type { NextRequest } from "next/server";

import { isDatabaseConfigured } from "@/server/database/prisma";
import {
  acquireEntitlementSchema,
  classifyWatermarkConflict,
  issueProductionEntitlement,
  licensingService,
  reconcileEntitlementWatermark,
} from "@/server/licensing";
import {
  nexactIdResponse,
  requireNexactIdUser,
} from "@/server/nexact-id/route-handlers";
import { checkRateLimit } from "@/server/middleware/rate-limit";
import {
  serviceError,
  serviceOk,
  type ServiceResult,
} from "@/server/services/service-result";

const maximumPayloadBytes = 8_192;

const jsonResponse = <T>(result: ServiceResult<T>) => {
  const response = nexactIdResponse(result);
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("X-Content-Type-Options", "nosniff");
  return response;
};

export async function POST(request: NextRequest) {
  const requestId = randomUUID();
  const startedAt = performance.now();
  try {
    const contentLength = Number(request.headers.get("content-length") ?? 0);
    if (
      !Number.isFinite(contentLength) ||
      contentLength > maximumPayloadBytes
    ) {
      return jsonResponse(
        serviceError(
          "VALIDATION_ERROR",
          "Payload de entitlement excede o limite permitido.",
        ),
      );
    }
    if (!isDatabaseConfigured()) {
      return jsonResponse(
        serviceError(
          "INTERNAL_ERROR",
          "Serviço de entitlement temporariamente indisponível.",
        ),
      );
    }

    const user = await requireNexactIdUser(request);
    if (!user.ok) return jsonResponse(user);
    if (!checkRateLimit(`entitlement:${user.data.id}`, 30, 60).allowed) {
      return jsonResponse(
        serviceError("RATE_LIMITED", "Muitas solicitações de entitlement."),
      );
    }

    const rawBody = await request.text();
    if (Buffer.byteLength(rawBody, "utf8") > maximumPayloadBytes) {
      return jsonResponse(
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
      return jsonResponse(serviceError("VALIDATION_ERROR", "JSON inválido."));
    }
    const parsed = acquireEntitlementSchema.safeParse(input);
    if (!parsed.success) {
      return jsonResponse(
        serviceError("VALIDATION_ERROR", "Dados de entitlement inválidos.", {
          issues: parsed.error.issues.map((issue) => ({
            message: issue.message,
            path: issue.path.join("."),
          })),
        }),
      );
    }

    const result = await licensingService.validateAccess(
      {
        appSlug: parsed.data.appSlug,
        deviceFingerprint: parsed.data.deviceFingerprint,
      },
      user.data,
    );
    if (!result.ok) return jsonResponse(result);

    const watermark = await reconcileEntitlementWatermark(
      user.data,
      result.data,
    );
    const conflict = classifyWatermarkConflict(
      {
        revocationEpoch: parsed.data.currentRevocationEpoch,
        sequence: parsed.data.currentSequence,
      },
      watermark,
    );
    if (conflict) {
      console.warn("[Entitlement Authority] client watermark rejected", {
        authorityRevocationEpoch: watermark.revocationEpoch,
        authoritySequence: watermark.sequence,
        clientRevocationEpoch: parsed.data.currentRevocationEpoch,
        clientSequence: parsed.data.currentSequence,
        conflict,
        requestId,
        subjectHash: createHash("sha256")
          .update(user.data.id)
          .digest("hex")
          .slice(0, 16),
      });
      return jsonResponse(
        serviceError(
          "CONFLICT",
          "Watermark do cliente está à frente da autoridade de entitlement.",
          {
            authorityRevocationEpoch: watermark.revocationEpoch,
            authoritySequence: watermark.sequence,
            dimension: conflict,
          },
        ),
      );
    }
    const bundle = issueProductionEntitlement(
      result.data,
      user.data.id,
      parsed.data.deviceFingerprint,
      parsed.data.capabilityCatalogVersion,
      undefined,
      new Date(),
      watermark,
    );

    console.info("[Entitlement Authority]", {
      capabilityCatalogVersion: bundle.capabilityCatalogVersion,
      keyId: bundle.snapshot.keyId,
      latencyMs: Math.round((performance.now() - startedAt) * 100) / 100,
      productId: bundle.productId,
      requestId,
      result: bundle.status,
      sequence: bundle.watermark.sequence,
      subjectHash: createHash("sha256")
        .update(user.data.id)
        .digest("hex")
        .slice(0, 16),
    });
    return jsonResponse(serviceOk(bundle));
  } catch (error) {
    console.error("[Entitlement Authority] request failed", {
      error: error instanceof Error ? error.name : "UnknownError",
      requestId,
    });
    return jsonResponse(
      serviceError(
        "INTERNAL_ERROR",
        "Serviço de entitlement temporariamente indisponível.",
      ),
    );
  }
}
