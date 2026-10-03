import { NXT_FRAMEWORK_VERSION } from "../../framework/contracts";
import { toolError, toolWarning } from "../../framework/issues";
import { parsePtBrScientificNumber } from "../../framework/parsing";
import { createToolEngine } from "../../framework/pipeline";
import { formatEngineeringNumber } from "../../framework/precision";
import { toFlu01Canonical } from "../flu-01/units";
import { flu03Engine } from "../flu-03/engine";
import type { Flu02CanonicalResult } from "../flu-02/types";
import {
  FLU04_FLOW_RELATIVE_TOLERANCE,
  FLU04_HEAD_TOLERANCE_METRES,
  FLU04_MAX_EFFICIENCY_POINTS,
  FLU04_MAX_EVALUATIONS,
  FLU04_MAX_PUMP_POINTS,
  FLU04_MAX_ROOT_ITERATIONS,
  FLU04_MAX_SAMPLES,
  FLU04_MIN_SAMPLES,
} from "./model";
import type {
  Flu04CanonicalResult,
  Flu04EfficiencyCanonicalPoint,
  Flu04FormState,
  Flu04FormattedResult,
  Flu04OperatingPoint,
  Flu04PumpPoint,
  Flu04SystemSample,
} from "./types";

type Parsed = Flu04FormState & {
  readonly elevationDifferenceValue: number;
  readonly efficiencyValues: readonly { efficiency: number; flow: number }[];
  readonly pressureDifferenceValue: number;
  readonly pumpValues: readonly { flow: number; head: number }[];
};

type Normalized = Flu04FormState & {
  readonly efficiencyPointsCanonical: readonly Flu04EfficiencyCanonicalPoint[];
  readonly geometricHeadMetres: number;
  readonly pressureDifferencePascals: number;
  readonly pumpPointsCanonical: readonly Flu04PumpPoint[];
};

type HydraulicEvaluation = {
  readonly hydraulic: Flu02CanonicalResult | null;
  readonly transition: boolean;
};

function numeric(value: string) {
  const parsed = parsePtBrScientificNumber(value);
  return parsed.ok ? parsed.value.value : Number.NaN;
}

function sortedUnique<T extends { readonly flowCubicMetresPerSecond: number }>(
  points: readonly T[],
) {
  return [...points].sort(
    (a, b) => a.flowCubicMetresPerSecond - b.flowCubicMetresPerSecond,
  );
}

function hasDuplicateFlows(
  points: readonly { readonly flowCubicMetresPerSecond: number }[],
) {
  return points.some(
    (point, index) =>
      index > 0 &&
      point.flowCubicMetresPerSecond ===
        points[index - 1].flowCubicMetresPerSecond,
  );
}

export function interpolatePumpHead(
  points: readonly Flu04PumpPoint[],
  flowCubicMetresPerSecond: number,
): number | null {
  if (
    points.length < 2 ||
    flowCubicMetresPerSecond < points[0].flowCubicMetresPerSecond ||
    flowCubicMetresPerSecond >
      points[points.length - 1].flowCubicMetresPerSecond
  ) {
    return null;
  }
  const exact = points.find(
    (point) => point.flowCubicMetresPerSecond === flowCubicMetresPerSecond,
  );
  if (exact) return exact.headMetres;
  for (let index = 1; index < points.length; index += 1) {
    const left = points[index - 1];
    const right = points[index];
    if (flowCubicMetresPerSecond < right.flowCubicMetresPerSecond) {
      const ratio =
        (flowCubicMetresPerSecond - left.flowCubicMetresPerSecond) /
        (right.flowCubicMetresPerSecond - left.flowCubicMetresPerSecond);
      return left.headMetres + ratio * (right.headMetres - left.headMetres);
    }
  }
  return points[points.length - 1].headMetres;
}

