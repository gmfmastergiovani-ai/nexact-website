import type { NextRequest } from "next/server";
import { z } from "zod";

import { platformApiFromServiceResult } from "@/server/api/platform-api";
import { parseJsonBody } from "@/server/api/request";
import { distributionService } from "@/server/distribution";
import { serviceError } from "@/server/services/service-result";

const updateCheckSchema = z.object({
  channel: z
    .enum(["stable", "beta", "preview", "development"])
    .optional()
    .default("stable"),
  currentVersion: z.string().min(1).optional(),
  platform: z
    .enum(["android", "ios", "linux", "macos", "web", "windows"])
    .optional(),
  product: z.string().min(1),
});

export async function POST(request: NextRequest) {
  const body = await parseJsonBody<unknown>(request);
  if (!body.ok) return platformApiFromServiceResult(body, { request });

  const parsed = updateCheckSchema.safeParse(body.data);
  if (!parsed.success) {
    return platformApiFromServiceResult(
      serviceError("VALIDATION_ERROR", "Consulta de atualização inválida.", {
        issues: parsed.error.issues,
      }),
      { request },
    );
  }

  return platformApiFromServiceResult(
    await distributionService.checkForUpdate(parsed.data),
    {
      meta: {
        module: "updates",
        signed: true,
      },
      request,
    },
  );
}
