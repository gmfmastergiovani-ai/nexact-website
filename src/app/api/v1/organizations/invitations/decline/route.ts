import type { NextRequest } from "next/server";
import { z } from "zod";

import { parseJsonBody } from "@/server/api/request";
import { platformApiFromServiceResult } from "@/server/api/platform-api";
import { identityManagementService } from "@/server/identity-management";
import {
  getBearerToken,
  getNexactIdClientContext,
} from "@/server/nexact-id/context";
import { nexactIdService } from "@/server/nexact-id/service";
import type { ServiceResult } from "@/server/services/service-result";
import { serviceError } from "@/server/services/service-result";

const invitationActionSchema = z.object({
  token: z.string().min(12),
});

export async function POST(request: NextRequest) {
  const body = await parseJsonBody<unknown>(request);
  if (!body.ok) return platformApiFromServiceResult(body, { request });

  const parsed = invitationActionSchema.safeParse(body.data);
  if (!parsed.success) {
    return platformApiFromServiceResult(
      serviceError("VALIDATION_ERROR", "Token de convite inválido.", {
        issues: parsed.error.issues,
      }),
      { request },
    );
  }

  const token = getBearerToken(request);
  const user = token
    ? await nexactIdService.getAuthenticatedUser(token)
    : { data: null, ok: true as const };

  if (!user.ok) return platformApiFromServiceResult(user, { request });

  return platformApiFromServiceResult(
    (await identityManagementService.declineInvitation(
      parsed.data.token,
      user.data,
    )) as ServiceResult<unknown>,
    { meta: { client: getNexactIdClientContext(request) }, request },
  );
}
