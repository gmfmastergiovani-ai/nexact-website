import { nexactStorageDownload } from "@/data/downloads";

const immutableRedirectHeaders = {
  "Cache-Control": "public, max-age=31536000, immutable",
  "X-Content-Type-Options": "nosniff",
};

export function GET() {
  return new Response(null, {
    headers: {
      ...immutableRedirectHeaders,
      Location: nexactStorageDownload.physicalDownloadUrl,
    },
    status: 307,
  });
}

export function HEAD() {
  return GET();
}
