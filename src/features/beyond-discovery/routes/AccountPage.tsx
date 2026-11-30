import { cookies } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { accountService, ACCOUNT_COOKIE } from "../account/context.server";
import { AccountForm } from "../account/AccountForm";
import { bdHref } from "../deployment";
import { getExpedition } from "../registry";
export const metadata = {
  title: "Minha conta",
  referrer: "no-referrer" as const,
};
export default async function AccountPage({
  params,
  searchParams,
}: {
  params: Promise<{ view?: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const { view } = await params,
    { token } = await searchParams;
  const titles: Record<string, string> = {
    register: "Criar conta Beyond Discovery",
    login: "Entrar na conta",
    forgot: "Recuperar acesso",
    resend: "Confirmar seu e-mail",
    verify: "Confirmar seu e-mail",
    reset: "Redefinir sua senha",
    password: "Alterar senha",
    activate: "Ativar uma expedição",
  };
  if (view && !titles[view]) notFound();
  let account: null | Awaited<
      ReturnType<ReturnType<typeof accountService>["library"]>
    > = null,
    unavailable = false;
  try {
    account = await accountService().library(
      (await cookies()).get(ACCOUNT_COOKIE)?.value || "",
    );
  } catch {
    unavailable = true;
  }
  return (
    <div className="bd-page bd-account-page">
      <Link className="bd-breadcrumb" href={bdHref("archive")}>
        ← Expedition Archive
      </Link>
      <p className="bd-eyebrow">Beyond Discovery Account</p>
      <h1>{view ? titles[view] : "Minhas expedições"}</h1>
      {unavailable && (
        <p role="status">
          Não foi possível acessar sua conta agora. Tente novamente em alguns
          minutos.
        </p>
      )}
      {view ? (
        <>
          {["activate", "password"].includes(view) && !account ? (
            <Link className="bd-button" href={bdHref("account", "login")}>
              Entrar para continuar
            </Link>
          ) : view === "activate" && !account?.verified ? (
            <>
              <p>Confirme seu e-mail antes de ativar sua primeira expedição.</p>
              <Link href={bdHref("account", "resend")}>
                Reenviar confirmação
              </Link>
            </>
          ) : (
            <AccountForm
              kind={view}
              token={
                typeof token === "string" && /^[a-f0-9]{64}$/.test(token)
                  ? token
                  : undefined
              }
            />
          )}
          <Link href={bdHref("account")}>Voltar à minha conta</Link>
        </>
      ) : !account ? (
        <>
          <p>
            Suas licenças e seu progresso acompanham sua conta Beyond Discovery.
          </p>
          <div className="bd-account-links">
            <Link className="bd-button" href={bdHref("account", "login")}>
              Entrar
            </Link>
            <Link href={bdHref("account", "register")}>Criar conta</Link>
          </div>
        </>
      ) : (
        <>
          <p>{account.email}</p>
          {!account.verified && (
            <p>
              Confirme seu e-mail para ativar uma expedição.{" "}
              <Link href={bdHref("account", "resend")}>
                Reenviar confirmação
              </Link>
            </p>
          )}
          <div className="bd-account-links">
            <Link className="bd-button" href={bdHref("account", "activate")}>
              Ativar uma expedição
            </Link>
            <Link href={bdHref("account", "password")}>Alterar senha</Link>
          </div>
          {account.licenses.length === 0 ? (
            <p>
              Nenhuma expedição ativada nesta conta. Seu código está no material
              físico.
            </p>
          ) : (
            <ul className="bd-license-list">
              {account.licenses.map((l) => {
                const e = getExpedition(l.expeditionId);
                return (
                  <li key={l.id}>
                    <p className="bd-eyebrow">
                      {l.expeditionId} ·{" "}
                      {l.status === "ACTIVE" ? "ATIVA" : "REVOGADA"}
                    </p>
                    <h2>{e?.title ?? l.expeditionId}</h2>
                    <p>
                      Ativada em{" "}
                      {l.grantedAt.toLocaleDateString("pt-BR", {
                        timeZone: "UTC",
                      })}
                    </p>
                    {l.status === "ACTIVE" && e && (
                      <>
                        <Link
                          className="bd-button"
                          href={bdHref("archive", l.expeditionId.toLowerCase())}
                        >
                          Abrir expedição
                        </Link>
                        <details>
                          <summary>Já investigou neste navegador?</summary>
                          <p>
                            Associe os registros válidos deste navegador antes
                            de iniciar uma nova investigação na conta.
                            Investigações existentes não serão mescladas.
                          </p>
                          <AccountForm
                            kind="claim"
                            expedition={l.expeditionId}
                          />
                        </details>
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          <p className="bd-account-note">
            A licença da sua unidade física não expira automaticamente. O acesso
            permanece enquanto o serviço e o arquivo correspondente forem
            mantidos pela Beyond Discovery.
          </p>
          <AccountForm kind="logout" />
        </>
      )}
    </div>
  );
}
