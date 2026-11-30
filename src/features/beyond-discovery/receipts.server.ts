import "server-only";
import {
  createHmac,
  createHash,
  timingSafeEqual,
  randomUUID,
} from "node:crypto";
import type { ProgressReceipt, ProgressEvent } from "./authority-model";
export const digest = (s: string) =>
  createHash("sha256").update(s).digest("hex");
function body(r: Omit<ProgressReceipt, "signature">) {
  return JSON.stringify([
    r.receiptId,
    r.sessionId,
    r.expeditionId,
    r.epoch,
    r.progressVersion,
    r.sequence,
    r.issuedAt,
    r.previousReceiptHash,
    r.payloadDigest,
    r.event,
    r.signatureVersion,
  ]);
}
export function issueReceipt(
  secret: string,
  sessionId: string,
  expeditionId: string,
  epoch: string,
  event: ProgressEvent,
  previous: ProgressReceipt | undefined,
  now: number,
): ProgressReceipt {
  if (secret.length < 32) throw new Error("Signing unavailable");
  const unsigned = {
    receiptId: randomUUID(),
    sessionId,
    expeditionId,
    epoch,
    progressVersion: 1 as const,
    sequence: (previous?.sequence ?? -1) + 1,
    issuedAt: now,
    previousReceiptHash: previous ? digest(JSON.stringify(previous)) : "",
    payloadDigest: digest(JSON.stringify(event)),
    event,
    signatureVersion: 1 as const,
  };
  return {
    ...unsigned,
    signature: createHmac("sha256", secret)
      .update(body(unsigned))
      .digest("hex"),
  };
}
export function verifyChain(
  secret: string,
  receipts: ProgressReceipt[],
  sessionId: string,
  expeditionId: string,
  epoch: string,
) {
  if (secret.length < 32 || !Array.isArray(receipts) || receipts.length > 256)
    return false;
  try {
    return receipts.every((r, i) => {
      if (
        r.sessionId !== sessionId ||
        r.expeditionId !== expeditionId ||
        r.epoch !== epoch ||
        r.sequence !== i ||
        r.progressVersion !== 1 ||
        r.signatureVersion !== 1 ||
        r.previousReceiptHash !==
          (i ? digest(JSON.stringify(receipts[i - 1])) : "") ||
        r.payloadDigest !== digest(JSON.stringify(r.event)) ||
        !/^[a-f0-9]{64}$/.test(r.signature) ||
        !Number.isFinite(r.issuedAt)
      )
        return false;
      const actual = Buffer.from(r.signature, "hex"),
        expected = createHmac("sha256", secret).update(body(r)).digest();
      return timingSafeEqual(actual, expected);
    });
  } catch {
    return false;
  }
}
