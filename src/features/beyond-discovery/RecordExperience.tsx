"use client";
import { PlaytestContext, PlaytestPanel } from "./playtest/PlaytestPanel";
import type { Expedition } from "./model";
import { useAuthority } from "./use-authority";
import { ArchiveRoom } from "./ArchiveRoom";
export function RecordExperience({
  expedition,
  recordId,
  playtest = false,
}: {
  expedition: Expedition;
  recordId: string;
  playtest?: boolean;
}) {
  const { authorityKey } = useAuthority(expedition);
  return (
    <PlaytestContext value={playtest}>
      <ArchiveRoom
        expeditionId={expedition.id}
        authorityKey={authorityKey}
        recordId={recordId}
      />
      {playtest && (
        <PlaytestPanel
          expeditionId={expedition.id}
          authorityKey={authorityKey}
        />
      )}
    </PlaytestContext>
  );
}