export function interpolateEfficiency(
  points: readonly Flu04EfficiencyCanonicalPoint[],
  flowCubicMetresPerSecond: number,
): number | null {
  if (points.length < 2) return null;
  if (
    flowCubicMetresPerSecond < points[0].flowCubicMetresPerSecond ||
    flowCubicMetresPerSecond >
      points[points.length - 1].flowCubicMetresPerSecond
  ) {
    return null;
  }
  const exact = points.find(
    (point) => point.flowCubicMetresPerSecond === flowCubicMetresPerSecond,
  );
  if (exact) return exact.efficiency;
  for (let index = 1; index < points.length; index += 1) {
    const left = points[index - 1];
    const right = points[index];
    if (flowCubicMetresPerSecond < right.flowCubicMetresPerSecond) {
      const ratio =
        (flowCubicMetresPerSecond - left.flowCubicMetresPerSecond) /
        (right.flowCubicMetresPerSecond - left.flowCubicMetresPerSecond);
      return left.efficiency + ratio * (right.efficiency - left.efficiency);
    }
  }
  return points[points.length - 1].efficiency;
}

function statusFor(count: number): Flu04CanonicalResult["status"] {
  return count === 0 ? "none" : count === 1 ? "single" : "multiple";
}

export const flu04Engine = createToolEngine<
  Flu04FormState,
  Parsed,
  Normalized,
  Flu04CanonicalResult,
  Flu04FormattedResult
