import { NXT_FRAMEWORK_VERSION } from "../../framework/contracts";
import { toolError } from "../../framework/issues";
import { parsePtBrScientificNumber } from "../../framework/parsing";
import { createToolEngine } from "../../framework/pipeline";
import { formatEngineeringNumber } from "../../framework/precision";
import { getMinorLoss } from "../../integrations/fluids/minor-losses";
import {
  getPipeDimension,
  getPipeDimensionsForMaterial,
} from "../../integrations/fluids/pipe-dimensions";
import { toFlu01Canonical } from "../flu-01/units";
import { flu02Engine } from "../flu-02/engine";
import type { Flu02FormState } from "../flu-02/types";
import { FLU03_MAX_ACCESSORIES, FLU03_MAX_COMPARISONS } from "./model";
import type {
  Flu03AccessoryResult,
  Flu03CanonicalResult,
  Flu03FormState,
  Flu03FormattedResult,
  Flu03ResolvedDimension,
} from "./types";

type ParsedAccessory = Flu03AccessoryResult & { readonly id: string };

type Parsed = Omit<Flu03FormState, "accessories"> & {
  readonly accessories: readonly ParsedAccessory[];
  readonly manualInside: number;
  readonly manualOutside: number;
  readonly manualSumKValue: number;
  readonly manualWall: number;
};

type Normalized = Parsed & {
  readonly dimension: Flu03ResolvedDimension;
  readonly sumK: number;
};

function numeric(value: string) {
  const parsed = parsePtBrScientificNumber(value);
  return parsed.ok ? parsed.value.value : Number.NaN;
}

function resolveAccessories(
  rows: Flu03FormState["accessories"],
): readonly ParsedAccessory[] {
  return rows.map((row) => {
    const catalog =
      row.catalogId === "manual" ? undefined : getMinorLoss(row.catalogId);
    const quantity = numeric(row.quantity);
    const unitK = catalog?.k ?? numeric(row.manualK);
    return {
      catalogId: row.catalogId,
      id: row.id,
      label: catalog?.label ?? row.manualLabel.trim(),
      quantity,
      totalK: quantity * unitK,
      unitK,
    };
  });
}

function resolveDimension(input: Parsed): Flu03ResolvedDimension {
  if (input.dimensionMode === "catalog") {
    const catalogEntry = getPipeDimension(input.catalogEntryId);
    return {
      catalogEntry,
      insideDiameterMetres:
        (catalogEntry?.insideDiameterMillimetres ?? Number.NaN) / 1_000,
      mode: "catalog",
      outsideDiameterMetres:
        (catalogEntry?.outsideDiameterMillimetres ?? Number.NaN) / 1_000,
      wallThicknessMetres:
        (catalogEntry?.wallThicknessMillimetres ?? Number.NaN) / 1_000,
    };
  }
  if (input.manualDimensionKind === "inside") {
    return {
      insideDiameterMetres: toFlu01Canonical(
        "length",
        input.manualInside,
        input.manualInsideDiameter.unitId,
      ),
      mode: "manual",
    };
  }
  const outsideDiameterMetres = toFlu01Canonical(
    "length",
    input.manualOutside,
    input.manualOutsideDiameter.unitId,
  );
  const wallThicknessMetres = toFlu01Canonical(
    "length",
    input.manualWall,
    input.manualWallThickness.unitId,
  );
  return {
    insideDiameterMetres: outsideDiameterMetres - 2 * wallThicknessMetres,
    mode: "manual",
    outsideDiameterMetres,
    wallThicknessMetres,
  };
}

function hydraulicState(
  input: Normalized,
  diameterMetres: number,
): Flu02FormState {
  return {
    ...input.hydraulic,
    diameter: { unitId: "m", value: String(diameterMetres) },
    localLossCoefficient: String(input.sumK),
    material: input.material,
  };
}

function formatValue(value: number | null, symbol: string, precision: number) {
  return value === null
    ? "Não determinado no regime transitório"
    : `${formatEngineeringNumber(value, precision)}${symbol ? ` ${symbol}` : ""}`;
}

export const flu03Engine = createToolEngine<
  Flu03FormState,
  Parsed,
  Normalized,
  Flu03CanonicalResult,
  Flu03FormattedResult
