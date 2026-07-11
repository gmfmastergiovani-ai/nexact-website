import type { NextRequest } from "next/server";

import { apiFromServiceResult, apiOk } from "@/server/api/http";
import { parseJsonBody } from "@/server/api/request";
import {
  authProviders,
  rbacMatrix,
  tokenArchitecture,
} from "@/server/auth/auth-architecture";
import { supabaseAuthService } from "@/server/auth/supabase-auth-service";
import { services } from "@/server/services/platform-services";
import { serviceError } from "@/server/services/service-result";
import { loginSchema, registerSchema } from "@/server/validation/schemas";

export function GET() {
  return apiOk({
    architecture: services.auth.describe(),
    providers: authProviders,
    rbacMatrix,
    tokenArchitecture,
  });
}

export async function POST(request: NextRequest) {
  const body = await parseJsonBody<unknown>(request);
  if (!body.ok) return apiFromServiceResult(body);

  const action = new URL(request.url).searchParams.get("action") ?? "login";

  if (action === "register") {
    const parsed = registerSchema.safeParse(body.data);
    if (!parsed.success) {
      return apiFromServiceResult(
        serviceError("VALIDATION_ERROR", "Cadastro inválido."),
      );
    }

    return apiFromServiceResult(
      await supabaseAuthService.register(parsed.data),
    );
  }

  if (action === "reset-password") {
    const parsed = loginSchema.pick({ email: true }).safeParse(body.data);
    if (!parsed.success) {
      return apiFromServiceResult(
        serviceError("VALIDATION_ERROR", "E-mail inválido."),
      );
    }

    return apiFromServiceResult(
      await supabaseAuthService.resetPassword(parsed.data.email),
    );
  }

  const parsed = loginSchema.safeParse(body.data);
  if (!parsed.success) {
    return apiFromServiceResult(
      serviceError("VALIDATION_ERROR", "Login inválido."),
    );
  }

  return apiFromServiceResult(await supabaseAuthService.login(parsed.data));
}