>({
  engineVersion: "flu-04.1.0.0",
  frameworkVersion: NXT_FRAMEWORK_VERSION,
  parse: (raw) => ({
    ok: true,
    value: {
      ...raw,
      elevationDifferenceValue: numeric(raw.elevationDifference.value),
      efficiencyValues: raw.efficiencyPoints.map((point) => ({
        efficiency: numeric(point.efficiencyPercent),
        flow: numeric(point.flow),
      })),
      pressureDifferenceValue: numeric(raw.pressureDifference.value),
      pumpValues: raw.pumpPoints.map((point) => ({
        flow: numeric(point.flow),
        head: numeric(point.head),
      })),
    },
  }),
  normalize: (input) => {
    try {
      return {
        ok: true,
        value: {
          ...input,
          efficiencyPointsCanonical: sortedUnique(
            input.efficiencyValues.map((point) => ({
              efficiency: point.efficiency / 100,
              flowCubicMetresPerSecond: toFlu01Canonical(
                "flow",
                point.flow,
                input.curveFlowUnitId,
              ),
            })),
          ),
          geometricHeadMetres: toFlu01Canonical(
            "length",
            input.elevationDifferenceValue,
            input.elevationDifference.unitId,
          ),
          pressureDifferencePascals: toFlu01Canonical(
            "pressure",
            input.pressureDifferenceValue,
            input.pressureDifference.unitId,
          ),
          pumpPointsCanonical: sortedUnique(
            input.pumpValues.map((point) => ({
              flowCubicMetresPerSecond: toFlu01Canonical(
                "flow",
                point.flow,
                input.curveFlowUnitId,
              ),
              headMetres: toFlu01Canonical(
                "length",
                point.head,
                input.curveHeadUnitId,
              ),
            })),
          ),
        },
      };
    } catch {
      return {
        ok: false,
        issues: [
          toolError("UNSUPPORTED", "Unidade de curva ou carga incompatível."),
        ],
      };
    }
  },
  validate: (input) => {
    if (
      input.pumpPointsCanonical.length < 2 ||
      input.pumpPointsCanonical.length > FLU04_MAX_PUMP_POINTS
    ) {
      return {
        ok: false,
        issues: [
          toolError(
            "LIMIT_EXCEEDED",
            `Informe entre 2 e ${FLU04_MAX_PUMP_POINTS} pontos Q × H.`,
            "pumpPoints",
          ),
        ],
      };
    }
    if (
      input.pumpPointsCanonical.some(
        (point) =>
          !Number.isFinite(point.flowCubicMetresPerSecond) ||
          point.flowCubicMetresPerSecond < 0 ||
          point.flowCubicMetresPerSecond > 1_000 ||
          !Number.isFinite(point.headMetres) ||
          point.headMetres < 0 ||
          point.headMetres > 1_000_000,
      ) ||
      hasDuplicateFlows(input.pumpPointsCanonical)
    ) {
      return {
        ok: false,
        issues: [
          toolError(
            "INPUT_INVALID",
            "Os pontos da bomba exigem vazões únicas, finitas e não negativas e cargas finitas não negativas.",
            "pumpPoints",
          ),
        ],
      };
    }
    if (
      input.pumpPointsCanonical[0].flowCubicMetresPerSecond ===
      input.pumpPointsCanonical[input.pumpPointsCanonical.length - 1]
        .flowCubicMetresPerSecond
    ) {
      return {
        ok: false,
        issues: [
          toolError(
            "INPUT_INVALID",
            "A curva da bomba precisa cobrir uma faixa de vazão.",
          ),
        ],
      };
    }
    if (
      input.efficiencyPointsCanonical.length === 1 ||
      input.efficiencyPointsCanonical.length > FLU04_MAX_EFFICIENCY_POINTS ||
      input.efficiencyPointsCanonical.some(
        (point) =>
          !Number.isFinite(point.flowCubicMetresPerSecond) ||
          point.flowCubicMetresPerSecond < 0 ||
          !Number.isFinite(point.efficiency) ||
          point.efficiency <= 0 ||
          point.efficiency > 1,
      ) ||
      hasDuplicateFlows(input.efficiencyPointsCanonical)
    ) {
      return {
        ok: false,
        issues: [
          toolError(
            "INPUT_INVALID",
            `Use zero ou 2 a ${FLU04_MAX_EFFICIENCY_POINTS} pontos Q × η, com 0 < η ≤ 100%.`,
            "efficiencyPoints",
          ),
        ],
      };
    }
    if (
      !Number.isFinite(input.geometricHeadMetres) ||
      !Number.isFinite(input.pressureDifferencePascals)
    ) {
      return {
        ok: false,
        issues: [
          toolError(
            "INPUT_INVALID",
            "As diferenças de cota e pressão devem ser finitas.",
          ),
        ],
      };
    }
    if (
      !Number.isInteger(input.sampleCount) ||
      input.sampleCount < FLU04_MIN_SAMPLES ||
      input.sampleCount > FLU04_MAX_SAMPLES
    ) {
      return {
        ok: false,
        issues: [
          toolError(
            "LIMIT_EXCEEDED",
            `Use entre ${FLU04_MIN_SAMPLES} e ${FLU04_MAX_SAMPLES} amostras.`,
            "sampleCount",
          ),
        ],
      };
    }
    return { ok: true, value: input };
  },
  process: async (input) => {
    const minimumFlow = input.pumpPointsCanonical[0].flowCubicMetresPerSecond;
    const maximumFlow =
      input.pumpPointsCanonical[input.pumpPointsCanonical.length - 1]
        .flowCubicMetresPerSecond;
    let evaluationCount = 0;
    let iterations = 0;
    const cache = new Map<number, HydraulicEvaluation>();

    const evaluateHydraulic = async (
      flowCubicMetresPerSecond: number,
    ): Promise<HydraulicEvaluation> => {
      const cached = cache.get(flowCubicMetresPerSecond);
      if (cached) return cached;
      if (evaluationCount >= FLU04_MAX_EVALUATIONS) {
        throw new Error("evaluation-limit");
      }
      evaluationCount += 1;
      if (flowCubicMetresPerSecond === 0) {
        const zero = { hydraulic: null, transition: false } as const;
        cache.set(flowCubicMetresPerSecond, zero);
        return zero;
      }
      const execution = await flu03Engine.run({
        ...input.system,
        comparisonEntryIds: [],
        hydraulic: {
          ...input.system.hydraulic,
          flow: {
            unitId: "m3s",
            value: String(flowCubicMetresPerSecond).replace(".", ","),
          },
          flowInput: "flow",
        },
      });
      if (!execution.ok) {
        const issue = execution.issues[0];
        throw new Error(
          `${issue?.message ?? "Falha FLU-03"}${issue?.field ? ` [${issue.field}]` : ""}`,
        );
      }
      const value = {
        hydraulic: execution.canonical.hydraulic,
        transition: execution.canonical.hydraulic.totalHeadLossMetres === null,
      };
      cache.set(flowCubicMetresPerSecond, value);
      return value;
    };

    try {
      const reference = await evaluateHydraulic(maximumFlow);
      if (!reference.hydraulic) {
        return {
          ok: false,
          issues: [
            toolError(
              "PROCESSING_FAILED",
              "Não foi possível resolver as propriedades do sistema.",
            ),
          ],
        };
      }
      const density = reference.hydraulic.densityKilogramsPerCubicMetre;
      const gravity = reference.hydraulic.gravityMetresPerSecondSquared;
      const pressureHeadMetres =
        input.pressureDifferencePascals / (density * gravity);
      const staticHeadMetres = input.geometricHeadMetres + pressureHeadMetres;
      const flowTolerance = Math.max(
        (maximumFlow - minimumFlow) * FLU04_FLOW_RELATIVE_TOLERANCE,
        1e-12,
      );

      const evaluateSample = async (
        flowCubicMetresPerSecond: number,
      ): Promise<Flu04SystemSample> => {
        const pumpHeadMetres = interpolatePumpHead(
          input.pumpPointsCanonical,
          flowCubicMetresPerSecond,
        );
        if (pumpHeadMetres === null) throw new Error("extrapolation");
        const evaluated = await evaluateHydraulic(flowCubicMetresPerSecond);
        const systemHeadMetres =
          flowCubicMetresPerSecond === 0
            ? staticHeadMetres
            : evaluated.hydraulic?.totalHeadLossMetres === null ||
                evaluated.hydraulic?.totalHeadLossMetres === undefined
              ? null
              : staticHeadMetres + evaluated.hydraulic.totalHeadLossMetres;
        return {
          flowCubicMetresPerSecond,
          hydraulic: evaluated.hydraulic,
          pumpHeadMetres,
          systemHeadMetres,
          transition: evaluated.transition,
        };
      };

      const flows = new Set<number>(
        input.pumpPointsCanonical.map(
          (point) => point.flowCubicMetresPerSecond,
        ),
      );
      for (let index = 0; index < input.sampleCount; index += 1) {
        flows.add(
          minimumFlow +
            ((maximumFlow - minimumFlow) * index) / (input.sampleCount - 1),
        );
      }
      const orderedFlows = [...flows]
        .sort((a, b) => a - b)
        .filter(
          (flow, index, ordered) =>
            index === 0 || Math.abs(flow - ordered[index - 1]) > flowTolerance,
        );
      const samples: Flu04SystemSample[] = [];
      for (const flow of orderedFlows) samples.push(await evaluateSample(flow));

      const residual = (sample: Flu04SystemSample) =>
        sample.systemHeadMetres === null
          ? null
          : sample.pumpHeadMetres - sample.systemHeadMetres;
      const rootFlows: number[] = [];
      const addRoot = (flow: number) => {
        if (
          !rootFlows.some(
            (candidate) => Math.abs(candidate - flow) <= flowTolerance * 4,
          )
        ) {
          rootFlows.push(flow);
        }
      };

      for (let index = 0; index < samples.length; index += 1) {
        const current = samples[index];
        const currentResidual = residual(current);
        if (
          currentResidual !== null &&
          Math.abs(currentResidual) <= FLU04_HEAD_TOLERANCE_METRES
        ) {
          addRoot(current.flowCubicMetresPerSecond);
        }
        if (index === 0) continue;
        const previous = samples[index - 1];
        const previousResidual = residual(previous);
        if (
          previousResidual === null ||
          currentResidual === null ||
          previousResidual * currentResidual >= 0
        ) {
          continue;
        }
        let lower = previous.flowCubicMetresPerSecond;
        let upper = current.flowCubicMetresPerSecond;
        let lowerResidual = previousResidual;
        for (let step = 0; step < FLU04_MAX_ROOT_ITERATIONS; step += 1) {
          iterations += 1;
          const midpoint = (lower + upper) / 2;
          const middle = await evaluateSample(midpoint);
          const middleResidual = residual(middle);
          if (middleResidual === null) break;
          if (
            Math.abs(middleResidual) <= FLU04_HEAD_TOLERANCE_METRES ||
            Math.abs(upper - lower) <= flowTolerance
          ) {
            addRoot(midpoint);
            break;
          }
          if (lowerResidual * middleResidual <= 0) {
            upper = midpoint;
          } else {
            lower = midpoint;
            lowerResidual = middleResidual;
          }
        }
      }

      const intersections: Flu04OperatingPoint[] = [];
      for (const flow of rootFlows.sort((a, b) => a - b)) {
        const sample = await evaluateSample(flow);
        if (sample.systemHeadMetres === null) continue;
        const efficiency = interpolateEfficiency(
          input.efficiencyPointsCanonical,
          flow,
        );
        const hydraulicPowerWatts =
          density * gravity * flow * sample.pumpHeadMetres;
        intersections.push({
          efficiency,
          flowCubicMetresPerSecond: flow,
          headMetres: sample.pumpHeadMetres,
          hydraulic: sample.hydraulic,
          hydraulicPowerWatts,
          shaftPowerWatts:
            efficiency === null ? null : hydraulicPowerWatts / efficiency,
        });
      }

      const transitionSamples = samples.filter(
        (sample) => sample.transition,
      ).length;
      const status = statusFor(intersections.length);
      const warnings = [];
      if (transitionSamples > 0) {
        warnings.push(
          toolWarning(
            `${transitionSamples} amostra(s) caíram no regime transitório da FLU-02 e ficaram sem fator/perda distribuída arbitrários.`,
          ),
        );
      }
      if (status === "none") {
        warnings.push(
          toolWarning(
            "Nenhuma interseção válida foi encontrada dentro da faixa informada da bomba.",
          ),
        );
      }
      if (status === "multiple") {
        warnings.push(
          toolWarning(
            "Foram encontradas múltiplas interseções; todas são listadas sem seleção automática de um ponto estável.",
          ),
        );
      }
      return {
        ok: true,
        issues: warnings,
        value: {
          efficiencyPoints: input.efficiencyPointsCanonical,
          evaluationCount,
          geometricHeadMetres: input.geometricHeadMetres,
          intersections,
          iterations,
          pressureHeadMetres,
          pumpPoints: input.pumpPointsCanonical,
          samples,
          staticHeadMetres,
          status,
          transitionSamples,
        },
      };
    } catch (error) {
      return {
        ok: false,
        issues: [
          toolError(
            error instanceof Error && error.message === "evaluation-limit"
              ? "LIMIT_EXCEEDED"
              : "PROCESSING_FAILED",
            error instanceof Error && error.message === "evaluation-limit"
              ? `O limite de ${FLU04_MAX_EVALUATIONS} avaliações hidráulicas foi atingido.`
              : `Não foi possível avaliar o sistema com os dados informados: ${error instanceof Error ? error.message : "falha desconhecida"}.`,
          ),
        ],
      };
    }
  },
  format: (result) => {
    const primary = result.intersections[0];
    const fmt = (value: number, symbol: string) =>
      `${formatEngineeringNumber(value, 5)} ${symbol}`;
    const values = primary
      ? [
          {
            label: "Vazão no ponto",
            text: fmt(primary.flowCubicMetresPerSecond * 3_600, "m³/h"),
          },
          { label: "Carga no ponto", text: fmt(primary.headMetres, "m") },
          { label: "Carga estática", text: fmt(result.staticHeadMetres, "m") },
          {
            label: "Potência hidráulica",
            text: fmt(primary.hydraulicPowerWatts, "W"),
          },
          {
            label: "Eficiência / potência de eixo",
            text:
              primary.efficiency === null || primary.shaftPowerWatts === null
                ? "Não calculada — curva de eficiência ausente ou fora da faixa"
                : `${fmt(primary.efficiency * 100, "%")} / ${fmt(primary.shaftPowerWatts, "W")}`,
          },
        ]
      : [
          { label: "Carga estática", text: fmt(result.staticHeadMetres, "m") },
          {
            label: "Faixa avaliada",
            text: `${fmt(result.pumpPoints[0].flowCubicMetresPerSecond * 3_600, "m³/h")} a ${fmt(result.pumpPoints[result.pumpPoints.length - 1].flowCubicMetresPerSecond * 3_600, "m³/h")}`,
          },
        ];
    return {
      ok: true,
      value: {
        assumptions: [
          "A bomba é interpolada linearmente por trechos e nunca extrapolada fora dos pontos informados.",
          "Cada vazão usa a FLU-03/FLU-02 para recalcular velocidade, Reynolds, fator Darcy, hf e hm.",
          "Diferenças de cota e pressão usam o sinal destino menos sucção: valor positivo exige carga da bomba; negativo auxilia o escoamento.",
          "Eficiência só é usada dentro da faixa Q × η fornecida; potência de eixo não dimensiona motor ou acionamento.",
        ],
        headline:
          result.status === "single"
            ? "Um ponto de operação encontrado"
            : result.status === "multiple"
              ? `${result.intersections.length} pontos de operação encontrados`
              : "Nenhum ponto de operação na faixa da bomba",
        values,
      },
    };
  },
});

export type Flu04Engine = typeof flu04Engine;
