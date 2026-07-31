import type { NextRequest } from "next/server";

import { apiFromServiceResult, apiOk } from "@/server/api/http";
import { parseJsonBody } from "@/server/api/request";
import {
  authProviders,
  rbacMatrix,
  tokenArchitecture,
} from "@/server/auth/auth-architecture";
import {
  nexactIdContext,
  nexactIdResponse,
  runNexactIdAction,
} from "@/server/nexact-id/route-handlers";
import {
  nexactIdForgotPasswordSchema,
  nexactIdLoginSchema,
  nexactIdRegisterSchema,
} from "@/server/nexact-id/schemas";
import { nexactIdService } from "@/server/nexact-id/service";
import { services } from "@/server/services/platform-services";
import { serviceError } from "@/server/services/service-result";

export function GET() {
  return apiOk({
    architecture: services.auth.describe(),
    nexactId: {
      canonicalBasePath: "/api/v1/nexact-id",
      status: "operational",
    },
    providers: authProviders,
    rbacMatrix,
    tokenArchitecture,
  });
}

export async function POST(request: NextRequest) {
  const body = await parseJsonBody<unknown>(request);
  if (!body.ok) return apiFromServiceResult(body);

  const action = new URL(request.url).searchParams.get("action") ?? "login";
  const context = nexactIdContext(request);

  if (action === "register") {
    const parsed = nexactIdRegisterSchema.safeParse(body.data);
    if (!parsed.success) {
      return nexactIdResponse(
        serviceError("VALIDATION_ERROR", "Cadastro inválido."),
      );
    }

    return apiFromServiceResult(
      await runNexactIdAction(() =>
        nexactIdService.register(parsed.data, context),
      ),
    );
  }

  if (action === "reset-password") {
    const parsed = nexactIdForgotPasswordSchema.safeParse(body.data);
    if (!parsed.success) {
      return nexactIdResponse(
        serviceError("VALIDATION_ERROR", "E-mail inválido."),
      );
    }

    return apiFromServiceResult(
      await runNexactIdAction(() =>
        nexactIdService.requestPasswordReset(parsed.data.email),
      ),
    );
  }

  const parsed = nexactIdLoginSchema.safeParse(body.data);
  if (!parsed.success) {
    return nexactIdResponse(
      serviceError("VALIDATION_ERROR", "Login inválido."),
    );
  }

  return apiFromServiceResult(
    await runNexactIdAction(() => nexactIdService.login(parsed.data, context)),
  );
}
