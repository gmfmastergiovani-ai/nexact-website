import { randomUUID } from "node:crypto";

import { prisma } from "@/server/database/prisma";
import { deviceService } from "@/server/devices";
import {
  createEmailVerificationTemplate,
  createPasswordResetTemplate,
  transactionalEmailService,
} from "@/server/email";
import { checkRateLimit } from "@/server/middleware/rate-limit";
import {
  serviceError,
  serviceOk,
  type ServiceResult,
} from "@/server/services/service-result";

import { hashPassword, verifyPassword } from "./password";
import {
  createJwt,
  createOpaqueToken,
  createTokenExpiration,
  hashToken,
  tokenTtl,
  verifyJwt,
} from "./tokens";
import type {
  NexactIdAuthResponse,
  NexactIdClientContext,
  NexactIdSessionSummary,
} from "./types";

const normalizeEmail = (email: string) => email.trim().toLowerCase();

const createNexactPublicId = () => `nxt_${randomUUID()}`;

const shouldExposeTransactionalToken = () =>
  process.env.NODE_ENV !== "production" ||
  !transactionalEmailService.isConfigured();

const maskAuthResponse = async (
  input: {
    email: string;
    emailVerified: boolean;
    fullName: string;
    id: string;
    nexactId: string;
    role: string;
  },
  context: NexactIdClientContext,
): Promise<NexactIdAuthResponse> => {
  const sessionExpiresAt = createTokenExpiration(tokenTtl.refreshTokenSeconds);

  const session = await prisma.userSession.create({
    data: {
      expiresAt: sessionExpiresAt,
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
      userId: input.id,
    },
  });

  const accessToken = createJwt({
    email: input.email,
    nexactId: input.nexactId,
    role: input.role,
    sessionId: session.id,
    type: "access",
    userId: input.id,
  });
  const refreshToken = createJwt({
    email: input.email,
    nexactId: input.nexactId,
    role: input.role,
    sessionId: session.id,
    type: "refresh",
    userId: input.id,
  });

  const refreshRecord = await prisma.authToken.create({
    data: {
      expiresAt: sessionExpiresAt,
      metadata: {
        ipAddress: context.ipAddress ?? null,
        sessionId: session.id,
        userAgent: context.userAgent ?? null,
      },
      purpose: "REFRESH",
      tokenHash: hashToken(refreshToken.token),
      userId: input.id,
    },
  });

  await prisma.userSession.update({
    data: { refreshTokenId: refreshRecord.id },
    where: { id: session.id },
  });

  return {
    accessToken: accessToken.token,
    expiresInSeconds: accessToken.expiresInSeconds,
    refreshToken: refreshToken.token,
    session: {
      expiresAt: sessionExpiresAt.toISOString(),
      id: session.id,
    },
    tokenType: "Bearer",
    user: {
      email: input.email,
      emailVerified: input.emailVerified,
      fullName: input.fullName,
      id: input.id,
      nexactId: input.nexactId,
      role: input.role,
    },
  };
};

