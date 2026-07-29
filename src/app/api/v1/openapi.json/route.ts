import { platformOpenApiDocument } from "@/server/api/openapi";

export function GET() {
  return Response.json(platformOpenApiDocument, {
    headers: {
      "Cache-Control": "public, max-age=300, stale-while-revalidate=86400",
    },
  });
}
