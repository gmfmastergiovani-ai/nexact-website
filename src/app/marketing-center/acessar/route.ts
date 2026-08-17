import { NextResponse } from "next/server";

function privateNmcDestination() {
  const configuredUrl = process.env.NMC_APPLICATION_URL?.trim();

  if (!configuredUrl) return null;

  try {
    const destination = new URL(configuredUrl);

    if (destination.protocol !== "https:") return null;

    destination.pathname = "/";
    destination.search = "";
    destination.hash = "";
    destination.username = "";
    destination.password = "";

    return destination;
  } catch {
    return null;
  }
}

export function GET(request: Request) {
  const destination = privateNmcDestination();

  if (!destination) {
    return NextResponse.redirect(new URL("/contato", request.url), 307);
  }

  return NextResponse.redirect(destination, 307);
}
