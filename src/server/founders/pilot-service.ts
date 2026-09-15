import type { Prisma } from "@prisma/client";

import { isDatabaseConfigured, prisma } from "@/server/database/prisma";
import {
  createFoundersPilotInvitationTemplate,
  transactionalEmailService,
} from "@/server/email";
import { feedbackCenterService } from "@/server/feedback";
import type { PlatformAdminActor } from "@/server/platform-api";
import { serviceError, serviceOk } from "@/server/services/service-result";

import {
  foundersPilotInterestStatusSchema,
  type FoundersPilotConvertInput,
  type FoundersPilotInterestStatus,
  type FoundersPilotInviteInput,
} from "./pilot-schemas";

const INTEREST_KIND = "founders_interest";
const APPLICATION_KIND = "founders_application";
const MODULE = "nexact-founders";
const PILOT_BATCH_01 = "PILOT_BATCH_01";
const APPLICATION_SOURCE = "CONTROLLED_PILOT_INTEREST_LIST";

type FounderInterestMetadata = {
  applicationId?: string | null;
  area?: string;
  batch?: string;
  email?: string;
  invitedAt?: string;
  kind?: string;
  lastPilotActionAt?: string;
  messageProvided?: boolean;
  module?: string;
  name?: string;
  operationalNotes?: Array<{
    actorId: string | null;
    at: string;
    note: string;
    type: string;
  }>;
  pilotInvitationEmail?: unknown;
  source?: string;
  status?: FoundersPilotInterestStatus;
  submittedCount?: number;
};

export type FoundersPilotInterestRow = {
  applicationId: null | string;
  area: string;
  createdAt: string;
  email: string;
  id: string;
  name: string;
  notes: string[];
  origin: string;
  source: string;
  status: FoundersPilotInterestStatus;
  updatedAt: string;
};

const metadataObject = (
  metadata: Prisma.JsonValue | null,
): FounderInterestMetadata =>
  typeof metadata === "object" && metadata && !Array.isArray(metadata)
    ? (metadata as FounderInterestMetadata)
    : {};

const normalizeStatus = (status: unknown): FoundersPilotInterestStatus => {
  const parsed = foundersPilotInterestStatusSchema.safeParse(status);
  return parsed.success ? parsed.data : "INTERESTED";
};

const operationalNotes = (
  metadata: FounderInterestMetadata,
): NonNullable<FounderInterestMetadata["operationalNotes"]> =>
  Array.isArray(metadata.operationalNotes) ? metadata.operationalNotes : [];

function toInterestRow(feedback: {
  createdAt: Date;
  description: string;
  id: string;
  metadata: Prisma.JsonValue | null;
  title: string;
  updatedAt: Date;
}): FoundersPilotInterestRow {
  const metadata = metadataObject(feedback.metadata);

  return {
    applicationId: metadata.applicationId ?? null,
    area: metadata.area ?? "Não informado",
    createdAt: feedback.createdAt.toISOString(),
    email: metadata.email ?? "não informado",
    id: feedback.id,
    name:
      metadata.name ?? feedback.title.replace("Founders Interest List — ", ""),
    notes: operationalNotes(metadata).map((note) => note.note),
    origin: "Interest List",
    source: metadata.source ?? "founders-public-page",
    status: normalizeStatus(metadata.status),
    updatedAt: feedback.updatedAt.toISOString(),
  };
}

async function auditFounderPilot(params: {
  action: string;
  actor?: PlatformAdminActor | null;
  entityId?: string | null;
  entityType?: string;
  metadata?: Record<string, unknown>;
}) {
  if (!isDatabaseConfigured()) return;

  await prisma.auditLog.create({
    data: {
      action: params.action,
      entityId: params.entityId,
      entityType: params.entityType ?? "FoundersPilot",
      metadata: {
        ...params.metadata,
        platformActor: params.actor
          ? {
              email: params.actor.email,
              externalId: params.actor.externalId,
              grants: params.actor.grants,
              name: params.actor.name,
              permissions: params.actor.permissions,
              roles: params.actor.roles,
            }
          : null,
      } as Prisma.InputJsonValue,
    },
  });
}