export const nexactIdService = {
  async register(
    input: {
      companyName?: string;
      email: string;
      fullName: string;
      password: string;
    },
    context: NexactIdClientContext,
  ): Promise<
    ServiceResult<
      NexactIdAuthResponse & {
        emailDelivery: {
          error?: string;
          id: null | string;
          provider: "disabled" | "resend";
          sent: boolean;
        };
        emailVerificationToken?: string;
      }
    >
  > {
    const email = normalizeEmail(input.email);
    const rateLimit = checkRateLimit(
      `nexact-id:register:${context.ipAddress ?? email}`,
      12,
      60,
    );
    if (!rateLimit.allowed) {
      return serviceError(
        "RATE_LIMITED",
        "Muitas tentativas de cadastro. Tente novamente em instantes.",
      );
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return serviceError(
        "CONFLICT",
        "Já existe uma conta NEXACT ID para este e-mail.",
      );
    }

    const passwordHash = await hashPassword(input.password);
    const nexactId = createNexactPublicId();
    const companySlug = input.companyName
      ? input.companyName
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "")
      : null;

    const user = await prisma.$transaction(async (tx) => {
      const company = input.companyName
        ? await tx.company.create({
            data: {
              name: input.companyName,
              slug: `${companySlug || "empresa"}-${randomUUID().slice(0, 8)}`,
            },
          })
        : null;

      const createdUser = await tx.user.create({
        data: {
          companyId: company?.id,
          email,
          fullName: input.fullName,
          nexactId,
          passwordHash,
          profile: { create: {} },
          preferences: { create: {} },
          role: "CLIENT",
        },
      });

      await tx.nexactIdentity.create({
        data: {
          displayName: input.fullName,
          primaryEmail: email,
          publicId: nexactId,
          userId: createdUser.id,
        },
      });

      await tx.authAccount.create({
        data: {
          provider: "NEXACT_ID",
          providerAccountId: email,
          userId: createdUser.id,
        },
      });

      await tx.auditLog.create({
        data: {
          action: "nexact_id.user_registered",
          actorId: createdUser.id,
          companyId: company?.id,
          entityId: createdUser.id,
          entityType: "User",
          ipAddress: context.ipAddress,
          userAgent: context.userAgent,
        },
      });

      return createdUser;
    });

    const emailVerificationToken = createOpaqueToken();
    await prisma.authToken.create({
      data: {
        expiresAt: createTokenExpiration(tokenTtl.emailVerificationSeconds),
        purpose: "EMAIL_CONFIRMATION",
        tokenHash: hashToken(emailVerificationToken),
        userId: user.id,
      },
    });

    const authResponse = await maskAuthResponse(user, context);
    const verificationTemplate = createEmailVerificationTemplate({
      fullName: user.fullName,
      token: emailVerificationToken,
    });
    const emailDelivery = await transactionalEmailService.sendSafely({
      ...verificationTemplate,
      idempotencyKey: `nexact-id-email-verification-${user.id}`,
      tags: {
        flow: "email-verification",
        product: "nexact-id",
      },
      to: user.email,
    });

    await prisma.auditLog.create({
      data: {
        action: "nexact_id.email_verification_requested",
        actorId: user.id,
        companyId: user.companyId,
        entityId: user.id,
        entityType: "User",
        ipAddress: context.ipAddress,
        metadata: {
          deliveryId: emailDelivery.id,
          error: emailDelivery.error ?? null,
          provider: emailDelivery.provider,
          sent: emailDelivery.status === "sent",
        },
        userAgent: context.userAgent,
      },
    });

    return serviceOk({
      ...authResponse,
      emailDelivery: {
        ...(emailDelivery.error ? { error: emailDelivery.error } : {}),
        id: emailDelivery.id,
        provider: emailDelivery.provider,
        sent: emailDelivery.status === "sent",
      },
      ...(shouldExposeTransactionalToken() ? { emailVerificationToken } : {}),
    });
  },

  async login(
    input: {
      device?: {
        appId?: string;
        appSlug?: string;
        appVersion?: string;
        fingerprint?: string;
        licenseId?: string;
        metadata?: Record<string, unknown>;
        name?: string;
        platform?: "ANDROID" | "IOS" | "WEB" | "WINDOWS" | "MACOS" | "LINUX";
      };
      email: string;
      password: string;
    },
    context: NexactIdClientContext,
  ): Promise<ServiceResult<NexactIdAuthResponse>> {
    const email = normalizeEmail(input.email);
    const rateLimit = checkRateLimit(
      `nexact-id:login:${context.ipAddress ?? email}`,
      8,
      60,
    );
    if (!rateLimit.allowed) {
      return serviceError(
        "RATE_LIMITED",
        "Muitas tentativas de login. Aguarde e tente novamente.",
      );
    }

    const user = await prisma.user.findUnique({ where: { email } });
    const validPassword = await verifyPassword(
      input.password,
      user?.passwordHash,
    );
    if (!user || !validPassword || user.deletedAt || user.status !== "ACTIVE") {
      return serviceError("UNAUTHORIZED", "E-mail ou senha inválidos.");
    }

    let deviceId: string | undefined;
    if (input.device?.fingerprint) {
      const deviceRegistration = await deviceService.register(
        {
          appId: input.device.appId,
          appSlug: input.device.appSlug,
          appVersion: input.device.appVersion,
          fingerprint: input.device.fingerprint,
          licenseId: input.device.licenseId,
          metadata: input.device.metadata,
          name: input.device.name ?? "Dispositivo NEXACT",
          platform: input.device.platform ?? "WEB",
        },
        user,
        context,
      );
      if (!deviceRegistration.ok) return deviceRegistration;

      deviceId = deviceRegistration.data.device.id;
    }

    await prisma.user.update({
      data: { lastLoginAt: new Date() },
      where: { id: user.id },
    });

    const response = await maskAuthResponse(user, context);

    if (deviceId) {
      await prisma.userSession.update({
        data: { deviceId },
        where: { id: response.session.id },
      });
    }

    await prisma.auditLog.create({
      data: {
        action: "nexact_id.user_logged_in",
        actorId: user.id,
        companyId: user.companyId,
        entityId: response.session.id,
        entityType: "UserSession",
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
      },
    });

    return serviceOk(response);
  },

  async refresh(
    refreshToken: string,
    context: NexactIdClientContext,
  ): Promise<ServiceResult<NexactIdAuthResponse>> {
    const payload = verifyJwt(refreshToken, "refresh");
    if (!payload)
      return serviceError(
        "UNAUTHORIZED",
        "Refresh token inválido ou expirado.",
      );

    const storedToken = await prisma.authToken.findUnique({
      where: { tokenHash: hashToken(refreshToken) },
    });
    if (!storedToken || storedToken.revokedAt || storedToken.usedAt) {
      return serviceError("UNAUTHORIZED", "Sessão expirada ou revogada.");
    }

    const session = await prisma.userSession.findUnique({
      include: { user: true },
      where: { id: payload.sessionId },
    });
    if (!session || session.revokedAt || session.expiresAt < new Date()) {
      return serviceError("UNAUTHORIZED", "Sessão expirada ou revogada.");
    }

    await prisma.authToken.update({
      data: { usedAt: new Date() },
      where: { id: storedToken.id },
    });

    await prisma.userSession.update({
      data: { revokedAt: new Date() },
      where: { id: session.id },
    });

    return serviceOk(await maskAuthResponse(session.user, context));
  },

  async logout(
    input: { allSessions?: boolean; refreshToken?: string; sessionId?: string },
    authenticatedUserId?: string,
  ) {
    const now = new Date();
    const sessionIdFromToken = input.refreshToken
      ? verifyJwt(input.refreshToken, "refresh")?.sessionId
      : undefined;
    const targetSessionId = input.sessionId ?? sessionIdFromToken;

    if (input.allSessions && authenticatedUserId) {
      await prisma.userSession.updateMany({
        data: { revokedAt: now },
        where: { userId: authenticatedUserId, revokedAt: null },
      });
      await prisma.authToken.updateMany({
        data: { revokedAt: now },
        where: { userId: authenticatedUserId, revokedAt: null },
      });
      return serviceOk({ revoked: "all" as const });
    }

    if (!targetSessionId) {
      return serviceError(
        "VALIDATION_ERROR",
        "Informe a sessão ou refresh token para logout.",
      );
    }

    const session = await prisma.userSession.findUnique({
      where: { id: targetSessionId },
    });
    if (
      !session ||
      (authenticatedUserId && session.userId !== authenticatedUserId)
    ) {
      return serviceError("NOT_FOUND", "Sessão não encontrada.");
    }

    await prisma.userSession.update({
      data: { revokedAt: now },
      where: { id: session.id },
    });

    if (session.refreshTokenId) {
      await prisma.authToken.update({
        data: { revokedAt: now },
        where: { id: session.refreshTokenId },
      });
    }

    return serviceOk({ revoked: targetSessionId });
  },

  async requestPasswordReset(emailInput: string): Promise<
    ServiceResult<{
      emailDelivery: {
        error?: string;
        id: null | string;
        provider: "disabled" | "resend";
        sent: boolean;
      };
      resetToken?: null | string;
      status: "accepted";
    }>
  > {
    const email = normalizeEmail(emailInput);
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user || user.deletedAt) {
      return serviceOk({
        emailDelivery: {
          id: null,
          provider: "disabled",
          sent: false,
        },
        resetToken: null,
        status: "accepted" as const,
      });
    }

    const resetToken = createOpaqueToken();
    await prisma.authToken.create({
      data: {
        expiresAt: createTokenExpiration(tokenTtl.passwordResetSeconds),
        purpose: "PASSWORD_RESET",
        tokenHash: hashToken(resetToken),
        userId: user.id,
      },
    });
    const resetTemplate = createPasswordResetTemplate({
      fullName: user.fullName,
      token: resetToken,
    });
    const emailDelivery = await transactionalEmailService.sendSafely({
      ...resetTemplate,
      idempotencyKey: `nexact-id-password-reset-${user.id}-${hashToken(resetToken).slice(0, 16)}`,
      tags: {
        flow: "password-reset",
        product: "nexact-id",
      },
      to: user.email,
    });

    return serviceOk({
      emailDelivery: {
        ...(emailDelivery.error ? { error: emailDelivery.error } : {}),
        id: emailDelivery.id,
        provider: emailDelivery.provider,
        sent: emailDelivery.status === "sent",
      },
      ...(shouldExposeTransactionalToken() ? { resetToken } : {}),
      status: "accepted" as const,
    });
  },

  async resetPassword(input: { newPassword: string; token: string }) {
    const tokenHash = hashToken(input.token);
    const storedToken = await prisma.authToken.findUnique({
      where: { tokenHash },
    });
    if (
      !storedToken ||
      storedToken.purpose !== "PASSWORD_RESET" ||
      storedToken.usedAt ||
      storedToken.revokedAt ||
      storedToken.expiresAt < new Date() ||
      !storedToken.userId
    ) {
      return serviceError(
        "UNAUTHORIZED",
        "Token de redefinição inválido ou expirado.",
      );
    }

    await prisma.$transaction([
      prisma.user.update({
        data: { passwordHash: await hashPassword(input.newPassword) },
        where: { id: storedToken.userId },
      }),
      prisma.authToken.update({
        data: { usedAt: new Date() },
        where: { id: storedToken.id },
      }),
      prisma.userSession.updateMany({
        data: { revokedAt: new Date() },
        where: { userId: storedToken.userId, revokedAt: null },
      }),
    ]);

    return serviceOk({ passwordChanged: true });
  },

  async changePassword(
    input: { currentPassword: string; newPassword: string },
    authenticatedUserId: string,
  ) {
    const user = await prisma.user.findUnique({
      where: { id: authenticatedUserId },
    });
    const validPassword = await verifyPassword(
      input.currentPassword,
      user?.passwordHash,
    );
    if (!user || !validPassword) {
      return serviceError("UNAUTHORIZED", "Senha atual inválida.");
    }

    await prisma.user.update({
      data: { passwordHash: await hashPassword(input.newPassword) },
      where: { id: user.id },
    });

    return serviceOk({ passwordChanged: true });
  },

  async verifyEmail(token: string) {
    const tokenHash = hashToken(token);
    const storedToken = await prisma.authToken.findUnique({
      where: { tokenHash },
    });
    if (
      !storedToken ||
      storedToken.purpose !== "EMAIL_CONFIRMATION" ||
      storedToken.usedAt ||
      storedToken.revokedAt ||
      storedToken.expiresAt < new Date() ||
      !storedToken.userId
    ) {
      return serviceError(
        "UNAUTHORIZED",
        "Token de verificação inválido ou expirado.",
      );
    }

    await prisma.$transaction([
      prisma.user.update({
        data: { emailVerified: true },
        where: { id: storedToken.userId },
      }),
      prisma.authToken.update({
        data: { usedAt: new Date() },
        where: { id: storedToken.id },
      }),
    ]);

    return serviceOk({ emailVerified: true });
  },

  async listSessions(
    userId: string,
  ): Promise<ServiceResult<NexactIdSessionSummary[]>> {
    const sessions = await prisma.userSession.findMany({
      orderBy: { createdAt: "desc" },
      where: { userId },
    });

    return serviceOk(
      sessions.map((session) => ({
        createdAt: session.createdAt.toISOString(),
        expiresAt: session.expiresAt.toISOString(),
        id: session.id,
        ipAddress: session.ipAddress,
        revokedAt: session.revokedAt?.toISOString() ?? null,
        userAgent: session.userAgent,
      })),
    );
  },

  async getAuthenticatedUser(accessToken: string) {
    const payload = verifyJwt(accessToken, "access");
    if (!payload)
      return serviceError(
        "UNAUTHORIZED",
        "Token de acesso inválido ou expirado.",
      );

    const session = await prisma.userSession.findUnique({
      include: { user: true },
      where: { id: payload.sessionId },
    });
    if (!session || session.revokedAt || session.expiresAt < new Date()) {
      return serviceError("UNAUTHORIZED", "Sessão inválida ou expirada.");
    }

    return serviceOk(session.user);
  },
};
