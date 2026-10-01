import { randomUUID } from "node:crypto";

import { Prisma, type User } from "@prisma/client";

import { prisma } from "@/server/database/prisma";

import {
  NEXACTCAD_ENTITLEMENT_AUDIENCE,
  NEXACTCAD_PRODUCT_ID,
  NEXACTCAD_SNAPSHOT_PRODUCT,
} from "./capability-catalog";
import type { LicenseValidationDecision } from "./types";

export type EntitlementWatermarkValue = {
  lastTrustedAt: string;
  revocationEpoch: number;
  sequence: number;
};

export type WatermarkConflictDimension =
  | "BOTH_AHEAD"
  | "CLIENT_REVOCATION_EPOCH_AHEAD"
  | "CLIENT_SEQUENCE_AHEAD"
  | null;

const safeEpoch = (value: Date | null | string | undefined) => {
  const parsed =
    value instanceof Date ? value.getTime() : value ? Date.parse(value) : 0;
  return Number.isSafeInteger(parsed) && parsed >= 0 ? parsed : 0;
};

const safeDatabaseNumber = (value: bigint) => {
  const converted = Number(value);
  if (!Number.isSafeInteger(converted) || converted < 0) {
    throw new Error("Entitlement watermark excede o intervalo seguro.");
  }
  return converted;
};

export const mergeEntitlementWatermarks = (
  ...values: readonly EntitlementWatermarkValue[]
): EntitlementWatermarkValue => {
  if (values.length === 0) {
    throw new Error("Entitlement watermark source is required.");
  }
  return {
    lastTrustedAt: values.reduce(
      (latest, value) =>
        Date.parse(value.lastTrustedAt) > Date.parse(latest)
          ? value.lastTrustedAt
          : latest,
      values[0].lastTrustedAt,
    ),
    revocationEpoch: Math.max(...values.map((value) => value.revocationEpoch)),
    sequence: Math.max(...values.map((value) => value.sequence)),
  };
};

export const classifyWatermarkConflict = (
  client: Pick<EntitlementWatermarkValue, "revocationEpoch" | "sequence">,
  authority: Pick<EntitlementWatermarkValue, "revocationEpoch" | "sequence">,
): WatermarkConflictDimension => {
  const sequenceAhead = client.sequence > authority.sequence;
  const revocationAhead = client.revocationEpoch > authority.revocationEpoch;
  if (sequenceAhead && revocationAhead) return "BOTH_AHEAD";
  if (sequenceAhead) return "CLIENT_SEQUENCE_AHEAD";
  if (revocationAhead) return "CLIENT_REVOCATION_EPOCH_AHEAD";
  return null;
};

type StoredWatermark = {
  lastTrustedAt: Date;
  revocationEpoch: bigint;
  sequence: bigint;
};

export async function reconcileEntitlementWatermark(
  subject: Pick<User, "companyId" | "id">,
  decision: LicenseValidationDecision,
): Promise<EntitlementWatermarkValue> {
  const appId =
    decision.license?.app.id ??
    (
      await prisma.app.findUnique({
        select: { id: true },
        where: { slug: NEXACTCAD_SNAPSHOT_PRODUCT },
      })
    )?.id;
  const checkedAt = decision.checkedAt;
  const history = appId
    ? await prisma.license.aggregate({
        _max: { revokedAt: true, updatedAt: true },
        where: {
          appId,
          deletedAt: null,
          OR: [
            { userId: subject.id },
            ...(subject.companyId
              ? [{ companyId: subject.companyId, userId: null }]
              : []),
          ],
        },
      })
    : null;
  const candidate: EntitlementWatermarkValue = {
    lastTrustedAt: checkedAt,
    revocationEpoch: Math.max(
      safeEpoch(history?._max.revokedAt),
      safeEpoch(decision.license?.revokedAt),
    ),
    sequence: Math.max(
      safeEpoch(history?._max.updatedAt),
      safeEpoch(decision.license?.updatedAt),
      decision.license ? 0 : safeEpoch(checkedAt),
    ),
  };

  const rows = await prisma.$queryRaw<StoredWatermark[]>(Prisma.sql`
    INSERT INTO "EntitlementWatermark" (
      "id", "subjectId", "productId", "audience", "sequence",
      "revocationEpoch", "lastTrustedAt", "sourceLicenseId", "createdAt", "updatedAt"
    ) VALUES (
      ${randomUUID()}, ${subject.id}, ${NEXACTCAD_PRODUCT_ID},
      ${NEXACTCAD_ENTITLEMENT_AUDIENCE}, ${BigInt(candidate.sequence)},
      ${BigInt(candidate.revocationEpoch)}, ${new Date(candidate.lastTrustedAt)},
      ${decision.license?.id ?? null}, NOW(), NOW()
    )
    ON CONFLICT ("subjectId", "productId", "audience") DO UPDATE SET
      "sequence" = GREATEST("EntitlementWatermark"."sequence", EXCLUDED."sequence"),
      "revocationEpoch" = GREATEST(
        "EntitlementWatermark"."revocationEpoch",
        EXCLUDED."revocationEpoch"
      ),
      "lastTrustedAt" = GREATEST(
        "EntitlementWatermark"."lastTrustedAt",
        EXCLUDED."lastTrustedAt"
      ),
      "sourceLicenseId" = CASE
        WHEN EXCLUDED."sequence" >= "EntitlementWatermark"."sequence"
        THEN EXCLUDED."sourceLicenseId"
        ELSE "EntitlementWatermark"."sourceLicenseId"
      END,
      "updatedAt" = NOW()
    RETURNING "sequence", "revocationEpoch", "lastTrustedAt"
  `);
  const [stored] = rows;
  if (!stored) throw new Error("Entitlement watermark reconciliation failed.");
  return {
    lastTrustedAt: stored.lastTrustedAt.toISOString(),
    revocationEpoch: safeDatabaseNumber(stored.revocationEpoch),
    sequence: safeDatabaseNumber(stored.sequence),
  };
}