async function findInterest(id: string) {
  if (!isDatabaseConfigured()) {
    return serviceError(
      "INTERNAL_ERROR",
      "DATABASE_URL não configurado para operar o Pilot Batch 01.",
    );
  }

  const interest = await prisma.feedback.findFirst({
    where: {
      deletedAt: null,
      id,
      metadata: {
        path: ["kind"],
        equals: INTEREST_KIND,
      },
    },
  });

  return interest
    ? serviceOk(interest)
    : serviceError("NOT_FOUND", "Registro de interesse não encontrado.");
}

async function sendPilotInvitation(input: {
  area: string;
  email: string;
  id: string;
  name: string;
}) {
  const template = createFoundersPilotInvitationTemplate({
    area: input.area,
    fullName: input.name,
  });

  return transactionalEmailService.sendSafely({
    ...template,
    idempotencyKey: `founders-pilot-invitation-${input.id}`,
    tags: {
      flow: "founders-controlled-pilot",
      module: MODULE,
      recordId: input.id,
      template: "founders-pilot-invitation",
    },
    to: input.email,
  });
}

const appendNote = (
  metadata: FounderInterestMetadata,
  input: {
    actorId?: string | null;
    at: string;
    note?: string;
    type: string;
  },
) =>
  input.note
    ? [
        ...operationalNotes(metadata),
        {
          actorId: input.actorId ?? null,
          at: input.at,
          note: input.note,
          type: input.type,
        },
      ]
    : operationalNotes(metadata);

