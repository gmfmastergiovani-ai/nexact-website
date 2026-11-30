import { bdSessionCookieName } from "./cookie-policy";
import { cookies } from "next/headers";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { loadFieldArchive } from "./archive-actions";
const headers = {
  "Cache-Control": "private, no-store, max-age=0",
  Vary: "Cookie",
  "X-Content-Type-Options": "nosniff",
};
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ expedition: string; record: string }> },
) {
  const { expedition, record } = await params;
  const token = (await cookies()).get(bdSessionCookieName(expedition))?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token))
    return new Response("Registro reservado", { status: 404, headers });
  const archive = await loadFieldArchive(expedition);
  const entry = archive?.entries.find(
    (e) => e.entryId === record && e.state === "AVAILABLE",
  );
  // Explicit allowlist: never turn request paths or registry URLs into filesystem paths.
  if (
    !entry ||
    entry.state !== "AVAILABLE" ||
    !entry.media ||
    record !== "fa-02"
  )
    return new Response("Registro reservado", { status: 404, headers });
  const bytes = await readFile(
    join(process.cwd(), "public/beyond-discovery/expedition-table.png"),
  );
  return new Response(bytes, {
    headers: { ...headers, "Content-Type": "image/png" },
  });
}
