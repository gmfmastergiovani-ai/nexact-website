import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { platformApiFromServiceResult } from "@/server/api/platform-api";
import { downloadCenterService } from "@/server/downloads";
import { requireNexactIdUser } from "@/server/nexact-id/route-handlers";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const user = await requireNexactIdUser(request);
  const result = await downloadCenterService.requestDownload(id, {
    deviceFingerprint: request.nextUrl.searchParams.get("deviceFingerprint"),
    origin: request.headers.get("referer") ?? "api",
    user: user.ok ? user.data : null,
  });

  if (result.ok && result.data.url) {
    return NextResponse.redirect(new URL(result.data.url, request.url));
  }

  return platformApiFromServiceResult<unknown>(result, { request });
}
