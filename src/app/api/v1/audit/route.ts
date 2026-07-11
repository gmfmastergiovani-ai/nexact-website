import { apiOk } from "@/server/api/http";

export function GET() {
  return apiOk({
    data: [],
    note: "Auditoria preparada para eventos de criação, leitura, atualização, exclusão, login, logout e downloads.",
  });
}
