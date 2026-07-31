import type { NextRequest } from "next/server";

import { isDatabaseConfigured } from "@/server/database/prisma";
import { licenseActionSchema, licensingService } from "@/server/licensing";
import {
  nexactIdResponse,
  parseNexactIdBody,
  requireNexactIdUser,
  runNexactIdAction,
} from "@/server/nexact-id/route-handlers";
import { serviceError } from "@/server/services/service-result";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: NextRequest, context: RouteContext) {
  if (!isDatabaseConfigured()) {
    return nexactIdResponse(
      serviceError(
        "INTERNAL_ERROR",
        "DATABASE_URL não configurado para atualização real de licenças.",
      ),
    );
  }

  const user = await requireNexactIdUser(request);
  if (!user.ok) return nexactIdResponse(user);

  const parsed = await parseNexactIdBody(request, licenseActionSchema);
  if (!parsed.ok) return nexactIdResponse(parsed);

  const action =
    (new URL(request.url).searchParams.get("action") as
      | "downgrade"
      | "reactivate"
      | "renew"
      | "revoke"
      | "suspend"
      | "upgrade"
      | null) ?? "renew";

  if (
    ![
      "downgrade",
      "reactivate",
      "renew",
      "revoke",
      "suspend",
      "upgrade",
    ].includes(action)
  ) {
    return nexactIdResponse(
      serviceError("VALIDATION_ERROR", "Ação de licença inválida."),
    );
  }

  const { id } = await context.params;
  return nexactIdResponse(
    await runNexactIdAction(() =>
      licensingService.transition(id, action, user.data, parsed.data),
    ),
  );
}
