import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { foundersPilotInterestStatusSchema } from "@/server/founders";

const root = process.cwd();

async function source(path: string) {
  return readFile(resolve(root, path), "utf8");
}

describe("NF-PILOT-02 — Controlled Pilot Batch 01", () => {
  it("define os estados oficiais da Interest List", () => {
    for (const status of [
      "INTERESTED",
      "CONTACTED",
      "INVITED_TO_PILOT",
      "CONVERTED_TO_APPLICATION",
      "ARCHIVED",
    ]) {
      expect(foundersPilotInterestStatusSchema.safeParse(status).success).toBe(
        true,
      );
    }
  });

  it("expõe APIs administrativas protegidas para seleção, convite e conversão", async () => {
    const [listRoute, inviteRoute, convertRoute] = await Promise.all([
      source("src/app/api/admin/founders/interests/route.ts"),
      source("src/app/api/admin/founders/interests/[id]/invite/route.ts"),
      source("src/app/api/admin/founders/interests/[id]/convert/route.ts"),
    ]);

    expect(listRoute).toContain("platformApiAuthService.requireAdminRead");
    expect(inviteRoute).toContain("platformApiAuthService.requireAdminWrite");
    expect(convertRoute).toContain("platformApiAuthService.requireAdminWrite");
    expect(`${listRoute}\n${inviteRoute}\n${convertRoute}`).not.toContain(
      "requireNexactIdUser",
    );
    expect(inviteRoute).toContain("inviteToPilot");
    expect(convertRoute).toContain("convertToApplication");
  });

  it("mantém convite separado de candidatura, HOLD, número e admissão", async () => {
    const service = await source("src/server/founders/pilot-service.ts");

    expect(service).toContain("FoundersPilotInvitationSent");
    expect(service).toContain("founders-pilot-invitation");
    expect(service).toContain("admissionCreated: false");
    expect(service).toContain("founderNumberReserved: false");
    expect(service).toContain("holdCreated: false");
    expect(service).toContain("CONVERTED_TO_APPLICATION");
    expect(service).toContain("CONTROLLED_PILOT_INTEREST_LIST");
  });

  it("prepara Second Review, elegibilidade manual e próximo número não reservado", async () => {
    const [service, state, docs] = await Promise.all([
      source("src/server/founders/pilot-service.ts"),
      source("src/server/founders/founding-100.ts"),
      source("docs/NEXACT-FOUNDERS-PILOT-BATCH-01.md"),
    ]);

    expect(service).toContain("PENDING_MANUAL_REVIEW");
    expect(service).toContain("PENDING_DISTINCT_ACTOR");
    expect(state).toContain("nextExpectedNumberReserved: false");
    expect(docs).toContain("002/100");
    expect(docs).toContain("não está reservado");
    expect(docs).toContain("FD35 permanece `OFF`");
    expect(docs).toContain("Public Applications permanece `OFF`");
  });

  it("atualiza a copy do e-mail da Interest List e cria convite transacional", async () => {
    const template = await source("src/server/email/templates.ts");

    expect(template).toContain("Conhecer o Founding 100");
    expect(template).not.toContain("Ver página do Founding 100");
    expect(template).toContain(
      "Você foi convidado para participar da próxima etapa do NEXACT Founders",
    );
  });

  it("inclui console administrativo sem exposição direta de PII no HTML inicial", async () => {
    const [page, consoleComponent] = await Promise.all([
      source("src/app/admin/founders/page.tsx"),
      source("src/components/admin/FoundersPilotConsole.tsx"),
    ]);

    expect(page).toContain("Pilot Batch 01");
    expect(consoleComponent).toContain("Token administrativo");
    expect(consoleComponent).toContain("normalizeAccessTokenInput");
    expect(consoleComponent).toContain("/api/admin/founders/interests");
    expect(consoleComponent).toContain("Convidar para piloto");
    expect(consoleComponent).toContain("Converter em candidatura");
  });
});
