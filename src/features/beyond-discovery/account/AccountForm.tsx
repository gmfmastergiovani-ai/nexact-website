"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { accountAction, type AccountResult } from "./actions";
import { bdHref } from "../deployment";
export function AccountForm({
  kind,
  token,
  expedition,
}: {
  kind: string;
  token?: string;
  expedition?: string;
}) {
  const [result, setResult] = useState<AccountResult | null>(null),
    [pending, start] = useTransition(),
    router = useRouter();
  const labels: Record<string, string> = {
    register: "Criar conta",
    login: "Entrar",
    forgot: "Enviar instruções",
    resend: "Reenviar confirmação",
    verify: "Confirmar meu e-mail",
    reset: "Redefinir senha",
    password: "Alterar senha",
    activate: "Ativar expedição",
    logout: "Sair da conta",
    claim: "Associar progresso deste navegador",
  };
  const email = ["register", "login", "forgot", "resend"].includes(kind),
    password = ["register", "login", "reset", "password"].includes(kind);
  return (
    <form
      className="bd-account-form"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        start(async () => {
          const response = await accountAction(kind, form);
          setResult(response);
          if (response.ok && response.destination) {
            router.push(response.destination);
            router.refresh();
          }
        });
      }}
    >
      {email && (
        <label>
          E-mail
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
          />
        </label>
      )}
      {kind === "password" && (
        <label>
          Senha atual
          <input
            name="current"
            type="password"
            autoComplete="current-password"
            required
          />
        </label>
      )}
      {password && (
        <label>
          {kind === "login" ? "Senha" : "Sua nova senha pessoal"}
          <input
            name="password"
            type="password"
            autoComplete={
              kind === "login" ? "current-password" : "new-password"
            }
            required
            minLength={kind === "login" ? undefined : 10}
          />
        </label>
      )}
      {password && kind !== "login" && (
        <>
          <p className="bd-account-note">
            Use de 10 a 256 caracteres. Espaços, frases e gerenciadores de senha
            são bem-vindos.
          </p>
          <label>
            Confirmar senha
            <input
              name="confirm"
              type="password"
              autoComplete="new-password"
              required
            />
          </label>
        </>
      )}
      {kind === "activate" && (
        <>
          <label>
            Código de ativação
            <input
              name="code"
              type="text"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              required
              maxLength={120}
            />
          </label>
          <p>
            O código dentro da sua unidade física é usado uma única vez. Depois,
            acesse com seu e-mail e senha pessoal.
          </p>
        </>
      )}
      {token && <input type="hidden" name="token" value={token} />}
      {expedition && (
        <input type="hidden" name="expedition" value={expedition} />
      )}
      <button className="bd-button" type="submit" disabled={pending}>
        {pending ? "Aguarde…" : labels[kind]}
      </button>
      {result && (
        <p role="status" className="bd-account-result" data-ok={result.ok}>
          {result.message}
        </p>
      )}
      {kind === "login" && (
        <div className="bd-account-links">
          <Link href={bdHref("account", "register")}>
            Criar conta Beyond Discovery
          </Link>
          <Link href={bdHref("account", "forgot")}>Esqueci minha senha</Link>
          <Link href={bdHref("account", "resend")}>
            Reenviar confirmação de e-mail
          </Link>
        </div>
      )}
    </form>
  );
}
