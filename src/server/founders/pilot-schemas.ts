import { z } from "zod";

const PILOT_BATCH_01 = "PILOT_BATCH_01";

export const foundersPilotInterestStatusSchema = z.enum([
  "INTERESTED",
  "CONTACTED",
  "INVITED_TO_PILOT",
  "CONVERTED_TO_APPLICATION",
  "ARCHIVED",
]);

export const foundersPilotInviteSchema = z.object({
  batch: z.string().trim().min(3).max(80).default(PILOT_BATCH_01),
  operationalNote: z.string().trim().max(1000).optional().default(""),
});

export const foundersPilotConvertSchema = z.object({
  batch: z.string().trim().min(3).max(80).default(PILOT_BATCH_01),
  eligibilityChecklistVersion: z
    .string()
    .trim()
    .min(3)
    .max(120)
    .default("NF-ELIGIBILITY-CHECKLIST-v1"),
  operationalNote: z.string().trim().max(1000).optional().default(""),
});

export const foundersPilotArchiveSchema = z.object({
  operationalNote: z.string().trim().max(1000).optional().default(""),
});

export type FoundersPilotArchiveInput = z.infer<
  typeof foundersPilotArchiveSchema
>;
export type FoundersPilotConvertInput = z.infer<
  typeof foundersPilotConvertSchema
>;
export type FoundersPilotInterestStatus = z.infer<
  typeof foundersPilotInterestStatusSchema
>;
export type FoundersPilotInviteInput = z.infer<
  typeof foundersPilotInviteSchema
>;
