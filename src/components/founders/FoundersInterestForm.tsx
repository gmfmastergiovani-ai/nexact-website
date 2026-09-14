"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Textarea } from "@/components/ui/Textarea";

type SubmitState = "idle" | "submitting" | "success" | "error";

type FieldErrors = Partial<
  Record<"area" | "consent" | "email" | "message" | "name", string>
>;

type ApiError = {
  data?: {
    emailDelivery?: {
      sent: boolean;
    };
  };
  error?: {
    details?: {
      issues?: {
        fieldErrors?: Record<string, string[]>;
      };
    };
    message?: string;
  };
  ok?: boolean;
};

const consentText =
  "Entendo que este cadastro registra apenas meu interesse e não garante candidatura, admissão, vaga ou Founder Number.";

function getFieldErrors(payload: ApiError): FieldErrors {
  const fieldErrors = payload.error?.details?.issues?.fieldErrors;
  if (!fieldErrors) return {};

  return Object.fromEntries(
    Object.entries(fieldErrors).map(([field, messages]) => [
      field,
      messages[0],
    ]),
  ) as FieldErrors;
}

export function FoundersInterestForm() {
  const [state, setState] = useState<SubmitState>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("submitting");
    setErrors({});
    setMessage(null);

    const form = event.currentTarget;
    const formData = new FormData(form);

    const payload = {
      area: String(formData.get("area") ?? ""),
      consent: formData.get("consent") === "on",
      email: String(formData.get("email") ?? ""),
      message: String(formData.get("message") ?? ""),
      name: String(formData.get("name") ?? ""),
      website: String(formData.get("website") ?? ""),
    };

    try {
      window.dispatchEvent(
        new CustomEvent("nexact:analytics", {
          detail: { event: "founders_interest_cta_click" },
        }),
      );

      const response = await fetch("/api/v1/founders/interest", {
        body: JSON.stringify(payload),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });
      const data = (await response.json()) as ApiError;

      if (!response.ok || !data.ok) {
        setErrors(getFieldErrors(data));
        setMessage(
          data.error?.message ??
            "Não foi possível registrar seu interesse agora.",
        );
        setState("error");
        return;
      }

      window.dispatchEvent(
        new CustomEvent("nexact:analytics", {
          detail: { event: "founders_interest_submitted" },
        }),
      );

      setState("success");
      setMessage(
        data.data?.emailDelivery?.sent
          ? "Interesse registrado. Enviamos uma confirmação para seu e-mail. Isso não reserva uma posição no Founding 100. Avisaremos quando houver novidades sobre a abertura das candidaturas."
          : "Interesse registrado. Isso não reserva uma posição no Founding 100. Avisaremos quando houver novidades sobre a abertura das candidaturas.",
      );
      form.reset();
    } catch {
      setState("error");
      setMessage(
        "Não foi possível registrar seu interesse agora. Tente novamente em alguns instantes.",
      );
    }
  }

  return (
    <form
      aria-describedby="founders-interest-privacy"
      className="grid gap-5 text-left"
      noValidate
      onSubmit={handleSubmit}
    >
      <div className="hidden" aria-hidden="true">
        <Label htmlFor="founders-interest-website">
          Não preencher este campo
        </Label>
        <Input
          autoComplete="off"
          id="founders-interest-website"
          name="website"
          tabIndex={-1}
        />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="founders-interest-name" required>
          Nome
        </Label>
        <Input
          autoComplete="name"
          id="founders-interest-name"
          invalid={Boolean(errors.name)}
          name="name"
          placeholder="Seu nome"
          required
        />
        {errors.name ? (
          <p className="text-sm text-danger-700">{errors.name}</p>
        ) : null}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="founders-interest-email" required>
          E-mail
        </Label>
        <Input
          autoComplete="email"
          id="founders-interest-email"
          invalid={Boolean(errors.email)}
          name="email"
          placeholder="voce@empresa.com"
          required
          type="email"
        />
        {errors.email ? (
          <p className="text-sm text-danger-700">{errors.email}</p>
        ) : null}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="founders-interest-area" required>
          Área de atuação
        </Label>
        <Input
          autoComplete="organization-title"
          id="founders-interest-area"
          invalid={Boolean(errors.area)}
          name="area"
          placeholder="Ex.: engenharia, gestão, tecnologia, operações"
          required
        />
        {errors.area ? (
          <p className="text-sm text-danger-700">{errors.area}</p>
        ) : null}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="founders-interest-message">Mensagem opcional</Label>
        <Textarea
          id="founders-interest-message"
          invalid={Boolean(errors.message)}
          name="message"
          placeholder="Conte brevemente por que você quer acompanhar o Founding 100."
        />
        {errors.message ? (
          <p className="text-sm text-danger-700">{errors.message}</p>
        ) : null}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <label className="flex items-start gap-3 text-sm leading-6 text-content-secondary">
          <input
            className="mt-1 size-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            name="consent"
            required
            type="checkbox"
          />
          <span>{consentText}</span>
        </label>
        {errors.consent ? (
          <p className="mt-2 text-sm text-danger-700">{errors.consent}</p>
        ) : null}
      </div>

      <p
        className="text-xs leading-5 text-content-muted"
        id="founders-interest-privacy"
      >
        Usaremos seus dados somente para registrar interesse, comunicar
        novidades relacionadas ao NEXACT Founders e informar futura abertura de
        candidaturas. Para dúvidas: feedback@nexact.com.br.
      </p>

      <Button
        aria-busy={state === "submitting"}
        disabled={state === "submitting"}
        size="lg"
        type="submit"
      >
        {state === "submitting"
          ? "Registrando interesse..."
          : "Quero fazer parte do Founding 100"}
      </Button>

      {message ? (
        <div
          aria-live="polite"
          className={`rounded-2xl border p-4 text-sm leading-6 ${
            state === "success"
              ? "border-success-200 text-success-900 bg-success-50"
              : "border-danger-200 text-danger-900 bg-danger-50"
          }`}
          role={state === "success" ? "status" : "alert"}
        >
          {message}
        </div>
      ) : null}
    </form>
  );
}
