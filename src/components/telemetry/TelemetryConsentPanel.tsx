"use client";

import { useMemo, useState } from "react";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { Paragraph } from "@/components/ui/Paragraph";
import { Textarea } from "@/components/ui/Textarea";

const appId = "nexactcad";

function getSubjectId() {
  const storageKey = "nexact.telemetry.subject";
  const existing = window.localStorage.getItem(storageKey);
  if (existing) return existing;

  const generated =
    window.crypto?.randomUUID?.() ?? `subject-${Date.now().toString(36)}`;
  window.localStorage.setItem(storageKey, generated);
  return generated;
}

export function TelemetryConsentPanel() {
  const [status, setStatus] = useState("pending");
  const [message, setMessage] = useState("");
  const [description, setDescription] = useState(
    "O aplicativo demorou para iniciar e quero enviar um relatório técnico.",
  );
  const [logs, setLogs] = useState(
    "startup=1840ms\napi=/api/v1/licenses/validate duration=230ms\nemail=usuario@exemplo.com",
  );

  const diagnosticPreview = useMemo(
    () => ({
      appId,
      logs: logs.split("\n").filter(Boolean),
      metadata: {
        collectedScope: "technical-only",
        fileContent: "Este campo será descartado pelo servidor.",
        operation: "startup",
      },
      previewAccepted: true,
      problemDescription: description,
      runtime: {
        appVersion: "1.0.0-preview",
        architecture: "x64",
        channel: "preview",
        locale: "pt-BR",
        osName: "Windows",
        osVersion: "11",
      },
    }),
    [description, logs],
  );

  async function updateConsent(
    nextStatus: "accepted" | "declined" | "revoked",
  ) {
    setMessage("Atualizando consentimento...");
    const response = await fetch("/api/v1/telemetry/consent", {
      body: JSON.stringify({
        appId,
        channel: "preview",
        consentVersion: "1.0.0",
        status: nextStatus,
        subjectId: getSubjectId(),
      }),
      headers: { "Content-Type": "application/json" },
      method: "POST",
    });

    setStatus(nextStatus);
    setMessage(
      response.ok
        ? "Preferência registrada com sucesso."
        : "Não foi possível registrar a preferência.",
    );
  }

  async function sendDiagnosticReport() {
    setMessage("Enviando relatório técnico sanitizado...");
    const response = await fetch("/api/v1/telemetry/reports", {
      body: JSON.stringify({
        ...diagnosticPreview,
        subjectId: getSubjectId(),
      }),
      headers: { "Content-Type": "application/json" },
      method: "POST",
    });

    setMessage(
      response.ok
        ? "Relatório recebido. Dados sensíveis foram removidos no servidor."
        : "O relatório não foi enviado. Verifique se o opt-in está aceito.",
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
      <Card className="p-6">
        <Heading as="h2" size="sm">
          Preferência de telemetria
        </Heading>
        <Paragraph className="mt-2">
          A telemetria da NEXACT é opcional. Você pode aceitar, recusar, alterar
          ou revogar sua escolha a qualquer momento.
        </Paragraph>

        <div className="mt-6 flex flex-wrap gap-3">
          <Button onClick={() => updateConsent("accepted")}>
            Aceitar telemetria
          </Button>
          <Button variant="outline" onClick={() => updateConsent("declined")}>
            Recusar
          </Button>
          <Button variant="ghost" onClick={() => updateConsent("revoked")}>
            Revogar
          </Button>
        </div>

        <div aria-live="polite" className="mt-4 text-sm text-content-secondary">
          Status atual: <span className="font-semibold">{status}</span>
          {message ? <span className="ml-2">· {message}</span> : null}
        </div>
      </Card>

      <Card className="p-6">
        <Heading as="h2" size="sm">
          O que pode ser coletado
        </Heading>
        <ul className="mt-4 grid gap-2 text-sm leading-6 text-content-secondary">
          <li>Versão do aplicativo, sistema operacional e arquitetura.</li>
          <li>Tempos de inicialização, operação e resposta de APIs.</li>
          <li>Erros, exceções, crashes e uso aproximado de memória/CPU.</li>
          <li>Nunca arquivos, desenhos, documentos ou conteúdo do usuário.</li>
        </ul>
      </Card>

      <Card className="p-6 lg:col-span-2">
        <Heading as="h2" size="sm">
          Relatório técnico manual
        </Heading>
        <Paragraph className="mt-2">
          O usuário sempre visualiza uma prévia antes do envio. O servidor ainda
          remove campos proibidos e dados sensíveis.
        </Paragraph>

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <label className="grid gap-2 text-sm font-semibold text-content-secondary">
            Descrição do problema
            <Textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </label>
          <label className="grid gap-2 text-sm font-semibold text-content-secondary">
            Logs técnicos para pré-visualização
            <Textarea
              value={logs}
              onChange={(event) => setLogs(event.target.value)}
            />
          </label>
        </div>

        <pre className="mt-6 overflow-auto rounded-2xl bg-slate-950 p-4 text-xs leading-6 text-slate-100">
          {JSON.stringify(diagnosticPreview, null, 2)}
        </pre>

        <Button className="mt-5" onClick={sendDiagnosticReport}>
          Enviar relatório técnico
        </Button>
      </Card>
    </div>
  );
}
