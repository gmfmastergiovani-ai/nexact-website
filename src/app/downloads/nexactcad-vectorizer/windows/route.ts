import { NextResponse } from "next/server";
import { vectorizerDownload } from "@/data/vectorizer-download";

export async function GET(request: Request) {
  try {
    const asset = await fetch(vectorizerDownload.assetUrl, {
      method: "HEAD",
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (asset.ok) {
      return NextResponse.redirect(vectorizerDownload.assetUrl, {
        status: 302,
        headers: { "Cache-Control": "no-store" },
      });
    }
  } catch {
    // A temporary upstream failure must lead back to an actionable product page.
  }
  return NextResponse.redirect(
    new URL(
      `${vectorizerDownload.detailsHref}?download=unavailable`,
      request.url,
    ),
    { status: 302, headers: { "Cache-Control": "no-store" } },
  );
}
