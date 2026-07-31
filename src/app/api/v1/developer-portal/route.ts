import type { NextRequest } from "next/server";

import { platformApiOk } from "@/server/api/platform-api";
import {
  developerApiEndpoints,
  developerArchitecture,
  developerChangelog,
  developerDocVersions,
  developerGuides,
  developerPortalMeta,
  searchDeveloperContent,
} from "@/data/developer-portal";

export function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q");

  return platformApiOk(
    {
      architecture: developerArchitecture,
      endpoints: developerApiEndpoints,
      guides: developerGuides,
      meta: developerPortalMeta,
      search: searchDeveloperContent(query),
      versions: developerDocVersions,
      changelog: developerChangelog,
    },
    {
      meta: {
        contract: "developer-portal",
        status: "operational",
      },
      request,
    },
  );
}
