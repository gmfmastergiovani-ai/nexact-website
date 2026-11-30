import type { Progress } from "./progress";
export type ProgressEvent =
  | { type: "CHECKPOINT_ACCEPTED"; id: string; answerPolicyVersion: number }
  | { type: "MILESTONE_CONFIRMED"; id: string }
  | { type: "HINT_REVEALED"; id: string; level: number }
  | { type: "EXPEDITION_RESET" }
  | { type: "EXPEDITION_COMPLETED" };
export type ProgressReceipt = {
  receiptId: string;
  sessionId: string;
  expeditionId: string;
  epoch: string;
  progressVersion: 1;
  sequence: number;
  issuedAt: number;
  previousReceiptHash: string;
  payloadDigest: string;
  event: ProgressEvent;
  signatureVersion: 1;
  signature: string;
};
export type AuthoritativeSnapshot = {
  sessionId: string;
  epoch: string;
  revision: number;
  progress: Progress;
  receipts: ProgressReceipt[];
  completed: boolean;
};
export type Command =
  | { type: "checkpoint"; id: string; answer: string }
  | { type: "milestone"; id: string }
  | { type: "hint"; id: string; level: number; confirmed: boolean }
  | { type: "reset"; confirmed: boolean };
export type Mutation = {
  epoch: string;
  revision: number;
  key: string;
  command: Command;
};
export type AuthorityResult = {
  status:
    | "ok"
    | "incorrect"
    | "locked"
    | "invalid"
    | "stale"
    | "rate_limited"
    | "unavailable";
  snapshot?: AuthoritativeSnapshot;
  message: string;
};
