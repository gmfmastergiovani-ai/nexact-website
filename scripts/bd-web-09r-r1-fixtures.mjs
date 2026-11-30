import { writeFile, mkdir } from "node:fs/promises";
import { dirname } from "node:path";
export function makeFixtures() {
  const plans = [
    ["fast-no-hints", 75, 0, 1, false, false],
    ["average-hint1", 130, 1, 2, false, false],
    ["stuck-hint3", 190, 3, 5, false, false],
    ["abandoned-cp02", 100, 3, 6, true, false],
    ["completed-assisted", 140, 2, 3, false, true],
  ];
  const start = Date.parse("2026-01-01T12:00:00Z");
  return {
    classification: "FICTIONAL TEST FIXTURES",
    sessions: plans.map(
      ([name, duration, hints, attempts, abandon, assist], index) => {
        const events = [],
          at = (m) => new Date(start + m * 60000).toISOString();
        const add = (m, type, fields = {}) =>
          events.push({ at: at(m), type, ...fields });
        add(0, "PLAYTEST_STARTED");
        add(0, "STAGE_ENTERED", { stageId: "initial" });
        for (const [i, id] of ["01", "02", "03"].entries()) {
          if (abandon && id === "03") break;
          const begin = i === 0 ? 5 : i === 1 ? duration * 0.4 : duration * 0.7,
            finish =
              i === 0
                ? duration * 0.25
                : i === 1
                  ? duration * 0.65
                  : duration * 0.9;
          add(begin, "CHECKPOINT_VIEWED", { checkpointId: id });
          for (let h = 1; h <= hints; h++)
            add(begin + h, "HINT_" + h + "_REVEALED", { checkpointId: id });
          for (let a = 1; a <= attempts; a++)
            add(
              begin + ((finish - begin) * a) / (attempts + 1),
              "CHECKPOINT_ATTEMPTED",
              {
                checkpointId: id,
                attemptNumber: a,
                accepted: a === attempts && !(abandon && id === "02"),
              },
            );
          if (abandon && id === "02") break;
          add(finish, "CHECKPOINT_COMPLETED", { checkpointId: id });
          add(finish, "STAGE_ENTERED", {
            stageId:
              i === 0 ? "conference" : i === 1 ? "interpretation" : "closing",
          });
          if (id === "01") {
            add(duration * 0.35, "MILESTONE_CONFIRMED", {
              milestoneId: "envelope-ii-read",
            });
            add(duration * 0.35, "STAGE_ENTERED", { stageId: "external" });
          }
        }
        add(duration, abandon ? "PLAYTEST_ABANDONED" : "PLAYTEST_COMPLETED");
        return {
          id: "fixture-" + (index + 1),
          label: "PT-FICTITIOUS-" + name,
          source: "FIXTURE",
          expeditionId: "BD-101",
          partial: false,
          status: abandon ? "ABANDONED" : "COMPLETED",
          startedAt: at(0),
          endedAt: at(duration),
          events,
          review: {
            reviewedAt: at(duration),
            moderatorIntervention: assist
              ? "DIRECT_ASSISTANCE"
              : hints === 3
                ? "LIGHT_CLARIFICATION"
                : "NO_INTERVENTION",
            cp01PlayerBlind: "NOT_TESTED",
            cp02PhysicalOverlay: "NOT_TESTED",
            cp03PlayerBlind: "NOT_TESTED",
            overallDecision: "NOT_TESTED",
            checklist: {},
          },
        };
      },
    ),
  };
}
if (process.argv[1]?.endsWith("bd-web-09r-r1-fixtures.mjs")) {
  const output =
    process.argv[2] || "docs/bd-web-09r-r1/evidence/fictional-sessions.json";
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, JSON.stringify(makeFixtures(), null, 2));
  console.log("Five fictional sessions exported; no database writes.");
}
