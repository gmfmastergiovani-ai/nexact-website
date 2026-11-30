import "server-only";
import { Prisma, type PrismaClient } from "@prisma/client";
import {
  passwordHash,
  verifyPassword,
  normalizeEmail,
  validPassword,
  randomToken,
  hashToken,
  generateCode,
  normalizeCode,
} from "./crypto.server";
import { accountMail, type EmailProvider } from "./email.server";
import { isolatedAccountRuntime } from "./runtime.server";
import { getExpedition } from "../registry";
import { configuredSecret } from "../authority.server";
import { fromReceiptRow, headHash } from "../persistent-repository.server";
import { verifyChain } from "../receipts.server";
type Tx = Prisma.TransactionClient;
export const AUTH_TTL = 30 * 86400000,
  RESET_TTL = 45 * 60000,
  VERIFY_TTL = 24 * 3600000;
const invalid = () => new Error("account request unavailable");
let dummy: Promise<string> | undefined;
export class AccountService {
  constructor(
    readonly db: PrismaClient,
    private mail: EmailProvider,
    private now = Date.now,
  ) {}
  private date() {
    return new Date(this.now());
  }
  private async lock(tx: Tx, key: string) {
    await tx.$queryRaw`SELECT 1 FROM pg_advisory_xact_lock(hashtextextended(${"bd-account:" + key},0))`;
  }
  private audit(tx: Tx, event: string, accountId?: string, subjectId?: string) {
    return tx.bdAccountAudit.create({
      data: { event, accountId, subjectId, createdAt: this.date() },
    });
  }
  async rate(kind: string, identity: string, max = 12, window = 15 * 60000) {
    const now = this.now(),
      key = hashToken(kind + ":" + identity + ":" + Math.floor(now / window));
    const row = await this.db.bdAuthRateLimit.upsert({
      where: { key },
      create: { key, expiresAt: new Date(now + window * 2) },
      update: { hits: { increment: 1 } },
    });
    if (row.hits > max) throw invalid();
  }
  async session(token: unknown, tx: Tx = this.db) {
    if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token)) return null;
    const s = await tx.bdAccountSession.findUnique({
      where: { tokenHash: hashToken(token) },
      include: { account: true },
    });
    return s &&
      !s.revokedAt &&
      s.expiresAt.getTime() > this.now() &&
      ["ACTIVE", "PENDING_VERIFICATION"].includes(s.account.status)
      ? s
      : null;
  }
  private async send(
    to: string,
    purpose: "verify" | "reset" | "security",
    token?: string,
  ) {
    try {
      await this.mail.send(accountMail(to, purpose, token));
    } catch {
      await this.audit(this.db, "EMAIL_UNAVAILABLE");
    }
  }
  private async emailToken(accountId: string, purpose: "verify" | "reset") {
    const token = randomToken();
    await this.db.$transaction(async (tx) => {
      await this.lock(tx, accountId);
      await tx.bdAccountToken.updateMany({
        where: { accountId, purpose, usedAt: null },
        data: { usedAt: this.date() },
      });
      await tx.bdAccountToken.create({
        data: {
          accountId,
          purpose,
          tokenHash: hashToken(token),
          expiresAt: new Date(
            this.now() + (purpose === "verify" ? VERIFY_TTL : RESET_TTL),
          ),
        },
      });
    });
    return token;
  }
  async register(emailInput: unknown, password: unknown) {
    const email = normalizeEmail(emailInput);
    if (!validPassword(password)) throw invalid();
    await this.rate("register-global", "all", 100, 60000);
    await this.rate("register", email, 5);
    const hash = await passwordHash(password);
    let account;
    try {
      account = await this.db.$transaction(async (tx) => {
        const a = await tx.bdAccount.create({
          data: { email, normalizedEmail: email, passwordHash: hash },
        });
        await this.audit(tx, "ACCOUNT_CREATED", a.id);
        return a;
      });
    } catch (e) {
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === "P2002"
      )
        return;
      throw e;
    }
    await this.send(
      email,
      "verify",
      await this.emailToken(account.id, "verify"),
    );
  }
  async requestEmail(emailInput: unknown, purpose: "verify" | "reset") {
    const email = normalizeEmail(emailInput);
    await this.rate("mail-global", "all", 100, 60000);
    await this.rate("mail", email, 5);
    const a = await this.db.bdAccount.findUnique({
      where: { normalizedEmail: email },
    });
    if (
      !a ||
      !["ACTIVE", "PENDING_VERIFICATION"].includes(a.status) ||
      (purpose === "verify" && a.emailVerifiedAt)
    )
      return;
    await this.send(a.email, purpose, await this.emailToken(a.id, purpose));
  }
  async login(emailInput: unknown, password: unknown, oldToken?: string) {
    const email = normalizeEmail(emailInput);
    await this.rate("login-global", "all", 150, 60000);
    await this.rate("login", email, 10);
    const a = await this.db.bdAccount.findUnique({
      where: { normalizedEmail: email },
    });
    dummy ??= passwordHash("invalid-account-dummy-password");
    const valid = await verifyPassword(
      password,
      a?.passwordHash ?? (await dummy),
    );
    if (!a || !valid) throw invalid();
    const token = randomToken();
    await this.db.$transaction(async (tx) => {
      await this.lock(tx, a.id);
      const current = await tx.bdAccount.findUniqueOrThrow({
        where: { id: a.id },
      });
      if (
        current.passwordHash !== a.passwordHash ||
        !["ACTIVE", "PENDING_VERIFICATION"].includes(current.status)
      )
        throw invalid();
      if (oldToken)
        await tx.bdAccountSession.updateMany({
          where: { tokenHash: hashToken(oldToken), revokedAt: null },
          data: { revokedAt: this.date() },
        });
      await tx.bdAccountSession.create({
        data: {
          accountId: a.id,
          tokenHash: hashToken(token),
          expiresAt: new Date(this.now() + AUTH_TTL),
        },
      });
      await this.audit(tx, "LOGIN", a.id);
    });
    return token;
  }
  async logout(token: string) {
    const s = await this.session(token);
    if (!s) return;
    await this.db.$transaction(async (tx) => {
      await this.lock(tx, s.accountId);
      await tx.bdAccountSession.updateMany({
        where: { tokenHash: hashToken(token), revokedAt: null },
        data: { revokedAt: this.date() },
      });
      await this.audit(tx, "LOGOUT", s.accountId);
    });
  }
  async consumeEmailToken(
    token: unknown,
    purpose: "verify" | "reset",
    password?: unknown,
  ) {
    if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token))
      throw invalid();
    await this.rate("token-global", "all", 100, 60000);
    await this.rate("token", hashToken(token), 8);
    const hash =
      purpose === "reset"
        ? validPassword(password)
          ? await passwordHash(password)
          : (() => {
              throw invalid();
            })()
        : undefined;
    const row = await this.db.bdAccountToken.findUnique({
      where: { tokenHash: hashToken(token) },
    });
    if (!row) throw invalid();
    const account = await this.db.$transaction(async (tx) => {
      await this.lock(tx, row.accountId);
      const a = await tx.bdAccount.findUniqueOrThrow({
        where: { id: row.accountId },
      });
      if (!["ACTIVE", "PENDING_VERIFICATION"].includes(a.status))
        throw invalid();
      const consumed = await tx.bdAccountToken.updateMany({
        where: {
          id: row.id,
          purpose,
          usedAt: null,
          expiresAt: { gt: this.date() },
        },
        data: { usedAt: this.date() },
      });
      if (consumed.count !== 1) throw invalid();
      if (purpose === "verify")
        await tx.bdAccount.update({
          where: { id: a.id },
          data: { emailVerifiedAt: this.date(), status: "ACTIVE" },
        });
      else {
        await tx.bdAccount.update({
          where: { id: a.id },
          data: { passwordHash: hash },
        });
        await tx.bdAccountSession.updateMany({
          where: { accountId: a.id, revokedAt: null },
          data: { revokedAt: this.date() },
        });
        await tx.bdAccountToken.updateMany({
          where: { accountId: a.id, purpose: "reset", usedAt: null },
          data: { usedAt: this.date() },
        });
      }
      await this.audit(
        tx,
        purpose === "verify" ? "EMAIL_VERIFIED" : "PASSWORD_RESET",
        a.id,
      );
      return a;
    });
    if (purpose === "reset") await this.send(account.email, "security");
  }
  async changePassword(token: string, current: unknown, password: unknown) {
    const s = await this.session(token);
    if (!s || !validPassword(password)) throw invalid();
    await this.rate("password-change", s.accountId, 5);
    if (!(await verifyPassword(current, s.account.passwordHash)))
      throw invalid();
    const hash = await passwordHash(password);
    await this.db.$transaction(async (tx) => {
      await this.lock(tx, s.accountId);
      const live = await this.session(token, tx);
      if (!live || live.account.passwordHash !== s.account.passwordHash)
        throw invalid();
      await tx.bdAccount.update({
        where: { id: s.accountId },
        data: { passwordHash: hash },
      });
      await tx.bdAccountSession.updateMany({
        where: { accountId: s.accountId, revokedAt: null },
        data: { revokedAt: this.date() },
      });
      await tx.bdAccountToken.updateMany({
        where: { accountId: s.accountId, purpose: "reset", usedAt: null },
        data: { usedAt: this.date() },
      });
      await this.audit(tx, "PASSWORD_CHANGED", s.accountId);
    });
    await this.send(s.account.email, "security");
  }
  async redeem(token: string, input: unknown) {
    const s = await this.session(token);
    if (!s) throw invalid();
    await this.rate("redeem", s.accountId, 20);
    const code = normalizeCode(input);
    if (code.startsWith("BDTEST") && !isolatedAccountRuntime()) throw invalid();
    return this.db.$transaction(
      async (tx) => {
        await this.lock(tx, s.accountId);
        const live = await this.session(token, tx);
        if (
          !live ||
          live.account.status !== "ACTIVE" ||
          !live.account.emailVerifiedAt
        )
          throw invalid();
        const c = await tx.bdActivationCode.findUnique({
          where: { codeHash: hashToken(code) },
          include: { batch: true },
        });
        if (
          !c ||
          (!isolatedAccountRuntime() && c.namespace !== "PRODUCTION") ||
          !getExpedition(c.expeditionId)
        )
          throw invalid();
        const existing = await tx.bdExpeditionLicense.findUnique({
          where: {
            accountId_expeditionId: {
              accountId: s.accountId,
              expeditionId: c.expeditionId,
            },
          },
        });
        if (existing?.status === "ACTIVE") return "already" as const;
        if (existing) throw invalid();
        const taken = await tx.bdActivationCode.updateMany({
          where: {
            id: c.id,
            status: "AVAILABLE",
            batch: { status: "ACTIVE" },
            OR: [{ expiresAt: null }, { expiresAt: { gt: this.date() } }],
          },
          data: {
            status: "REDEEMED",
            redeemedAt: this.date(),
            redeemedByAccountId: s.accountId,
          },
        });
        if (taken.count !== 1) throw invalid();
        const license = await tx.bdExpeditionLicense.create({
          data: {
            accountId: s.accountId,
            expeditionId: c.expeditionId,
            activationCodeId: c.id,
            source: c.namespace === "TEST" ? "TEST_FIXTURE" : "PHYSICAL_COPY",
          },
        });
        await this.audit(tx, "LICENSE_GRANTED", s.accountId, license.id);
        return "activated" as const;
      },
      { timeout: 15000 },
    );
  }
  async licensed(token: string | undefined, expeditionId: string) {
    const s = await this.session(token);
    if (!s || s.account.status !== "ACTIVE" || !s.account.emailVerifiedAt)
      return null;
    const license = await this.db.bdExpeditionLicense.findUnique({
      where: {
        accountId_expeditionId: { accountId: s.accountId, expeditionId },
      },
    });
    if (
      !license ||
      license.status !== "ACTIVE" ||
      (!isolatedAccountRuntime() && license.source === "TEST_FIXTURE")
    )
      return null;
    return s.accountId;
  }
  async library(token: string) {
    const s = await this.session(token);
    if (!s) return null;
    const licenses = await this.db.bdExpeditionLicense.findMany({
      where: {
        accountId: s.accountId,
        ...(!isolatedAccountRuntime()
          ? { source: { not: "TEST_FIXTURE" } }
          : {}),
      },
      orderBy: { grantedAt: "desc" },
      select: { id: true, expeditionId: true, status: true, grantedAt: true },
    });
    return {
      accountId: s.accountId,
      email: s.account.email,
      verified: !!s.account.emailVerifiedAt,
      licenses,
    };
  }
  async batch(
    expeditionId: string,
    quantity: number,
    label: string,
    test = false,
  ) {
    if (
      !getExpedition(expeditionId) ||
      !Number.isSafeInteger(quantity) ||
      quantity < 1 ||
      quantity > 10000 ||
      !label ||
      label.length > 160 ||
      (test && !isolatedAccountRuntime())
    )
      throw invalid();
    const codes = Array.from({ length: quantity }, () =>
      generateCode(expeditionId, test),
    );
    const batch = await this.db.$transaction(async (tx) => {
      const b = await tx.bdActivationBatch.create({
        data: { expeditionId, quantity, label },
      });
      await tx.bdActivationCode.createMany({
        data: codes.map((code) => ({
          expeditionId,
          batchId: b.id,
          codeHash: hashToken(normalizeCode(code)),
          namespace: test ? "TEST" : "PRODUCTION",
        })),
      });
      await this.audit(tx, "BATCH_CREATED", undefined, b.id);
      return b;
    });
    return { batchId: batch.id, codes };
  }
  async revokeCode(id: string) {
    await this.db.$transaction(async (tx) => {
      const r = await tx.bdActivationCode.updateMany({
        where: { id, status: "AVAILABLE" },
        data: { status: "REVOKED", revokedAt: this.date() },
      });
      if (r.count !== 1) throw invalid();
      await this.audit(tx, "CODE_REVOKED", undefined, id);
    });
  }
  async revokeLicense(id: string) {
    await this.db.$transaction(async (tx) => {
      const l = await tx.bdExpeditionLicense.findUniqueOrThrow({
        where: { id },
      });
      await this.lock(tx, l.accountId);
      await tx.bdExpeditionLicense.update({
        where: { id },
        data: { status: "REVOKED", revokedAt: this.date() },
      });
      await this.audit(tx, "LICENSE_REVOKED", l.accountId, id);
    });
  }
  async claim(token: string, expeditionId: string, anonymousToken: string) {
    const accountId = await this.licensed(token, expeditionId);
    if (!accountId || !/^[a-f0-9]{64}$/.test(anonymousToken)) throw invalid();
    await this.rate("claim", accountId, 20);
    const tokenHash = hashToken(expeditionId + ":" + anonymousToken);
    return this.db.$transaction(async (tx) => {
      await this.lock(tx, accountId);
      if (!(await this.session(token, tx))) throw invalid();
      const license = await tx.bdExpeditionLicense.findUnique({
        where: { accountId_expeditionId: { accountId, expeditionId } },
      });
      if (license?.status !== "ACTIVE") throw invalid();
      await tx.$queryRaw`SELECT 1 FROM pg_advisory_xact_lock(hashtextextended(${tokenHash},0))`;
      const row = await tx.bdExpeditionSession.findUnique({
        where: { tokenHash },
      });
      if (
        !row ||
        row.expeditionId !== expeditionId ||
        row.status !== "ACTIVE" ||
        row.expiresAt <= this.date() ||
        (row.accountId && row.accountId !== accountId)
      )
        throw invalid();
      const current = await tx.bdExpeditionSession.findUnique({
        where: { accountId_expeditionId: { accountId, expeditionId } },
      });
      if (current && current.id !== row.id) return "conflict" as const;
      const epoch = await tx.bdProgressEpoch.findUnique({
        where: { id: row.currentEpoch },
      });
      const receipts = (
        await tx.bdProgressReceipt.findMany({
          where: { sessionId: row.id, epoch: row.currentEpoch },
          orderBy: { sequence: "asc" },
        })
      ).map(fromReceiptRow);
      if (
        !epoch ||
        epoch.sessionId !== row.id ||
        epoch.status !== "ACTIVE" ||
        epoch.headRevision !== row.revision ||
        epoch.baseRevision + receipts.length !== row.revision ||
        row.receiptCount !== receipts.length ||
        epoch.receiptCount !== receipts.length ||
        headHash(receipts) !== row.headHash ||
        epoch.headHash !== row.headHash ||
        !verifyChain(
          configuredSecret(process.env),
          receipts,
          row.id,
          expeditionId,
          row.currentEpoch,
        )
      )
        throw invalid();
      await tx.bdExpeditionSession.update({
        where: { id: row.id },
        data: { accountId },
      });
      await this.audit(tx, "PROGRESS_CLAIMED", accountId, row.id);
      return "claimed" as const;
    });
  }
}
