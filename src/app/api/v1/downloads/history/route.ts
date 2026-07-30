import type { NextRequest } from "next/server";

import { platformApiFromServiceResult } from "@/server/api/platform-api";
import { downloadCenterService } from "@/server/downloads";

export async function GET(request: NextRequest) {
  const product = request.nextUrl.searchParams.get("product");

  return platformApiFromServiceResult<unknown>(
    await downloadCenterService.getHistory(product),
    { request },
  );
}
