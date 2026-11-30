"use server";
import { observeResult } from "./playtest/context.server";
import { licensedContext } from "./account/context.server";
import { bdCookieOptions, bdSessionCookieName } from "./cookie-policy";
import { cookies } from "next/headers";
import { randomBytes } from "node:crypto";
import { getExpedition } from "./registry";
import {
  ProgressAuthority,
  configuredSecret,
  localRuntime,
  type Audit,
} from "./authority.server";
import { DurableProgressAuthority } from "./durable-authority.server";
import { PersistentProgressRepository } from "./persistent-repository.server";
import { ProgressRepositoryError } from "./persistent-port";
import { progressDatabase } from "./database.server";
import { correct, hint } from "./answer-policy.server";
import type { AuthorityResult, Mutation } from "./authority-model";
const unavailable: AuthorityResult = {
  status: "unavailable",
  message:
    "Não foi possível validar agora. Sua resposta foi mantida nesta tela; tente novamente quando a conexão voltar.",
};
const audit: Audit = (event, fields) =>
  console.info(JSON.stringify({ scope: "bd-progress", event, ...fields }));
async function context(expeditionId: string) {
  if (typeof expeditionId !== "string" || expeditionId.length > 80)
    throw new Error("Invalid expedition");
  const e = getExpedition(expeditionId);
  if (!e) throw new Error("Invalid expedition");
  const identity = await licensedContext(e.id);
  const mode = process.env.BD_PROGRESS_REPOSITORY ?? "postgres";
  let authority: ProgressAuthority | DurableProgressAuthority;
  if (
    mode === "single-process-memory" &&
    process.env.NODE_ENV !== "production"
  ) {
    const runtime = localRuntime();
    authority = new ProgressAuthority(
      runtime.repo,
      configuredSecret(process.env, runtime.secret),
      { correct, hint },
      Date.now,
      audit,
    );
  } else {
    if (mode !== "postgres")
      throw new ProgressRepositoryError("repository_unavailable");
    const secret = configuredSecret(process.env);
    authority = new DurableProgressAuthority(
      new PersistentProgressRepository(
        progressDatabase(),
        Date.now,
        identity.accountId && identity.sessionToken
          ? {
              accountId: identity.accountId,
              sessionToken: identity.sessionToken,
            }
          : undefined,
      ),
      secret,
      { correct, hint },
      Date.now,
      audit,
    );
  }
  const jar = await cookies(),
    name = bdSessionCookieName(e.id);
  let token = jar.get(name)?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token))
    token = randomBytes(32).toString("hex");
  // Sliding expiry matches the durable session's inactivity window.
  jar.set(name, token, bdCookieOptions());
  return {
    e,
    key: identity.accountId
      ? e.id + ":account:" + identity.accountId
      : e.id + ":" + token,
    authority,
  };
}
async function failure(
  error: unknown,
  expeditionId: string,
): Promise<AuthorityResult> {
  const code =
    error instanceof ProgressRepositoryError
      ? error.code
      : "configuration_unavailable";
  console.warn(JSON.stringify({ scope: "bd-progress", event: code }));
  if (
    code === "session_expired" &&
    typeof expeditionId === "string" &&
    getExpedition(expeditionId)
  ) {
    (await cookies()).set(bdSessionCookieName(expeditionId), "", {
      ...bdCookieOptions(),
      maxAge: 0,
    });
    return {
      status: "unavailable",
      message:
        "Esta sessão expirou por inatividade. Atualize a página para iniciar uma nova investigação.",
    };
  }
  return unavailable;
}
export async function recoverProgress(
  expeditionId: string,
  cache: string | null = null,
): Promise<AuthorityResult> {
  try {
    if (cache !== null && (typeof cache !== "string" || cache.length > 150000))
      cache = "invalid-cache";
    const { e, key, authority } = await context(expeditionId);
    return await authority.recover(key, e, cache ?? undefined);
  } catch (error) {
    return failure(error, expeditionId);
  }
}
export async function mutateProgress(
  expeditionId: string,
  input: Mutation,
): Promise<AuthorityResult> {
  try {
    if (!input || JSON.stringify(input).length > 3000)
      return { status: "invalid", message: "Registro inválido." };
    const { e, key, authority } = await context(expeditionId);
    const result = await authority.execute(key, e, input);
    await observeResult(e, input, result);
    return result;
  } catch (error) {
    return failure(error, expeditionId);
  }
}
