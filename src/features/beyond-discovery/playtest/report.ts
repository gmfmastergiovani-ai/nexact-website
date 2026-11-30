import type { EventType } from "./model";
export type ReportEvent = {
  type: EventType;
  at: Date | string | number;
  checkpointId?: string | null;
  stageId?: string | null;
  attemptNumber?: number | null;
  accepted?: boolean | null;
};
export type ReportSession = {
  id: string;
  label: string;
  expeditionId: string;
  status: string;
  source: string;
  partial: boolean;
  startedAt: Date | string | number;
  endedAt?: Date | string | number | null;
  events: ReportEvent[];
  review?: {
    moderatorIntervention: string;
    reviewedAt?: Date | string | number | null;
    cp01PlayerBlind: string;
    cp02PhysicalOverlay: string;
    cp03PlayerBlind: string;
    overallDecision: string;
    checklist: unknown;
  } | null;
};
const time = (x: Date | string | number) => new Date(x).getTime();
const minutes = (a: number, b: number) => Math.max(0, (b - a) / 60000);
function stats(ns: number[]) {
  const n = ns.filter(Number.isFinite).sort((a, b) => a - b),
    len = n.length;
  return {
    samples: len,
    median: len
      ? (n[Math.floor((len - 1) / 2)] + n[Math.floor(len / 2)]) / 2
      : null,
    average: len ? n.reduce((a, b) => a + b, 0) / len : null,
    min: len ? n[0] : null,
    max: len ? n[len - 1] : null,
  };
}
export const defaultThresholds = {
  minimumSessions: 3,
  majority: 0.5,
  strongHintShare: 0.4,
  highAssistanceShare: 0.4,
  checkpointMinutes: 45,
  longGapMinutes: 15,
};
export function reportPlaytests(
  sessions: ReportSession[],
  thresholds = defaultThresholds,
) {
  const rows = sessions.map((s) => {
    const events = [...s.events].sort((a, b) => time(a.at) - time(b.at));
    const start = time(s.startedAt),
      end = s.endedAt ? time(s.endedAt) : null;
    const first = (type: EventType, id?: string) =>
      events.find((e) => e.type === type && (!id || e.checkpointId === id));
    const checkpoints = Object.fromEntries(
      ["01", "02", "03"].map((id) => {
        const attempts = events.filter(
          (e) => e.type === "CHECKPOINT_ATTEMPTED" && e.checkpointId === id,
        );
        const completed = first("CHECKPOINT_COMPLETED", id);
        const viewed = first("CHECKPOINT_VIEWED", id);
        const hints = events
          .filter((e) => e.type.startsWith("HINT_") && e.checkpointId === id)
          .map((e) => Number(e.type.charAt(5)));
        return [
          id,
          {
            viewed: !!viewed,
            completed: !!completed,
            attempts: attempts.length,
            hintMax: Math.max(0, ...hints),
            elapsedMinutes:
              completed && viewed
                ? minutes(time(viewed.at), time(completed.at))
                : null,
          },
        ];
      }),
    );
    const stages = events.filter((e) => e.type === "STAGE_ENTERED");
    const stageMinutes = Object.fromEntries(
      stages.map((e, i) => [
        e.stageId,
        stages[i + 1]
          ? minutes(time(e.at), time(stages[i + 1].at))
          : end !== null
            ? minutes(time(e.at), end)
            : null,
      ]),
    );
    const cp01 = first("CHECKPOINT_VIEWED", "01"),
      cp03 = first("CHECKPOINT_COMPLETED", "03");
    const gaps = events
      .slice(1)
      .map((e, i) => minutes(time(events[i].at), time(e.at)))
      .filter((g) => g >= thresholds.longGapMinutes);
    return {
      id: s.id,
      label: s.label,
      source: s.source,
      status: s.status,
      partial: s.partial,
      elapsedMinutes: end !== null ? minutes(start, end) : null,
      activeInteractionMinutes: null,
      stageMinutes,
      timeUntilCP01Minutes: cp01 ? minutes(start, time(cp01.at)) : null,
      postSolutionMinutes:
        end !== null && cp03 ? minutes(time(cp03.at), end) : null,
      longEventGapsMinutes: gaps,
      checkpoints,
      intervention: s.review?.reviewedAt
        ? s.review.moderatorIntervention
        : "NOT_REVIEWED",
    };
  });
  const durationValues = rows
    .filter((s) => s.status === "COMPLETED" && !s.partial)
    .map((s) => s.elapsedMinutes)
    .filter((v): v is number => v !== null);
  const distribution = {
    under90: 0,
    "90toUnder120": 0,
    "120to150": 0,
    over150to180: 0,
    over180: 0,
  };
  for (const n of durationValues)
    distribution[
      n < 90
        ? "under90"
        : n < 120
          ? "90toUnder120"
          : n <= 150
            ? "120to150"
            : n <= 180
              ? "over150to180"
              : "over180"
    ]++;
  const checkpoints = Object.fromEntries(
    ["01", "02", "03"].map((id, i) => {
      const observed = rows.filter((r) => r.checkpoints[id].viewed),
        cp = observed.map((r) => r.checkpoints[id]);
      const n = cp.length,
        solved = cp.filter((c) => c.completed).length;
      const hintDistribution = Object.fromEntries(
        [0, 1, 2, 3].map((level) => [
          level,
          {
            count: cp.filter((c) => c.hintMax === level).length,
            percent: n
              ? (100 * cp.filter((c) => c.hintMax === level).length) / n
              : null,
          },
        ]),
      );
      const hint3 = cp.filter((c) => c.hintMax === 3),
        direct = observed.filter(
          (r) => r.intervention === "DIRECT_ASSISTANCE",
        ).length;
      const timeStats = stats(
        cp.map((c) => c.elapsedMinutes).filter((v): v is number => v !== null),
      );
      const gates = sessions
        .filter((s) => observed.some((r) => r.id === s.id))
        .map(
          (s) =>
            s.review?.[
              ["cp01PlayerBlind", "cp02PhysicalOverlay", "cp03PlayerBlind"][
                i
              ] as "cp01PlayerBlind"
            ] ?? "NOT_TESTED",
        );
      const humans = Object.fromEntries(
        ["NOT_TESTED", "PASS", "PASS_WITH_OBSERVATION", "FAIL"].map((g) => [
          g,
          gates.filter((x) => x === g).length,
        ]),
      );
      const reasons: string[] = [];
      let signal = "INSUFFICIENT_DATA";
      if (n >= thresholds.minimumSessions) {
        signal = "GREEN";
        if (
          solved / n <= thresholds.majority ||
          (hint3.length > 0 &&
            hint3.filter((c) => !c.completed).length / hint3.length >
              thresholds.majority) ||
          direct / n >= thresholds.highAssistanceShare ||
          gates.includes("FAIL")
        ) {
          signal = "RED";
          reasons.push(
            "Low observed completion, unresolved after Hint 3, direct assistance or explicit human FAIL",
          );
        } else if (
          cp.filter((c) => c.hintMax >= 2).length / n >=
            thresholds.strongHintShare ||
          (timeStats.average ?? 0) > thresholds.checkpointMinutes ||
          observed.filter((r) => r.intervention === "LIGHT_CLARIFICATION")
            .length /
            n >=
            thresholds.highAssistanceShare
        ) {
          signal = "YELLOW";
          reasons.push(
            "Elevated Hint 2/3, elapsed duration or light clarification",
          );
        } else
          reasons.push(
            "Majority observed completion without dominant strong hints",
          );
      } else reasons.push("Sample below configured minimum");
      return [
        id,
        {
          viewed: n,
          completed: solved,
          completionPercent: n ? (100 * solved) / n : null,
          attempts: stats(cp.map((c) => c.attempts)),
          elapsedMinutes: timeStats,
          hintDistribution,
          abandoned: observed.filter(
            (r) => r.status === "ABANDONED" && !r.checkpoints[id].completed,
          ).length,
          humanGates: humans,
          fairness: { signal, reasons },
        },
      ];
    }),
  );
  const physicalChecklist: Record<string, Record<string, number>> = {};
  for (const s of sessions)
    if (s.review?.checklist && typeof s.review.checklist === "object")
      for (const [k, v] of Object.entries(s.review.checklist))
        if (["YES", "NO", "NOT_CHECKED"].includes(String(v))) {
          physicalChecklist[k] ??= { YES: 0, NO: 0, NOT_CHECKED: 0 };
          physicalChecklist[k][String(v)]++;
        }
  return {
    version: 1,
    classification: "MODERATOR / SPOILER-SENSITIVE",
    mode: "READ ONLY",
    sessions: {
      total: rows.length,
      completed: rows.filter((r) => r.status === "COMPLETED").length,
      abandoned: rows.filter((r) => r.status === "ABANDONED").length,
      active: rows.filter((r) => r.status === "ACTIVE").length,
      partial: rows.filter((r) => r.partial).length,
    },
    duration: {
      unit: "minutes",
      ...stats(durationValues),
      distribution,
      target: "120–150 minutes",
      scope: "completed, non-partial observations only",
    },
    checkpoints,
    assistance: Object.fromEntries(
      [
        "NO_INTERVENTION",
        "LIGHT_CLARIFICATION",
        "DIRECT_ASSISTANCE",
        "NOT_REVIEWED",
      ].map((k) => [k, rows.filter((r) => r.intervention === k).length]),
    ),
    physicalChecklist,
    PHYSICAL_OVERLAY_VALIDATED: "HUMAN DECISION",
    thresholds,
    limitations: [
      "Wall time between events includes off-screen work and breaks; active interaction time is unknown.",
      "Long gaps are observations, not evidence of inactivity or difficulty.",
      "Missing telemetry cannot be reconstructed as an observed interaction. No raw responses are captured; recurring semantic errors require human review.",
      "Fairness is a configurable diagnostic, never automatic homologation. Sessions without a view event are excluded from that checkpoint denominator.",
    ],
    rows,
  };
}
