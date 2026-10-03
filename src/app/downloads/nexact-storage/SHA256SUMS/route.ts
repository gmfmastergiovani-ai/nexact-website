import { nexactStorageDownload } from "@/data/downloads";

export function GET() {
  return new Response(
    `${nexactStorageDownload.sha256}  ${nexactStorageDownload.fileName}\n`,
    {
      headers: {
        "Cache-Control": "public, max-age=31536000, immutable",
        "Content-Disposition": 'inline; filename="SHA256SUMS"',
        "Content-Type": "text/plain; charset=utf-8",
        "X-Content-Type-Options": "nosniff",
      },
    },
  );
}
