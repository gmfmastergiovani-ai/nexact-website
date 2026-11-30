import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
vi.mock("server-only", () => ({}));
vi.hoisted(() => {
  process.env.NEXT_PUBLIC_BD_PUBLIC_ORIGIN = "https://bd.example.test";
});
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { randomUUID } from "node:crypto";
import { AccountService } from "@/features/beyond-discovery/account/service.server";
import { type AccountMail } from "@/features/beyond-discovery/account/email.server";
import {
  passwordHash,
  verifyPassword,
  normalizeEmail,
  normalizeCode,
  generateCode,
  ACTIVATION_ENTROPY_BITS,
  hashToken,
  randomToken,
} from "@/features/beyond-discovery/account/crypto.server";
import { legacyTestEntitlement } from "@/features/beyond-discovery/account/runtime.server";
import { PersistentProgressRepository } from "@/features/beyond-discovery/persistent-repository.server";
import { DurableProgressAuthority } from "@/features/beyond-discovery/durable-authority.server";
import {
  correct,
  hint,
} from "@/features/beyond-discovery/answer-policy.server";
import { expeditions } from "@/features/beyond-discovery/registry";
const input = process.env.BD_TEST_DATABASE_URL;
const url = new URL(input ?? "postgresql://unused:unused@127.0.0.1:1/unused");
if (
  input &&
  (url.hostname !== "127.0.0.1" || url.pathname !== "/bd_web04_test")
)
  throw Error("Isolated test DB required");
url.pathname = "/bd_web04_restore";
const db = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: url.href,
    options: "-c timezone=UTC",
    max: 4,
  }),
  log: [],
});
const mail: AccountMail[] = [],
  service = new AccountService(db, {
    async send(m) {
      mail.push(m);
    },
  }),
  accounts: string[] = [],
  batches: string[] = [],
  anonymous: string[] = [];
const secret =
  process.env.BD_PROGRESS_SECRET || "bd07-isolated-account-secret-123456789";
