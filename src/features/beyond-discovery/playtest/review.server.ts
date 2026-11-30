import "server-only";
import type { PrismaClient, Prisma } from "@prisma/client";
import { gateStates } from "./model";
export const checklistKeys = [
  "D22_PRINTED_100_PERCENT",
  "D26_TRANSPARENCY",
  "FIT_TO_PAGE_DISABLED",
  "MAP_FRAME_ALIGNED",
  "R4_ALIGNED",
  "P12_ALIGNED",
  "TRANSFER_LINE_UNAMBIGUOUS",
  "H3_INTERCEPTED",
  "DISTANCE_APPROX_125M",
  "PRINTER_RECORDED",
  "MECHANICAL_DIFFICULTY",
] as const;
export async function humanReview(
  db: PrismaClient,
  id: string,
  input: Record<string, unknown>,
  acknowledged: boolean,
) {
  if (!acknowledged) throw Error("Explicit human decision required");
  const keys = [
    "cp01PlayerBlind",
    "cp02PhysicalOverlay",
    "cp03PlayerBlind",
    "overallDecision",
  ] as const;
  const data: Record<string, unknown> = { reviewedAt: new Date() };
  for (const key of keys)
    if (input[key] !== undefined) {
      if (!gateStates.includes(input[key] as (typeof gateStates)[number]))
        throw Error("Invalid human gate");
      data[key] = input[key];
    }
  if (input.checklist !== undefined) {
    if (
      !input.checklist ||
      typeof input.checklist !== "object" ||
      Array.isArray(input.checklist)
    )
      throw Error("Invalid checklist");
    const checklist: Record<string, string> = {};
    for (const key of checklistKeys) {
      const v =
        (input.checklist as Record<string, unknown>)[key] ?? "NOT_CHECKED";
      if (!["YES", "NO", "NOT_CHECKED"].includes(v as string))
        throw Error("Invalid checklist item");
      checklist[key] = v as string;
    }
    data.checklist = checklist;
  }
  for (const key of ["printer", "notes"])
    if (input[key] !== undefined) {
      if (
        typeof input[key] !== "string" ||
        input[key].length > (key === "printer" ? 200 : 2000)
      )
        throw Error("Invalid private note");
      data[key] = input[key];
    }
  await db.bdPlaytestReview.upsert({
    where: { sessionId: id },
    create: { sessionId: id, ...data },
    update: data as Prisma.BdPlaytestReviewUpdateInput,
  });
}
