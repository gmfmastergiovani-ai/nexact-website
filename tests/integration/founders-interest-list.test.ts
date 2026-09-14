import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { foundersInterestSchema } from "@/server/founders";

const root = process.cwd();

async function source(path: string) {
  return readFile(resolve(root, path), "utf8");
}

describe("NF-WEB-02 — Founders Interest List", () => {
  it("publica uma CTA real de interesse sem abrir candidaturas públicas", async () => {
    const page = await source("src/app/founders/page.tsx");

    expect(page).toContain("Quero fazer parte do Founding 100");
    expect(page).toContain("As candidaturas públicas ainda não estão abertas.");
    expect(page).toContain("<FoundersInterestForm");
    expect(page).not.toMatch(/Public Applications|FD35|35%|Inscreva-se agora/);
  });

  it("mantém Founder 001 sem exposição automática de nome pessoal", async () => {
    const page = await source("src/app/founders/page.tsx");

    expect(page).toContain("Founder 001/100 — posição atribuída");
    expect(page).not.toContain("Giovani Marques");
  });

  it("valida dados mínimos, consentimento obrigatório e honeypot", () => {
    const valid = foundersInterestSchema.safeParse({
      area: "Engenharia",
      consent: true,
      email: "Pessoa@Example.com",
      message: "Quero acompanhar a abertura.",
      name: "Pessoa Interessada",
      website: "",
    });

    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.email).toBe("pessoa@example.com");
    }

    const invalid = foundersInterestSchema.safeParse({
      area: "TI",
      consent: false,
      email: "email-invalido",
      name: "",
    });

    expect(invalid.success).toBe(false);
  });

  it("usa o Feedback Center como persistência separada de Founder Application", async () => {
    const [service, route, docs, template] = await Promise.all([
      source("src/server/founders/interest-service.ts"),
      source("src/app/api/v1/founders/interest/route.ts"),
      source("docs/NEXACT-FOUNDERS-INTEREST-LIST.md"),
      source("src/server/email/templates.ts"),
    ]);

    expect(route).toContain("foundersInterestService.register");
    expect(service).toContain('const INTEREST_KIND = "founders_interest"');
    expect(service).toContain("kind: INTEREST_KIND");
    expect(service).toContain("feedbackCenterService.createFeedback");
    expect(service).toContain("submittedCount");
    expect(service).toContain("FoundersInterestRegistered");
    expect(service).toContain("sendInterestConfirmation");
    expect(service).toContain("founders-interest-confirmation");
    expect(template).toContain("Interesse registrado no NEXACT Founders");
    expect(docs).toContain("/admin/feedback?q=Founders%20Interest%20List");
    expect(docs).toContain("E-mail transacional");
    expect(`${service}\n${route}`).not.toMatch(
      /FounderApplication|ready_for_admission_at|Founder Number criado|HOLD/,
    );
  });

  it("preserva a integridade Founding 100 e não altera capacity", async () => {
    const docs = await source("docs/NEXACT-FOUNDERS-INTEREST-LIST.md");

    expect(docs).toContain("committed`: 1");
    expect(docs).toContain("available`: 99");
    expect(docs).toContain("A Interest List não altera");
    expect(docs).not.toContain("1/100 preenchidas");
    expect(docs).not.toContain("99 vagas restantes");
  });
});
