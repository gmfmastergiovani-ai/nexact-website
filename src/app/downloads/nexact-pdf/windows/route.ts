import { NextResponse } from "next/server";

import { nexactPdfDownload as release } from "@/data/nexact-pdf";

export async function GET(request: Request) {
  try {
    const response = await fetch(release.assetUrl, {
      cache: "no-store",
      method: "HEAD",
    });

    if (response.ok) {
      return NextResponse.redirect(release.assetUrl, {
        headers: { "Cache-Control": "no-store" },
        status: 302,
      });
    }
  } catch {
    // The public details page provides recovery guidance.
  }

  return NextResponse.redirect(
    new URL(`${release.detailsHref}?download=unavailable`, request.url),
    { headers: { "Cache-Control": "no-store" }, status: 302 },
  );
}