>({
  engineVersion: "flu-03.1.0.0",
  frameworkVersion: NXT_FRAMEWORK_VERSION,
  parse: (raw) => ({
    ok: true,
    value: {
      ...raw,
      accessories: resolveAccessories(raw.accessories),
      manualInside: numeric(raw.manualInsideDiameter.value),
      manualOutside: numeric(raw.manualOutsideDiameter.value),
      manualSumKValue: numeric(raw.manualSumK),
      manualWall: numeric(raw.manualWallThickness.value),
    },
  }),
  normalize: (input) => {
    try {
      return {
        ok: true,
        value: {
          ...input,
          dimension: resolveDimension(input),
          sumK:
            input.manualSumKValue +
            input.accessories.reduce(
              (sum, accessory) => sum + accessory.totalK,
              0,
            ),
        },
      };
    } catch {
      return {
        ok: false,
        issues: [toolError("UNSUPPORTED", "Unidade dimensional incompatível.")],
      };
    }
  },
  validate: (input) => {
    if (input.accessories.length > FLU03_MAX_ACCESSORIES) {
      return {
        ok: false,
        issues: [
          toolError(
            "LIMIT_EXCEEDED",
            `Use no máximo ${FLU03_MAX_ACCESSORIES} linhas de acessórios.`,
            "accessories",
          ),
        ],
      };
    }
    if (!Number.isFinite(input.manualSumKValue) || input.manualSumKValue < 0) {
      return {
        ok: false,
        issues: [
          toolError(
            "INPUT_INVALID",
            "A soma K manual deve ser finita e não negativa.",
            "manualSumK",
          ),
        ],
      };
    }
    const invalidAccessory = input.accessories.find(
      (accessory) =>
        !accessory.label ||
        !Number.isInteger(accessory.quantity) ||
        accessory.quantity < 1 ||
        !Number.isFinite(accessory.unitK) ||
        accessory.unitK < 0 ||
        !Number.isFinite(accessory.totalK),
    );
    if (invalidAccessory) {
      return {
        ok: false,
        issues: [
          toolError(
            "INPUT_INVALID",
            "Cada acessório precisa de descrição, quantidade inteira positiva e K finito não negativo.",
            "accessories",
          ),
        ],
      };
    }
    if (!Number.isFinite(input.sumK) || input.sumK < 0 || input.sumK > 1e6) {
      return {
        ok: false,
        issues: [
          toolError(
            "INPUT_INVALID",
            "A soma dos coeficientes K deve ficar entre 0 e 1.000.000.",
            "accessories",
          ),
        ],
      };
    }
    if (
      !Number.isFinite(input.dimension.insideDiameterMetres) ||
      input.dimension.insideDiameterMetres <= 0
    ) {
      return {
        ok: false,
        issues: [
          toolError(
            "INPUT_INVALID",
            "O diâmetro interno deve ser finito e maior que zero. Em OD + parede, verifique se OD > 2t.",
            "insideDiameter",
          ),
        ],
      };
    }
    if (input.dimensionMode === "catalog") {
      const entry = input.dimension.catalogEntry;
      if (!entry || !entry.materialIds.some((id) => id === input.material)) {
        return {
          ok: false,
          issues: [
            toolError(
              "INPUT_INVALID",
              "A dimensão catalogada não é compatível com o material selecionado.",
              "catalogEntryId",
            ),
          ],
        };
      }
      if (
        input.comparisonEntryIds.length > FLU03_MAX_COMPARISONS ||
        input.comparisonEntryIds.some((id) => {
          const candidate = getPipeDimension(id);
          return !candidate || candidate.familyId !== entry.familyId;
        })
      ) {
        return {
          ok: false,
          issues: [
            toolError(
              "INPUT_INVALID",
              "Compare no máximo três dimensões da mesma família catalogada.",
              "comparisonEntryIds",
            ),
          ],
        };
      }
    }
    return { ok: true, value: input };
  },
  process: async (input) => {
    const hydraulic = await flu02Engine.run(
      hydraulicState(input, input.dimension.insideDiameterMetres),
    );
    if (!hydraulic.ok) return { ok: false, issues: hydraulic.issues };

    const comparisons = [];
    if (input.dimensionMode === "catalog") {
      const family = input.dimension.catalogEntry?.familyId;
      const candidates = getPipeDimensionsForMaterial(input.material).filter(
        (entry) =>
          entry.familyId === family &&
          input.comparisonEntryIds.includes(entry.id) &&
          entry.id !== input.catalogEntryId,
      );
      for (const candidate of candidates) {
        const execution = await flu02Engine.run(
          hydraulicState(input, candidate.insideDiameterMillimetres / 1_000),
        );
        if (!execution.ok) return { ok: false, issues: execution.issues };
        comparisons.push({
          dimension: candidate,
          hydraulic: execution.canonical,
        });
      }
    }

    return {
      ok: true,
      value: {
        accessories: input.accessories.map((item) => ({
          catalogId: item.catalogId,
          label: item.label,
          quantity: item.quantity,
          totalK: item.totalK,
          unitK: item.unitK,
        })),
        comparisons,
        dimension: input.dimension,
        hydraulic: hydraulic.canonical,
        manualSumK: input.manualSumKValue,
        material: input.material,
        segment: {
          densityKilogramsPerCubicMetre:
            hydraulic.canonical.densityKilogramsPerCubicMetre,
          dynamicViscosityPascalSeconds:
            hydraulic.canonical.dynamicViscosityPascalSeconds,
          flowCubicMetresPerSecond:
            hydraulic.canonical.flowCubicMetresPerSecond,
          insideDiameterMetres: input.dimension.insideDiameterMetres,
          lengthMetres: hydraulic.canonical.lengthMetres,
          roughnessMetres: hydraulic.canonical.roughnessMetres,
          sumK: input.sumK,
        },
        sumK: input.sumK,
      },
      issues: hydraulic.warnings,
    };
  },
  format: (result) => {
    const precision = result.hydraulic.precision;
    const regimeLabel = {
      laminar: "Laminar",
      transition: "Transição",
      turbulent: "Turbulento",
    }[result.hydraulic.regime];
    return {
      ok: true,
      value: {
        assumptions: [
          "DN e NPS são designações nominais; o solver recebeu o diâmetro interno exibido.",
          "Fator de atrito é Darcy. Acessórios alteram somente ΣK e a perda localizada, não a perda distribuída.",
          "Dimensões e coeficientes são referências auditáveis, sujeitas às tolerâncias e condições da fonte.",
        ],
        primary: {
          label: "Perda de carga total",
          text: formatValue(
            result.hydraulic.totalHeadLossMetres,
            "m",
            precision,
          ),
        },
        values: [
          {
            label: "Diâmetro interno hidráulico",
            text: formatValue(
              result.dimension.insideDiameterMetres * 1_000,
              "mm",
              precision,
            ),
          },
          {
            label: "Vazão volumétrica",
            text: formatValue(
              result.hydraulic.flowCubicMetresPerSecond,
              "m³/s",
              precision,
            ),
          },
          {
            label: "Velocidade média",
            text: formatValue(
              result.hydraulic.velocityMetresPerSecond,
              "m/s",
              precision,
            ),
          },
          {
            label: "Reynolds / regime",
            text: `${formatEngineeringNumber(result.hydraulic.reynoldsNumber, precision)} — ${regimeLabel}`,
          },
          {
            label: "Fator de atrito Darcy",
            text: formatValue(
              result.hydraulic.frictionFactorDarcy,
              "",
              precision,
            ),
          },
          {
            label: "Rugosidade absoluta ε",
            text: formatValue(result.hydraulic.roughnessMetres, "m", precision),
          },
          {
            label: "Rugosidade relativa ε/D",
            text: formatValue(
              result.hydraulic.relativeRoughness,
              "",
              precision,
            ),
          },
          {
            label: "Perda distribuída h_f",
            text: formatValue(
              result.hydraulic.distributedHeadLossMetres,
              "m",
              precision,
            ),
          },
          {
            label: `Perda localizada h_m — ΣK ${formatEngineeringNumber(result.sumK, precision)}`,
            text: formatValue(
              result.hydraulic.localHeadLossMetres,
              "m",
              precision,
            ),
          },
          {
            label: "Queda de pressão equivalente",
            text: formatValue(
              result.hydraulic.pressureDropPascals,
              "Pa",
              precision,
            ),
          },
        ],
      },
    };
  },
});

export type Flu03Engine = typeof flu03Engine;
