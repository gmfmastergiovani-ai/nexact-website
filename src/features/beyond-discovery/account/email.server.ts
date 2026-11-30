import "server-only";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve, relative, isAbsolute } from "node:path";
import { tmpdir } from "node:os";
import { randomUUID } from "node:crypto";
import { isolatedAccountRuntime } from "./runtime.server";
import { bdDeployment, bdAbsoluteUrl } from "../deployment";
export type AccountMail = {
  to: string;
  purpose: "verify" | "reset" | "security";
  url?: string;
  from?: string;
  replyTo?: string;
  supportEmail?: string;
};
export interface EmailProvider {
  send(message: AccountMail): Promise<void>;
}
export function emailProvider(): EmailProvider {
  return {
    async send(message) {
      if (
        process.env.BD_EMAIL_PROVIDER !== "development-file" ||
        !isolatedAccountRuntime()
      )
        throw Error("email unavailable");
      const folder = process.env.BD_EMAIL_OUTBOX_DIR;
      if (!folder || !isAbsolute(folder)) throw Error("email unavailable");
      const tempRelative = relative(tmpdir(), resolve(folder));
      if (
        !tempRelative ||
        tempRelative.startsWith("..") ||
        isAbsolute(tempRelative)
      )
        throw Error("outbox must be isolated in TEMP");
      const rel = relative(process.cwd(), resolve(folder));
      if (!rel.startsWith("..") && !isAbsolute(rel))
        throw Error("unsafe outbox");
      await mkdir(folder, { recursive: true, mode: 0o700 });
      await writeFile(
        resolve(folder, randomUUID() + ".json"),
        JSON.stringify(message),
        { flag: "wx", mode: 0o600 },
      );
    },
  };
}
export function accountMail(
  to: string,
  purpose: AccountMail["purpose"],
  token?: string,
): AccountMail {
  return {
    to,
    purpose,
    ...(token
      ? {
          url:
            bdAbsoluteUrl("account", purpose) +
            "?token=" +
            encodeURIComponent(token),
        }
      : {}),
    from: bdDeployment.transactionalFrom,
    replyTo: bdDeployment.replyTo,
    supportEmail: bdDeployment.supportEmail,
  };
}
