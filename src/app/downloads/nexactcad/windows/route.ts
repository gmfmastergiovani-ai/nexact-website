import { NextResponse } from "next/server";

const installerUrl =
  process.env.NEXACTCAD_DOWNLOAD_URL?.trim() ||
  "https://github.com/gmfmastergiovani-ai/nexact-releases/releases/download/nexactcad-v0.4.0-early-access-build67/NexactCAD-Pro-Early-Access-Setup-0.4.0-build67-x64.exe";

export function GET() {
  return NextResponse.redirect(installerUrl, {
    headers: {
      "Cache-Control": "public, max-age=300",
    },
    status: 302,
  });
}
