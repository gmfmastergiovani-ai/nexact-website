"use client";

import Link from "next/link";
import { useActionState } from "react";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";

import { registerNexactId, type RegistrationState } from "./actions";

const initialRegistrationState: RegistrationState = { status: "idle" };

type FieldProps = {
  autoComplete: string;
  errors?: string[];
  id: string;
  label: string;
  maxLength?: number;
  minLength?: number;
  name: string;
  placeholder: string;
  type?: "email" | "password" | "text";
};

function RegistrationField({
  autoComplete,
  errors,
  id,
  label,
  maxLength,
  minLength,
  name,
  placeholder,
  type = "text",
}: FieldProps) {
  const errorId = `${id}-error`;

  return (
    <div className="space-y-2">
      <Label htmlFor={id} required>
        {label}
      </Label>
      <Input
        aria-describedby={errors?.length ? errorId : undefined}
        autoComplete={autoComplete}
        id={id}
        invalid={Boolean(errors?.length)}
        maxLength={maxLength}
        minLength={minLength}
        name={name}
        placeholder={placeholder}
        required
        type={type}
      />
      {errors?.length ? (
        <p className="text-sm text-danger-700" id={errorId}>
          {errors[0]}
        </p>
      ) : null}
    </div>
  );
}

export function CadastroForm() {
  const [state, formAction, pending] = useActionState(
    registerNexactId,
    initialRegistrationState,
  );

  if (state.status === "success") {
    return (
      <div aria-live="polite" className="space-y-6 text-center">
        <span
          aria-hidden="true"
          className="mx-auto flex size-14 items-center justify-center rounded-full bg-success-100 text-2xl font-bold text-success-700"
        >
          ✓
        </span>
        <div className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-content-primary">
            Conta criada
          </h2>
          <p className="text-content-secondary">{state.message}</p>
          <p className="text-sm text-content-muted">
            {state.verificationEmailSent
              ? "Enviamos uma mensagem para confirmar o seu e-mail."
              : "O cadastro foi concluído. A confirmação por e-mail não está habilitada neste ambiente."}
          </p>
        </div>
        <Link
          className="inline-flex min-h-11 items-center justify-center rounded-md border border-brand-600 bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
          href="/"
        >
          Voltar ao início
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <RegistrationField
        autoComplete="name"
        errors={state.fieldErrors?.fullName}
        id="fullName"
        label="Nome completo"
        maxLength={120}
        minLength={2}
        name="fullName"
        placeholder="Como devemos chamar você?"
      />

      <RegistrationField
        autoComplete="organization"
        errors={state.fieldErrors?.companyName}
        id="companyName"
        label="Empresa ou organização"
        maxLength={140}
        minLength={2}
        name="companyName"
        placeholder="Nome da sua organização"
      />

      <RegistrationField
        autoComplete="email"
        errors={state.fieldErrors?.email}
        id="email"
        label="E-mail"
        name="email"
        placeholder="voce@empresa.com.br"
        type="email"
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <RegistrationField
          autoComplete="new-password"
          errors={state.fieldErrors?.password}
          id="password"
          label="Senha"
          maxLength={128}
          minLength={8}
          name="password"
          placeholder="Crie uma senha"
          type="password"
        />
        <RegistrationField
          autoComplete="new-password"
          errors={state.fieldErrors?.passwordConfirmation}
          id="passwordConfirmation"
          label="Confirmar senha"
          maxLength={128}
          minLength={8}
          name="passwordConfirmation"
          placeholder="Repita a senha"
          type="password"
        />
      </div>

      <p className="text-xs leading-relaxed text-content-muted">
        Use ao menos 8 caracteres, incluindo letras maiúsculas, minúsculas e
        números.
      </p>

      {state.status === "error" ? (
        <div
          aria-live="polite"
          className="rounded-md border border-danger-100 bg-danger-50 px-4 py-3 text-sm text-danger-700"
          role="alert"
        >
          {state.message}
        </div>
      ) : null}

      <Button className="w-full" disabled={pending} size="lg" type="submit">
        {pending ? "Criando conta…" : "Criar NEXACT ID"}
      </Button>

      <p className="text-center text-xs leading-relaxed text-content-muted">
        Ao continuar, você concorda com os nossos{" "}
        <Link
          className="font-semibold text-brand-700 hover:underline"
          href="/termos"
        >
          Termos de Uso
        </Link>{" "}
        e com a{" "}
        <Link
          className="font-semibold text-brand-700 hover:underline"
          href="/privacidade"
        >
          Política de Privacidade
        </Link>
        .
      </p>
    </form>
  );
}
