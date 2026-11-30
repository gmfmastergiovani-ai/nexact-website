import "server-only";
import { cookies } from "next/headers";
import { progressDatabase } from "../database.server";
import { AccountService } from "./service.server";
import { emailProvider } from "./email.server";
import { legacyTestEntitlement } from "./runtime.server";
export const ACCOUNT_COOKIE = "bd-account-session";
export const accountService = () =>
  new AccountService(progressDatabase(), emailProvider());
export async function licensedContext(expeditionId: string) {
  if (legacyTestEntitlement())
    return { accountId: undefined, sessionToken: undefined };
  const token = (await cookies()).get(ACCOUNT_COOKIE)?.value;
  const accountId = await accountService().licensed(token, expeditionId);
  if (!accountId || !token) throw Error("license required");
  return { accountId, sessionToken: token };
}
export async function canAccessExpedition(expeditionId: string) {
  try {
    await licensedContext(expeditionId);
    return true;
  } catch {
    return false;
  }
}
