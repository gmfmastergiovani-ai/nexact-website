import { readFile, writeFile } from "node:fs/promises";
import { loadPlaytestTools, args } from "./bd-web-09r-runtime.mjs";
const {
    reportPlaytests,
    progressDatabase,
    playtestEnabled,
    defaultThresholds,
  } = loadPlaytestTools(),
  a = args();
let db, sessions;
try {
  if (a.input) {
    const data = JSON.parse(await readFile(a.input, "utf8"));
    if (data.classification !== "FICTIONAL TEST FIXTURES")
      throw Error(
        "Only marked synthetic input; observed data must come from authorized DB",
      );
    sessions = data.sessions;
  } else {
    if (!playtestEnabled()) throw Error("Authorized playtest runtime required");
    db = progressDatabase();
    sessions = await db.$transaction(async (tx) => {
      await tx.$executeRawUnsafe("SET TRANSACTION READ ONLY");
      return tx.bdPlaytestSession.findMany({
        where: {
          source: a.source === "FIXTURE" ? "FIXTURE" : "OBSERVED",
          ...(a.expeditionId ? { expeditionId: a.expeditionId } : {}),
          ...(a.sessions ? { id: { in: a.sessions.split(",") } } : {}),
          ...(a.from || a.to
            ? {
                startedAt: {
                  ...(a.from ? { gte: new Date(a.from) } : {}),
                  ...(a.to ? { lte: new Date(a.to) } : {}),
                },
              }
            : {}),
        },
        select: {
          id: true,
          label: true,
          expeditionId: true,
          status: true,
          source: true,
          partial: true,
          startedAt: true,
          endedAt: true,
          events: {
            select: {
              type: true,
              at: true,
              checkpointId: true,
              stageId: true,
              attemptNumber: true,
              accepted: true,
            },
          },
          review: {
            select: {
              moderatorIntervention: true,
              reviewedAt: true,
              cp01PlayerBlind: true,
              cp02PhysicalOverlay: true,
              cp03PlayerBlind: true,
              overallDecision: true,
              checklist: true,
            },
          },
        },
      });
    });
  }
  // Apply the same filters to marked fixture input.
  sessions = sessions.filter(
    (s) =>
      (!a.expeditionId || s.expeditionId === a.expeditionId) &&
      (!a.sessions || a.sessions.split(",").includes(s.id)) &&
      (!a.from || new Date(s.startedAt) >= new Date(a.from)) &&
      (!a.to || new Date(s.startedAt) <= new Date(a.to)),
  );
  const thresholds = { ...defaultThresholds };
  if (a.thresholds) {
    const x = JSON.parse(await readFile(a.thresholds, "utf8"));
    for (const [k, v] of Object.entries(x)) {
      if (
        !(k in thresholds) ||
        typeof v !== "number" ||
        !Number.isFinite(v) ||
        v <= 0 ||
        (/Share|majority/.test(k) && v > 1)
      )
        throw Error("Invalid threshold");
      thresholds[k] = v;
    }
  }
  const result = reportPlaytests(sessions, thresholds),
    out = JSON.stringify(result, null, 2);
  if (a.output) await writeFile(a.output, out);
  else console.log(out);
  if (a.markdown)
    await writeFile(
      a.markdown,
      `# BD-101 — Playtest report\n\nMODERATOR / SPOILER-SENSITIVE\n\nSessions: ${result.sessions.total}; completed: ${result.sessions.completed}; abandoned: ${result.sessions.abandoned}.\n\nMedian wall minutes: ${result.duration.median ?? "unknown"}. Active interaction time: unknown.\n\n| Checkpoint | Viewed | Completion % | Mean attempts | Fairness |\n|---|---:|---:|---:|---|\n${Object.entries(
        result.checkpoints,
      )
        .map(
          ([id, c]) =>
            `| ${id} | ${c.viewed} | ${c.completionPercent ?? "unknown"} | ${c.attempts.average ?? "unknown"} | ${c.fairness.signal} |`,
        )
        .join(
          "\n",
        )}\n\nPHYSICAL_OVERLAY_VALIDATED = HUMAN DECISION. No automatic homologation.\n\n${result.limitations.join("\n\n")}\n`,
    );
} finally {
  await db?.$disconnect();
}
