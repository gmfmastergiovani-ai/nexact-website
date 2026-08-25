import { NextResponse } from "next/server";

const installerUrl =
  process.env.NEXACTCAD_DOWNLOAD_URL?.trim() ||
  "https://github.com/gmfmastergiovani-ai/nexact-releases/releases/download/nexactcad-v0.3.0-beta-build64/NexactCAD-Beta-Setup-0.3.0-build64-x64.exe";

export function GET() {
  return NextResponse.redirect(installerUrl, {
    headers: {
      "Cache-Control": "public, max-age=300",
    },
    status: 302,
  });
}
