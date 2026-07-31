import type { ConflictResolver, SyncConflict } from "./types";

export const serverAuthorityResolver: ConflictResolver = async () => "server";

export const newestWriteResolver: ConflictResolver = async (conflict) =>
  new Date(conflict.local.updatedAt).getTime() >
  new Date(conflict.server.updatedAt).getTime()
    ? "local"
    : "server";

export function versionThenTimestampResolver(
  serverWinsTies = true,
): ConflictResolver {
  return async (conflict: SyncConflict) => {
    if (conflict.local.version > conflict.server.version) return "local";
    if (conflict.local.version < conflict.server.version) return "server";
    const localTime = new Date(conflict.local.updatedAt).getTime();
    const serverTime = new Date(conflict.server.updatedAt).getTime();
    if (localTime === serverTime) return serverWinsTies ? "server" : "local";
    return localTime > serverTime ? "local" : "server";
  };
}
