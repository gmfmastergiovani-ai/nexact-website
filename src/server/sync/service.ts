import { Prisma, type User } from "@prisma/client";
import { createHash } from "node:crypto";
import type { z } from "zod";

import { isDatabaseConfigured, prisma } from "@/server/database/prisma";
import { serviceError, serviceOk } from "@/server/services/service-result";

import type { syncPushSchema } from "./schemas";

const json = (value: unknown) => value as Prisma.InputJsonValue;
const checksum = (value: unknown) =>
  createHash("sha256").update(JSON.stringify(value)).digest("hex");

function serialize(record: {
  collection: string;
  deletedAt: Date | null;
  payload: unknown;
  recordId: string;
  updatedAt: Date;
  version: number;
}) {
  return {
    collection: record.collection,
    data: record.payload,
    deleted: Boolean(record.deletedAt),
    id: record.recordId,
    updatedAt: record.updatedAt.toISOString(),
    version: record.version,
  };
}

async function resolveApp(product: string) {
  return prisma.app.findFirst({
    select: { id: true },
    where: { OR: [{ id: product }, { slug: product }], deletedAt: null },
  });
}

export const syncService = {
  async pull(
    input: { cursor?: string; limit: number; product: string },
    user: Pick<User, "id">,
  ) {
    if (!isDatabaseConfigured())
      return serviceError(
        "INTERNAL_ERROR",
        "Banco central indisponível para sincronização.",
      );
    const app = await resolveApp(input.product);
    if (!app) return serviceError("NOT_FOUND", "Produto não encontrado.");
    const scopeKey = `user:${user.id}`;
    const records = await prisma.syncRecord.findMany({
      orderBy: [{ updatedAt: "asc" }, { id: "asc" }],
      take: input.limit + 1,
      where: {
        appId: app.id,
        scopeKey,
        updatedAt: input.cursor ? { gt: new Date(input.cursor) } : undefined,
      },
    });
    const hasMore = records.length > input.limit;
    const page = records.slice(0, input.limit);
    return serviceOk({
      cursor:
        page.at(-1)?.updatedAt.toISOString() ??
        input.cursor ??
        new Date(0).toISOString(),
      hasMore,
      records: page.map(serialize),
    });
  },

  async push(input: z.infer<typeof syncPushSchema>, user: Pick<User, "id">) {
    if (!isDatabaseConfigured())
      return serviceError(
        "INTERNAL_ERROR",
        "Banco central indisponível para sincronização.",
      );
    const app = await resolveApp(input.product);
    if (!app) return serviceError("NOT_FOUND", "Produto não encontrado.");
    const scopeKey = `user:${user.id}`;
    const accepted: {
      clientMutationId: string;
      record: ReturnType<typeof serialize>;
    }[] = [];
    const conflicts: {
      local: z.infer<typeof syncPushSchema>["mutations"][number];
      server: ReturnType<typeof serialize>;
    }[] = [];

    for (const mutation of input.mutations) {
      const priorOperation = await prisma.syncOperation.findUnique({
        where: { clientMutationId: mutation.clientMutationId },
      });
      const existing = await prisma.syncRecord.findUnique({
        where: {
          appId_scopeKey_collection_recordId: {
            appId: app.id,
            collection: mutation.collection,
            recordId: mutation.id,
            scopeKey,
          },
        },
      });
      if (priorOperation?.status === "ACCEPTED" && existing) {
        accepted.push({
          clientMutationId: mutation.clientMutationId,
          record: serialize(existing),
        });
        continue;
      }
      if (existing && existing.version !== mutation.baseVersion) {
        conflicts.push({ local: mutation, server: serialize(existing) });
        await prisma.syncOperation.upsert({
          create: {
            appId: app.id,
            baseVersion: mutation.baseVersion,
            clientMutationId: mutation.clientMutationId,
            collection: mutation.collection,
            conflict: json({ serverVersion: existing.version }),
            recordId: mutation.id,
            scopeKey,
            status: "CONFLICT",
          },
          update: {
            conflict: json({ serverVersion: existing.version }),
            status: "CONFLICT",
          },
          where: { clientMutationId: mutation.clientMutationId },
        });
        continue;
      }

      const record = await prisma.$transaction(async (transaction) => {
        const saved = await transaction.syncRecord.upsert({
          create: {
            appId: app.id,
            checksum: checksum(mutation.data),
            collection: mutation.collection,
            deletedAt: mutation.deleted ? new Date() : null,
            payload: json(mutation.data),
            recordId: mutation.id,
            scopeKey,
            updatedBy: user.id,
            version: 1,
          },
          update: {
            checksum: checksum(mutation.data),
            deletedAt: mutation.deleted ? new Date() : null,
            payload: json(mutation.data),
            updatedBy: user.id,
            version: { increment: 1 },
          },
          where: {
            appId_scopeKey_collection_recordId: {
              appId: app.id,
              collection: mutation.collection,
              recordId: mutation.id,
              scopeKey,
            },
          },
        });
        await transaction.syncOperation.upsert({
          create: {
            appId: app.id,
            baseVersion: mutation.baseVersion,
            clientMutationId: mutation.clientMutationId,
            collection: mutation.collection,
            completedAt: new Date(),
            recordId: mutation.id,
            resultVersion: saved.version,
            scopeKey,
            status: "ACCEPTED",
          },
          update: {
            completedAt: new Date(),
            resultVersion: saved.version,
            status: "ACCEPTED",
          },
          where: { clientMutationId: mutation.clientMutationId },
        });
        await transaction.platformEvent.create({
          data: {
            aggregateId: saved.id,
            name: "SyncRecordChanged",
            payload: json({
              appId: app.id,
              collection: saved.collection,
              recordId: saved.recordId,
              version: saved.version,
            }),
          },
        });
        return saved;
      });
      accepted.push({
        clientMutationId: mutation.clientMutationId,
        record: serialize(record),
      });
    }
    return serviceOk({ accepted, conflicts });
  },
};
