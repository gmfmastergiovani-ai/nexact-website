import { createHash } from "node:crypto";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

function targetFrom(argv) {
  const index = argv.indexOf("--target");
  const target = index >= 0 ? argv[index + 1] : undefined;
  if (!target || !target.includes("@")) {
    throw new Error("TARGET_REQUIRED: use --target <email>.");
  }
  return target.trim().toLowerCase();
}

const epoch = (value) => (value ? value.getTime() : 0);
const hash = (value) =>
  createHash("sha256").update(value).digest("hex").slice(0, 16);

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL_REQUIRED");
  }

  const target = targetFrom(process.argv.slice(2));
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
  const prisma = new PrismaClient({ adapter });

  try {
    const user = await prisma.user.findFirst({
      select: { companyId: true, id: true, status: true },
      where: {
        deletedAt: null,
        email: { equals: target, mode: "insensitive" },
      },
    });
    if (!user) throw new Error("TARGET_NOT_FOUND");

    const app = await prisma.app.findUnique({
      select: { id: true, slug: true },
      where: { slug: "nexactcad" },
    });
    if (!app) throw new Error("APP_NOT_FOUND");

    const licenses = await prisma.license.findMany({
      include: {
        history: { orderBy: { createdAt: "asc" } },
        plan: { select: { slug: true } },
      },
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
      where: {
        appId: app.id,
        deletedAt: null,
        OR: [
          { userId: user.id },
          ...(user.companyId
            ? [{ companyId: user.companyId, userId: null }]
            : []),
        ],
      },
    });
    const selected = licenses[0] ?? null;
    const devices = await prisma.userDevice.findMany({
      orderBy: { createdAt: "asc" },
      select: {
        createdAt: true,
        fingerprint: true,
        id: true,
        lastSeenAt: true,
        licenseId: true,
        revokedAt: true,
        updatedAt: true,
      },
      where: { appId: app.id, deletedAt: null, userId: user.id },
    });

    const licenseEvidence = licenses.map((license) => ({
      createdAt: license.createdAt.toISOString(),
      idHash: hash(license.id),
      plan: license.plan.slug,
      revokedAt: license.revokedAt?.toISOString() ?? null,
      revocationEpoch: epoch(license.revokedAt),
      sequence: epoch(license.updatedAt),
      status: license.status,
      updatedAt: license.updatedAt.toISOString(),
      history: license.history.map((event) => ({
        action: event.action,
        createdAt: event.createdAt.toISOString(),
        eventEpoch: epoch(event.createdAt),
        statusFrom: event.statusFrom,
        statusTo: event.statusTo,
      })),
    }));

    process.stdout.write(
      `${JSON.stringify(
        {
          app: app.slug,
          authoritySelection: selected
            ? {
                licenseIdHash: hash(selected.id),
                plan: selected.plan.slug,
                revocationEpoch: epoch(selected.revokedAt),
                sequence: epoch(selected.updatedAt),
              }
            : null,
          devices: devices.map((device) => ({
            createdAt: device.createdAt.toISOString(),
            fingerprintHash: hash(device.fingerprint),
            idHash: hash(device.id),
            lastSeenAt: device.lastSeenAt?.toISOString() ?? null,
            licenseIdHash: device.licenseId ? hash(device.licenseId) : null,
            revokedAt: device.revokedAt?.toISOString() ?? null,
            updatedAt: device.updatedAt.toISOString(),
          })),
          licenses: licenseEvidence,
          subjectHash: hash(user.id),
          targetStatus: user.status,
        },
        null,
        2,
      )}\n`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  const message = error instanceof Error ? error.message : "UNKNOWN_ERROR";
  process.stderr.write(`${JSON.stringify({ ok: false, error: message })}\n`);
  process.exitCode = 1;
});
