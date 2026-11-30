"use server";
import { cookies, headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { accountService, ACCOUNT_COOKIE } from "./context.server";
import { bdCookieOptions, bdSessionCookieName } from "../cookie-policy";
import { bdHref } from "../deployment";
import { getExpedition } from "../registry";
export type AccountResult = {
  ok: boolean;
  message: string;
  destination?: string;
};
export async function accountAction(
  kind: string,
  form: FormData,
): Promise<AccountResult> {
  try {
    const h = await headers(),
      origin = h.get("origin");
    if (!origin || new URL(origin).host !== h.get("host"))
      throw Error("origin");
    const service = accountService(),
      jar = await cookies(),
      token = jar.get(ACCOUNT_COOKIE)?.value || "";
    const email = form.get("email"),
      password = form.get("password");
    let message = "Operação concluída.",
      destination: string | undefined;
    switch (kind) {
      case "register":
        if (password !== form.get("confirm"))
          return { ok: false, message: "As senhas precisam ser iguais." };
        await service.register(email, password);
        message =
          "Se o cadastro puder ser concluído, enviaremos instruções para confirmar seu e-mail.";
        break;
      case "login": {
        const next = await service.login(email, password, token);
        jar.set(ACCOUNT_COOKIE, next, bdCookieOptions());
        destination = bdHref("account");
        message = "Você entrou na sua conta Beyond Discovery.";
        break;
      }
      case "logout":
        await service.logout(token);
        jar.set(ACCOUNT_COOKIE, "", { ...bdCookieOptions(), maxAge: 0 });
        destination = bdHref("account", "login");
        break;
      case "forgot":
      case "resend":
        await service.requestEmail(
          email,
          kind === "forgot" ? "reset" : "verify",
        );
        message =
          "Se houver uma conta associada a este e-mail, enviaremos as instruções.";
        break;
      case "verify":
        await service.consumeEmailToken(form.get("token"), "verify");
        message = "E-mail confirmado. Entre para ativar sua expedição.";
        destination = bdHref("account", "login");
        break;
      case "reset":
      case "password":
        if (password !== form.get("confirm"))
          return { ok: false, message: "As senhas precisam ser iguais." };
        if (kind === "reset")
          await service.consumeEmailToken(form.get("token"), "reset", password);
        else await service.changePassword(token, form.get("current"), password);
        jar.set(ACCOUNT_COOKIE, "", { ...bdCookieOptions(), maxAge: 0 });
        message =
          "Senha atualizada. Entre novamente. Suas licenças e seu progresso foram preservados.";
        destination = bdHref("account", "login");
        break;
      case "activate":
        message =
          (await service.redeem(token, form.get("code"))) === "already"
            ? "Esta expedição já está disponível nesta conta."
            : "Expedição ativada. Sua licença está vinculada à conta.";
        destination = bdHref("account");
        break;
      case "claim": {
        const id = form.get("expedition");
        if (typeof id !== "string" || !getExpedition(id))
          throw Error("invalid");
        const e = getExpedition(id)!;
        const result = await service.claim(
          token,
          e.id,
          jar.get(bdSessionCookieName(e.id))?.value || "",
        );
        message =
          result === "conflict"
            ? "Esta conta já tem progresso nesta expedição. Os registros deste navegador foram preservados, sem mesclar as investigações."
            : "Progresso associado à conta. Os recibos originais foram preservados.";
        break;
      }
      default:
        throw Error("invalid");
    }
    revalidatePath(bdHref("account"));
    return { ok: true, message, destination };
  } catch {
    return {
      ok: false,
      message: ["register", "forgot", "resend"].includes(kind)
        ? "Se houver uma conta associada a este e-mail, enviaremos as instruções."
        : "Não foi possível concluir. Confira os dados, confirme seu e-mail quando necessário e tente novamente em alguns minutos.",
    };
  }
}