export const foundersPilotService = {
  constants: {
    APPLICATION_KIND,
    APPLICATION_SOURCE,
    INTEREST_KIND,
    PILOT_BATCH_01,
  },

  async listInterests(
    filters: {
      q?: string;
      status?: FoundersPilotInterestStatus;
    } = {},
  ) {
    if (!isDatabaseConfigured()) {
      return serviceOk({ data: [] as FoundersPilotInterestRow[], total: 0 });
    }

    const feedbacks = await prisma.feedback.findMany({
      orderBy: { createdAt: "desc" },
      where: {
        deletedAt: null,
        metadata: {
          path: ["kind"],
          equals: INTEREST_KIND,
        },
        OR: filters.q
          ? [
              { title: { contains: filters.q, mode: "insensitive" } },
              { description: { contains: filters.q, mode: "insensitive" } },
            ]
          : undefined,
      },
    });

    const rows = feedbacks
      .map(toInterestRow)
      .filter((row) => (filters.status ? row.status === filters.status : true));

    return serviceOk({ data: rows, total: rows.length });
  },

  async inviteToPilot(
    interestId: string,
    input: FoundersPilotInviteInput,
    actor: PlatformAdminActor,
  ) {
    const interestResult = await findInterest(interestId);
    if (!interestResult.ok) return interestResult;

    const interest = interestResult.data;
    const previousMetadata = metadataObject(interest.metadata);
    const previousStatus = normalizeStatus(previousMetadata.status);

    if (previousStatus === "CONVERTED_TO_APPLICATION") {
      return serviceError(
        "CONFLICT",
        "Este interesse já foi convertido em candidatura controlada.",
      );
    }

    if (previousStatus === "ARCHIVED") {
      return serviceError(
        "CONFLICT",
        "Interesses arquivados não podem ser convidados para o piloto.",
      );
    }

    if (previousStatus === "INVITED_TO_PILOT") {
      return serviceOk({
        duplicate: true,
        emailDelivery: previousMetadata.pilotInvitationEmail ?? null,
        interest: toInterestRow(interest),
        safety: {
          admissionCreated: false,
          founderNumberReserved: false,
          holdCreated: false,
        },
      });
    }

    const now = new Date().toISOString();
    const email = previousMetadata.email;
    if (!email) {
      return serviceError(
        "VALIDATION_ERROR",
        "Registro de interesse sem e-mail válido para convite.",
      );
    }

    const emailDelivery = await sendPilotInvitation({
      area: previousMetadata.area ?? "Não informado",
      email,
      id: interest.id,
      name: previousMetadata.name ?? "Participante",
    });

    const updated = await prisma.feedback.update({
      data: {
        metadata: {
          ...previousMetadata,
          batch: input.batch,
          invitedAt: now,
          kind: INTEREST_KIND,
          lastPilotActionAt: now,
          module: MODULE,
          operationalNotes: appendNote(previousMetadata, {
            actorId: actor.externalId,
            at: now,
            note: input.operationalNote,
            type: "pilot_invitation",
          }),
          pilotInvitationEmail: {
            ...(emailDelivery.error ? { error: emailDelivery.error } : {}),
            id: emailDelivery.id,
            provider: emailDelivery.provider,
            sent: emailDelivery.status === "sent",
          },
          status: "INVITED_TO_PILOT",
        } as Prisma.InputJsonValue,
        status: "TRIAGE",
      },
      where: { id: interest.id },
    });

    await auditFounderPilot({
      action: "FoundersPilotInvitationSent",
      actor,
      entityId: interest.id,
      entityType: "FoundersInterest",
      metadata: {
        batch: input.batch,
        emailDelivery,
        previousStatus,
        status: "INVITED_TO_PILOT",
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
      interest: toInterestRow(updated),
      safety: {
        admissionCreated: false,
        founderNumberReserved: false,
        holdCreated: false,
      },
    });
  },

  async convertToApplication(
    interestId: string,
    input: FoundersPilotConvertInput,
    actor: PlatformAdminActor,
  ) {
    const interestResult = await findInterest(interestId);
    if (!interestResult.ok) return interestResult;

    const interest = interestResult.data;
    const previousMetadata = metadataObject(interest.metadata);

    if (previousMetadata.applicationId) {
      return serviceOk({
        applicationId: previousMetadata.applicationId,
        duplicate: true,
        interest: toInterestRow(interest),
        safety: {
          admissionCreated: false,
          founderNumberReserved: false,
          holdCreated: false,
        },
      });
    }

    const now = new Date().toISOString();
    const name = previousMetadata.name ?? "Participante";
    const area = previousMetadata.area ?? "Não informado";
    const email = previousMetadata.email ?? "não informado";

    const application = await feedbackCenterService.createFeedback(
      {
        attachments: [],
        category: "other",
        description: [
          `Nome: ${name}`,
          `E-mail: ${email}`,
          `Área de atuação: ${area}`,
          `Origem: ${APPLICATION_SOURCE}`,
          `Batch: ${input.batch}`,
          "Status: APPLICATION_STARTED",
          "Elegibilidade: PENDING_MANUAL_REVIEW",
          "Aviso: esta candidatura controlada não cria HOLD, Founder Membership, Founder Number ou admissão.",
          "Regra FIFO: a data de interesse não define prioridade ordinal.",
        ].join("\n"),
        language: "pt-BR",
        metadata: {
          admissionCommitted: false,
          area,
          batch: input.batch,
          breakingAdmissionRule: false,
          email,
          eligibilityChecklistVersion: input.eligibilityChecklistVersion,
          eligibilityStatus: "PENDING_MANUAL_REVIEW",
          founderNumber: null,
          hold: null,
          holdCreatedAt: null,
          interestCreatedAt: interest.createdAt.toISOString(),
          interestId: interest.id,
          kind: APPLICATION_KIND,
          module: MODULE,
          name,
          readyForAdmissionAt: null,
          secondReview: {
            required: true,
            status: "PENDING_DISTINCT_ACTOR",
          },
          source: APPLICATION_SOURCE,
          status: "APPLICATION_STARTED",
        },
        priority: "medium",
        title: `Founder Candidate Application — ${name}`,
      },
      null,
    );

    if (!application.ok) return application;

    const updatedMetadata = {
      ...previousMetadata,
      applicationId: application.data.id,
      batch: input.batch,
      convertedAt: now,
      kind: INTEREST_KIND,
      lastPilotActionAt: now,
      module: MODULE,
      operationalNotes: appendNote(previousMetadata, {
        actorId: actor.externalId,
        at: now,
        note: input.operationalNote,
        type: "interest_conversion",
      }),
      status: "CONVERTED_TO_APPLICATION",
    };

    const updated = await prisma.feedback.update({
      data: {
        metadata: updatedMetadata as Prisma.InputJsonValue,
        status: "IN_DEVELOPMENT",
      },
      where: { id: interest.id },
    });

    await auditFounderPilot({
      action: "FoundersInterestConvertedToApplication",
      actor,
      entityId: application.data.id,
      entityType: "FoundersApplication",
      metadata: {
        batch: input.batch,
        interestId: interest.id,
        source: APPLICATION_SOURCE,
      },
    });

    return serviceOk({
      applicationId: application.data.id,
      duplicate: false,
      interest: toInterestRow(updated),
      safety: {
        admissionCreated: false,
        founderNumberReserved: false,
        holdCreated: false,
      },
    });
  },
};