async function account(verified = true) {
  const email = randomUUID() + "@example.test",
    password = "Uma senha pessoal longa 07!";
  await service.register(email, password);
  const a = await db.bdAccount.findUniqueOrThrow({
    where: { normalizedEmail: email },
  });
  accounts.push(a.id);
  const verification = mail.findLast(
    (m) => m.to === email && m.purpose === "verify",
  )!;
  expect(verification).toBeTruthy();
  const token = new URL(verification.url!).searchParams.get("token")!;
  if (verified) await service.consumeEmailToken(token, "verify");
  return {
    id: a.id,
    email,
    password,
    verification: token,
    session: await service.login(email, password),
  };
}
async function codes(n = 1) {
  const b = await service.batch(
    "BD-101",
    n,
    "isolated-unit-" + randomUUID(),
    true,
  );
  batches.push(b.batchId);
  return b.codes;
}
beforeAll(() => {
  vi.stubEnv("BD_RUNTIME_ENV", "isolated-test");
  vi.stubEnv("DATABASE_URL", url.href);
  vi.stubEnv("BD_PROGRESS_SECRET", secret);
});
afterAll(async () => {
  if (input)
    await db.$transaction(async (tx) => {
      await tx.bdExpeditionSession.deleteMany({
        where: {
          OR: [{ accountId: { in: accounts } }, { id: { in: anonymous } }],
        },
      });
      await tx.bdExpeditionLicense.deleteMany({
        where: { accountId: { in: accounts } },
      });
      await tx.bdActivationCode.deleteMany({
        where: { batchId: { in: batches } },
      });
      await tx.bdActivationBatch.deleteMany({ where: { id: { in: batches } } });
      await tx.bdAccountSession.deleteMany({
        where: { accountId: { in: accounts } },
      });
      await tx.bdAccountToken.deleteMany({
        where: { accountId: { in: accounts } },
      });
      await tx.bdAccountAudit.deleteMany({
        where: {
          OR: [{ accountId: { in: accounts } }, { subjectId: { in: batches } }],
        },
      });
      await tx.bdAccount.deleteMany({ where: { id: { in: accounts } } });
    });
  await db.$disconnect();
  vi.unstubAllEnvs();
});
describe("BD credentials", () => {
  it("versioned scrypt preserves Unicode and spaces; rejects truncation", async () => {
    const p = "  Frase pessoal 🔎 com espaços  ",
      h = await passwordHash(p);
    expect(h).toMatch(/^bd-scrypt-v1\$32768\$8\$3\$/);
    expect(h).not.toContain(p);
    expect(await verifyPassword(p, h)).toBe(true);
    expect(await verifyPassword(p.trim(), h)).toBe(false);
    expect(await verifyPassword(p, h.replace("32768", "1"))).toBe(false);
    await expect(passwordHash("x".repeat(257))).rejects.toThrow();
    await expect(passwordHash("short")).rejects.toThrow();
  });
  it("normalizes email and generates high entropy codes", () => {
    expect(normalizeEmail(" PERSON@Example.Test ")).toBe("person@example.test");
    expect(ACTIVATION_ENTROPY_BITS).toBeGreaterThan(118);
    const codes = new Set(
      Array.from({ length: 100 }, () => generateCode("BD-101")),
    );
    expect(codes.size).toBe(100);
    for (const c of codes)
      expect(normalizeCode(c.toLowerCase().replaceAll("-", " "))).toBe(
        normalizeCode(c),
      );
    expect(() => normalizeCode("BD101-0000")).toThrow();
  });
  it("legacy entitlement is explicit and fails closed outside isolated database", () => {
    vi.stubEnv("BD_TEST_LEGACY_ENTITLEMENT", "1");
    expect(legacyTestEntitlement()).toBe(true);
    vi.stubEnv("BD_RUNTIME_ENV", "production");
    expect(legacyTestEntitlement()).toBe(false);
    vi.stubEnv("BD_RUNTIME_ENV", "isolated-test");
    vi.stubEnv("DATABASE_URL", "postgresql://x:x@db.example.test/production");
    expect(legacyTestEntitlement()).toBe(false);
    vi.stubEnv("DATABASE_URL", url.href);
    vi.stubEnv("BD_TEST_LEGACY_ENTITLEMENT", "");
  });
});
describe.skipIf(!input)("BD account PostgreSQL transactions", () => {
  it("account session expiry does not expire a license; suspended and closed accounts are denied", async () => {
    const a = await account(),
      [code] = await codes();
    await service.redeem(a.session, code);
    await db.bdAccountSession.update({
      where: { tokenHash: hashToken(a.session) },
      data: { expiresAt: new Date(0) },
    });
    expect(await service.licensed(a.session, "BD-101")).toBeNull();
    const fresh = await service.login(a.email, a.password);
    expect(await service.licensed(fresh, "BD-101")).toBe(a.id);
    for (const status of ["SUSPENDED", "CLOSED"]) {
      await db.bdAccount.update({ where: { id: a.id }, data: { status } });
      expect(await service.session(fresh)).toBeNull();
      await expect(service.login(a.email, a.password)).rejects.toThrow();
    }
    expect(
      await db.bdExpeditionLicense.count({
        where: { accountId: a.id, status: "ACTIVE" },
      }),
    ).toBe(1);
  });
  it("failed delivery keeps account pending and does not expose or bypass verification", async () => {
    const email = randomUUID() + "@example.test",
      failed = new AccountService(db, {
        async send() {
          throw Error("delivery unavailable");
        },
      });
    await failed.register(email, "Senha pessoal de teste 2026");
    const a = await db.bdAccount.findUniqueOrThrow({
      where: { normalizedEmail: email },
    });
    accounts.push(a.id);
    expect(a.status).toBe("PENDING_VERIFICATION");
    expect(a.emailVerifiedAt).toBeNull();
    const session = await failed.login(email, "Senha pessoal de teste 2026"),
      [code] = await codes();
    await expect(failed.redeem(session, code)).rejects.toThrow();
    expect(
      await db.bdAccountAudit.count({ where: { event: "EMAIL_UNAVAILABLE" } }),
    ).toBeGreaterThan(0);
  });
  it("email uniqueness, verification replay, login rotation and logout", async () => {
    const a = await account();
    await service.register(a.email.toUpperCase(), a.password);
    expect(
      await db.bdAccount.count({ where: { normalizedEmail: a.email } }),
    ).toBe(1);
    await expect(
      service.consumeEmailToken(a.verification, "verify"),
    ).rejects.toThrow();
    const second = await service.login(a.email, a.password, a.session);
    expect(second).not.toBe(a.session);
    expect(await service.session(a.session)).toBeNull();
    expect(await service.session(second)).not.toBeNull();
    await service.logout(second);
    expect(await service.session(second)).toBeNull();
  });
  it("unverified accounts cannot redeem; one concurrent code winner", async () => {
    const pending = await account(false),
      [code] = await codes();
    await expect(service.redeem(pending.session, code)).rejects.toThrow();
    const a = await account(),
      b = await account();
    const r = await Promise.allSettled([
      service.redeem(a.session, code),
      service.redeem(b.session, code),
    ]);
    expect(r.filter((v) => v.status === "fulfilled")).toHaveLength(1);
    const c = await db.bdActivationCode.findUniqueOrThrow({
      where: { codeHash: hashToken(normalizeCode(code)) },
      include: { license: true },
    });
    expect(c.status).toBe("REDEEMED");
    expect(c.license?.accountId).toBe(c.redeemedByAccountId);
  });
  it("concurrent second copies preserve one AVAILABLE code", async () => {
    const a = await account(),
      c = await codes(2);
    const r = await Promise.all(
      c.map((code) => service.redeem(a.session, code)),
    );
    expect(r.sort()).toEqual(["activated", "already"]);
    expect(
      await db.bdActivationCode.count({
        where: {
          codeHash: { in: c.map((code) => hashToken(normalizeCode(code))) },
          status: "AVAILABLE",
        },
      }),
    ).toBe(1);
    expect(
      await db.bdExpeditionLicense.count({ where: { accountId: a.id } }),
    ).toBe(1);
  });
  it("DB rejects partial redemption and license without redeemed code", async () => {
    const a = await account(),
      [code] = await codes(),
      c = await db.bdActivationCode.findUniqueOrThrow({
        where: { codeHash: hashToken(normalizeCode(code)) },
      });
    await expect(
      db.bdActivationCode.update({
        where: { id: c.id },
        data: {
          status: "REDEEMED",
          redeemedByAccountId: a.id,
          redeemedAt: new Date(),
        },
      }),
    ).rejects.toThrow();
    await expect(
      db.bdExpeditionLicense.create({
        data: {
          accountId: a.id,
          expeditionId: "BD-101",
          activationCodeId: c.id,
          source: "TEST_FIXTURE",
        },
      }),
    ).rejects.toThrow();
    expect(
      (await db.bdActivationCode.findUniqueOrThrow({ where: { id: c.id } }))
        .status,
    ).toBe("AVAILABLE");
  });
  it("revocation, expiry, namespace and rate limits fail closed", async () => {
    const a = await account(),
      c = await codes(3);
    const rows = await db.bdActivationCode.findMany({
      where: {
        codeHash: { in: c.map((code) => hashToken(normalizeCode(code))) },
      },
    });
    await service.revokeCode(rows[0].id);
    await db.bdActivationCode.update({
      where: { id: rows[1].id },
      data: { expiresAt: new Date(0) },
    });
    for (const r of rows.slice(0, 2)) {
      const code = c.find((v) => hashToken(normalizeCode(v)) === r.codeHash)!;
      await expect(service.redeem(a.session, code)).rejects.toThrow();
    }
    vi.stubEnv("BD_RUNTIME_ENV", "production");
    await expect(service.redeem(a.session, c[2])).rejects.toThrow();
    vi.stubEnv("BD_RUNTIME_ENV", "isolated-test");
    const valid = c.find(
      (v) => hashToken(normalizeCode(v)) === rows[2].codeHash,
    )!;
    await service.redeem(a.session, valid);
    const l = await db.bdExpeditionLicense.findFirstOrThrow({
      where: { accountId: a.id },
    });
    await service.revokeLicense(l.id);
    expect(await service.licensed(a.session, "BD-101")).toBeNull();
    for (let i = 0; i < 3; i++) await service.rate("test-limit", a.id, 3);
    await expect(service.rate("test-limit", a.id, 3)).rejects.toThrow();
  });
  it("password reset is expiring, one-use and revokes sessions without licenses", async () => {
    const a = await account(),
      [c] = await codes();
    await service.redeem(a.session, c);
    await service.requestEmail(a.email, "reset");
    const message = mail.findLast(
        (m) => m.to === a.email && m.purpose === "reset",
      )!,
      token = new URL(message.url!).searchParams.get("token")!;
    const newPassword = "Uma outra senha pessoal 2026";
    await service.consumeEmailToken(token, "reset", newPassword);
    await expect(
      service.consumeEmailToken(token, "reset", newPassword),
    ).rejects.toThrow();
    expect(await service.session(a.session)).toBeNull();
    await expect(service.login(a.email, a.password)).rejects.toThrow();
    const session = await service.login(a.email, newPassword);
    expect(await service.licensed(session, "BD-101")).toBe(a.id);
    await service.changePassword(session, newPassword, a.password);
    expect(await service.session(session)).toBeNull();
    await service.requestEmail(a.email, "reset");
    const next = mail.findLast(
        (m) => m.to === a.email && m.purpose === "reset",
      )!,
      expired = new URL(next.url!).searchParams.get("token")!;
    await db.bdAccountToken.update({
      where: { tokenHash: hashToken(expired) },
      data: { expiresAt: new Date(0) },
    });
    await expect(
      service.consumeEmailToken(expired, "reset", a.password),
    ).rejects.toThrow();
  });
  it("claims only cookie-backed valid progress; survives account session expiry and retention", async () => {
    const a = await account(),
      b = await account(),
      cc = await codes(2);
    await service.redeem(a.session, cc[0]);
    await service.redeem(b.session, cc[1]);
    const anon = randomToken(),
      key = "BD-101:" + anon,
      e = expeditions[0],
      authority = new DurableProgressAuthority(
        new PersistentProgressRepository(db),
        secret,
        { correct, hint },
      );
    const initial = (await authority.recover(key, e)).snapshot!;
    anonymous.push(initial.sessionId);
    const accepted = (
      await authority.execute(key, e, {
        epoch: initial.epoch,
        revision: initial.revision,
        key: randomUUID(),
        command: { type: "checkpoint", id: "01", answer: "1.4" },
      })
    ).snapshot!;
    expect(await service.claim(a.session, "BD-101", anon)).toBe("claimed");
    await expect(service.claim(b.session, "BD-101", anon)).rejects.toThrow();
    await expect(
      service.claim(a.session, "BD-101", accepted.sessionId),
    ).rejects.toThrow();
    const owned = new DurableProgressAuthority(
      new PersistentProgressRepository(db, Date.now, {
        accountId: a.id,
        sessionToken: a.session,
      }),
      secret,
      { correct, hint },
    );
    expect(
      (await owned.recover("BD-101:account:" + a.id, e)).snapshot!.receipts,
    ).toEqual(accepted.receipts);
    await db.bdExpeditionSession.update({
      where: { id: accepted.sessionId },
      data: { expiresAt: new Date(0), purgeAfter: new Date(0) },
    });
    await new PersistentProgressRepository(db).retention(true);
    expect(
      await db.bdExpeditionSession.findUnique({
        where: { id: accepted.sessionId },
      }),
    ).not.toBeNull();
    await service.logout(a.session);
    await expect(owned.recover("BD-101:account:" + a.id, e)).rejects.toThrow();
    const next = await service.login(a.email, a.password);
    const migrated = new DurableProgressAuthority(
      new PersistentProgressRepository(db, Date.now, {
        accountId: a.id,
        sessionToken: next,
      }),
      secret,
      { correct, hint },
    );
    expect(
      (await migrated.recover("BD-101:account:" + a.id, e)).snapshot!.receipts,
    ).toEqual(accepted.receipts);
  });
});
