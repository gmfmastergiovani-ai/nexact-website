import type { NextRequest } from "next/server";

import { platformApiOk } from "@/server/api/platform-api";

export function GET(request: NextRequest) {
  return platformApiOk(
    {
      events: [],
      note: "Auditoria preparada para eventos de criação, leitura, atualização, exclusão, login, logout e downloads.",
    },
    {
      meta: {
        module: "audit",
        status: "prepared",
      },
      request,
    },
  );
}
