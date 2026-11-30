import "server-only";
import { cookies } from "next/headers";
import { bdSessionCookieName } from "../cookie-policy";
import { recoverProgress } from "../actions";
import { projectSite17 } from "./scene.server";
import { site17Interior } from "./interior.server";
import { site17Appearance } from "./appearance.server";
import { readAppearanceAsset } from "./assets.server";
const headers = {
  "Cache-Control": "private, no-store, max-age=0",
  Vary: "Cookie",
  "X-Content-Type-Options": "nosniff",
};
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ expedition: string; scene: string }> },
) {
  const { expedition, scene } = await params;
  if (
    expedition.toLowerCase() !== "bd-101" ||
    scene !== "site17-main" ||
    !(await cookies()).get(bdSessionCookieName(expedition))?.value
  )
    return new Response("Registro reservado", { status: 404, headers });
  const result = await recoverProgress(expedition);
  const config =
    result.status === "ok" && result.snapshot
      ? projectSite17(result.snapshot)
      : null;
  if (!config)
    return new Response("Registro reservado", { status: 404, headers });
  const query = new URL(_request.url).searchParams;
  // Same account/license/unlock recovery for every asset; no public photo-match branch.
  if (query.has("asset")) {
    const bytes = await readAppearanceAsset(
      query.get("asset") || "",
      query.get("quality") || "LOW",
    );
    return bytes
      ? new Response(new Uint8Array(bytes), {
          headers: { ...headers, "Content-Type": "image/webp" },
        })
      : new Response("Registro reservado", { status: 404, headers });
  }
  return Response.json(
    {
      ...config,
      appearance: site17Appearance(),
      interior: site17Interior(config),
    },
    { headers },
  );
}
