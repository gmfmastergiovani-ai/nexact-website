import { NextResponse } from "next/server";

const installerUrl =
  process.env.NEXACTCAD_DOWNLOAD_URL?.trim() ||
  "https://github.com/gmfmastergiovani-ai/nexact-releases/releases/download/nexactcad-v0.4.0-maintenance-build82/NexactCAD-Setup-0.4.0-Build82-x64.exe";

export function GET() {
  return NextResponse.redirect(installerUrl, {
    headers: {
      "Cache-Control": "public, max-age=300",
    },
    status: 302,
  });
}
