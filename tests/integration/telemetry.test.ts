import { describe, expect, it } from "vitest";

import { telemetryService } from "@/server/telemetry";

const subjectId = "subject-test-001";
const appId = "nexactcad";

const runtime = {
  appVersion: "1.0.0-preview",
  architecture: "x64",
  channel: "preview" as const,
  locale: "pt-BR",
  osName: "Windows",
  osVersion: "11",
};

describe("telemetryService", () => {
  it("bloqueia eventos sem opt-in explícito", async () => {
    telemetryService.__resetForTests();

    const result = await telemetryService.recordEvent({
      appId,
      eventType: "startup",
      runtime,
      subjectId,
    });

    expect(result.ok).toBe(false);
  });

  it("registra evento técnico após aceite de telemetria", async () => {
    telemetryService.__resetForTests();

    await telemetryService.setConsent({
      appId,
      channel: "preview",
      status: "accepted",
      subjectId,
    });

    const result = await telemetryService.recordEvent({
      appId,
      eventType: "api",
      metadata: {
        endpoint: "/api/v1/licenses/validate",
        fileContent: "conteúdo proibido",
      },
      operation: "license-validation",
      performance: { apiMs: 210, durationMs: 210 },
      runtime,
      severity: "info",
      subjectId,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.metadata.fileContent).toBeUndefined();
    expect(result.data.metadata.endpoint).toBe("/api/v1/licenses/validate");
  });

  it("revogação impede novos envios", async () => {
    telemetryService.__resetForTests();

    await telemetryService.setConsent({
      appId,
      status: "accepted",
      subjectId,
    });
    await telemetryService.setConsent({
      appId,
      status: "revoked",
      subjectId,
    });

    const result = await telemetryService.recordEvent({
      appId,
      eventType: "crash",
      runtime,
      severity: "critical",
      subjectId,
    });

    expect(result.ok).toBe(false);
  });

  it("sanitiza relatórios técnicos antes do armazenamento", async () => {
    telemetryService.__resetForTests();

    await telemetryService.setConsent({
      appId,
      status: "accepted",
      subjectId,
    });

    const result = await telemetryService.createDiagnosticReport({
      appId,
      logs: ["email=usuario@nexact.com.br", "token=abc123", "startup=1840ms"],
      metadata: {
        document: "desenho-proibido.dwg",
        operation: "startup",
      },
      previewAccepted: true,
      problemDescription:
        "Aplicativo demorou para iniciar durante validação técnica.",
      runtime,
      subjectId,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.metadata.document).toBeUndefined();
    expect(result.data.logs.join("\n")).not.toContain("usuario@nexact.com.br");
    expect(result.data.logs.join("\n")).not.toContain("abc123");
  });
});
