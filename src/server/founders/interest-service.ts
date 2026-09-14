import type { Prisma } from "@prisma/client";
import { z } from "zod";

import { isDatabaseConfigured, prisma } from "@/server/database/prisma";
import {
  createFoundersInterestConfirmationTemplate,
  transactionalEmailService,
} from "@/server/email";
import { feedbackCenterService } from "@/server/feedback";
import { checkRateLimit } from "@/server/middleware/rate-limit";
import { serviceError, serviceOk } from "@/server/services/service-result";

export const founderInterestStatusSchema = z.enum([
  "INTERESTED",
  "CONTACTED",
  "INVITED_TO_PILOT",
  "CONVERTED_TO_APPLICATION",
  "ARCHIVED",
]);

export const foundersInterestSchema = z.object({
  area: z.string().trim().min(2).max(120),
  consent: z.literal(true, {
    error: "É necessário aceitar o aviso de interesse.",
  }),
  email: z.string().trim().toLowerCase().email().max(254),
  message: z.string().trim().max(1000).optional().default(""),
  name: z.string().trim().min(2).max(120),
  website: z.string().trim().max(120).optional().default(""),
});

export type FoundersInterestInput = z.infer<typeof foundersInterestSchema>;

type FoundersInterestContext = {
  ipAddress?: string | null;
  userAgent?: string | null;
};

const INTEREST_KIND = "founders_interest";
const MODULE = "nexact-founders";

const normalizeInterest = (input: FoundersInterestInput) => ({
  area: input.area.trim(),
  email: input.email.trim().toLowerCase(),
  message: input.message?.trim() ?? "",
  name: input.name.trim(),
});

const metadataObject = (metadata: Prisma.JsonValue | null) =>
  typeof metadata === "object" && metadata && !Array.isArray(metadata)
    ? metadata
    : {};

const publicDescription = (interest: ReturnType<typeof normalizeInterest>) =>
  [
    `Nome: ${interest.name}`,
    `E-mail: ${interest.email}`,
    `Área de atuação: ${interest.area}`,
    interest.message ? `Mensagem: ${interest.message}` : null,
    "Status: INTERESTED",
    "Aviso aceito: este cadastro registra apenas interesse e não garante candidatura, admissão, vaga ou Founder Number.",
  ]
    .filter(Boolean)
    .join("\n");

async function sendInterestConfirmation(input: {
  area: string;
  email: string;
  id: string;
  name: string;
}) {
  const template = createFoundersInterestConfirmationTemplate({
    area: input.area,
    fullName: input.name,
  });

  return transactionalEmailService.sendSafely({
    ...template,
    idempotencyKey: `founders-interest-confirmation-${input.email}`,
    tags: {
      flow: "founders-interest",
      module: MODULE,
      recordId: input.id,
      template: "founders-interest-confirmation",
    },
    to: input.email,
  });
}

async function auditFoundersInterest(params: {
  action: string;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
}) {
  if (!isDatabaseConfigured()) return;

  await prisma.auditLog.create({
    data: {
      action: params.action,
      entityId: params.entityId,
      entityType: "FoundersInterest",
      metadata: params.metadata as Prisma.InputJsonValue,
    },
  });
}

async function findExistingInterest(email: string) {
  return prisma.feedback.findFirst({
    orderBy: { createdAt: "asc" },
    where: {
      deletedAt: null,
      metadata: {
        path: ["kind"],
        equals: INTEREST_KIND,
      },
      OR: [
        {
          metadata: {
            path: ["email"],
            equals: email,
          },
        },
        {
          description: {
            contains: `E-mail: ${email}`,
            mode: "insensitive",
          },
        },
      ],
    },
  });
}

export const foundersInterestService = {
  async register(
    input: FoundersInterestInput,
    context: FoundersInterestContext,
  ) {
    const rateLimit = checkRateLimit(
      `founders-interest:${context.ipAddress ?? input.email}`,
      5,
      60 * 10,
    );

    if (!rateLimit.allowed) {
      return serviceError(
        "RATE_LIMITED",
        "Muitas tentativas em sequência. Aguarde alguns minutos e tente novamente.",
      );
    }

    if (input.website) {
      return serviceOk({
        duplicate: false,
        id: null,
        status: "INTERESTED" as const,
      });
    }

    if (!isDatabaseConfigured()) {
      return serviceError(
        "INTERNAL_ERROR",
        "DATABASE_URL não configurado para registrar interesses reais.",
      );
    }

    const interest = normalizeInterest(input);
    const existing = await findExistingInterest(interest.email);

    if (existing) {
      const previousMetadata = metadataObject(existing.metadata);
      const submittedCount =
        "submittedCount" in previousMetadata &&
        typeof previousMetadata.submittedCount === "number"
          ? previousMetadata.submittedCount + 1
          : 2;

      const updated = await prisma.feedback.update({
        data: {
          description: publicDescription(interest),
          metadata: {
            ...previousMetadata,
            area: interest.area,
            email: interest.email,
            kind: INTEREST_KIND,
            lastSubmittedAt: new Date().toISOString(),
            messageProvided: Boolean(interest.message),
            module: MODULE,
            name: interest.name,
            source: "founders-public-page",
            status: "INTERESTED",
            submittedCount,
          } as Prisma.InputJsonValue,
          title: `Founders Interest List — ${interest.name}`,
        },
        where: { id: existing.id },
      });
      const emailDelivery = await sendInterestConfirmation({
        area: interest.area,
        email: interest.email,
        id: updated.id,
        name: interest.name,
      });

      await auditFoundersInterest({
        action: "FoundersInterestUpdated",
        entityId: updated.id,
        metadata: {
          duplicate: true,
          email: interest.email,
          emailDelivery,
          status: "INTERESTED",
        },
      });

      return serviceOk({
        duplicate: true,
        emailDelivery: {
          ...(emailDelivery.error ? { error: emailDelivery.error } : {}),
          id: emailDelivery.id,
          provider: emailDelivery.provider,
          sent: emailDelivery.status === "sent",
        },
        id: updated.id,
        status: "INTERESTED" as const,
      });
    }

    const result = await feedbackCenterService.createFeedback({
      attachments: [],
      category: "other",
      description: publicDescription(interest),
      language: "pt-BR",
      metadata: {
        area: interest.area,
        email: interest.email,
        kind: INTEREST_KIND,
        messageProvided: Boolean(interest.message),
        module: MODULE,
        name: interest.name,
        privacyPurpose: [
          "registrar interesse",
          "comunicar novidades relacionadas ao NEXACT Founders",
          "informar futura abertura de candidaturas",
        ],
        source: "founders-public-page",
        status: "INTERESTED",
        submittedCount: 1,
        userAgent: context.userAgent ?? null,
      },
      priority: "low",
      title: `Founders Interest List — ${interest.name}`,
    });

    if (!result.ok) return result;
    const emailDelivery = await sendInterestConfirmation({
      area: interest.area,
      email: interest.email,
      id: result.data.id,
      name: interest.name,
    });

    await auditFoundersInterest({
      action: "FoundersInterestRegistered",
      entityId: result.data.id,
      metadata: {
        duplicate: false,
        email: interest.email,
        emailDelivery,
        status: "INTERESTED",
      },
    });

    return serviceOk({
      duplicate: false,
      emailDelivery: {
        ...(emailDelivery.error ? { error: emailDelivery.error } : {}),
        id: emailDelivery.id,
        provider: emailDelivery.provider,
        sent: emailDelivery.status === "sent",
      },
      id: result.data.id,
      status: "INTERESTED" as const,
    });
  },
};
