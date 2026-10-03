"use client";

import { useCallback, useState } from "react";

import { Button } from "@/components/ui/Button";
import { copyText } from "@/modules/tools/framework/actions";
import type { ToolIssue } from "@/modules/tools/framework/contracts";
import { ToolActionBar } from "@/modules/tools/framework/ui/ToolActionBar";
import { ToolFrameworkShell } from "@/modules/tools/framework/ui/ToolFrameworkShell";
import {
  BooleanToolInput,
  SelectToolInput,
  TextToolInput,
  UnitSelectToolInput,
} from "@/modules/tools/framework/ui/ToolInputs";
import { useNxtLocalState } from "@/modules/tools/framework/useNxtLocalState";

import {
  FLUID_CATALOG_VERSION,
  fluidPropertiesCatalog,
  getFluidProperties,
} from "../../integrations/fluids/fluid-properties";
import {
  MINOR_LOSS_CATALOG_VERSION,
  getMinorLoss,
  minorLossCatalog,
} from "../../integrations/fluids/minor-losses";
import {
  PIPE_DIMENSION_CATALOG_VERSION,
  getPipeDimension,
  getPipeDimensionsForMaterial,
} from "../../integrations/fluids/pipe-dimensions";
import {
  PIPE_MATERIAL_CATALOG_VERSION,
  pipeMaterialCatalog,
} from "../../integrations/fluids/pipe-materials";
import { flu01Units, type Flu01Quantity } from "../flu-01/units";
import { flu02ViscosityUnits } from "../flu-02/units";
import { loadFlu03Engine } from "./load";
import {
  FLU03_MAX_ACCESSORIES,
  FLU03_MAX_COMPARISONS,
  createFlu03Accessory,
  freshDefaultFlu03State,
  withFlu03FluidPreset,
  withFlu03Material,
} from "./model";
import { PipeSystemDiagram } from "./PipeSystemDiagram";
import type {
  Flu03AccessoryRow,
  Flu03CanonicalResult,
  Flu03FormState,
  Flu03FormattedResult,
} from "./types";

type RawValue = { readonly unitId: string; readonly value: string };

const catalogMaterials = [
  "pvc",
  "hdpe",
  "carbon-steel",
  "galvanized-steel",
] as const;

const precisionOptions = Array.from({ length: 9 }, (_, value) => ({
  label: `${value} ${value === 1 ? "casa" : "casas"}`,
  value: String(value),
}));

function unitOptions(quantity: Flu01Quantity) {
  return flu01Units[quantity].map((unit) => ({
    label: `${unit.label} (${unit.symbol})`,
    value: unit.id,
  }));
}

function ValueWithUnit({
  help,
  id,
  label,
  onChange,
  quantity,
  value,
}: {
  help?: string;
  id: string;
  label: string;
  onChange: (value: RawValue) => void;
  quantity: Flu01Quantity;
  value: RawValue;
}) {
  return (
    <div className="space-y-4">
      <TextToolInput
        autoComplete="off"
        help={help}
        id={id}
        inputMode="decimal"
        label={label}
        onValueChange={(next) => onChange({ ...value, value: next })}
        value={value.value}
      />
      <UnitSelectToolInput
        id={`${id}-unit`}
        label={`Unidade de ${label}`}
        onValueChange={(unitId) => onChange({ ...value, unitId })}
        options={unitOptions(quantity)}
        value={value.unitId}
      />
    </div>
  );
}

export function Flu03Tool() {
  const { recordRecent } = useNxtLocalState();
  const [formState, setFormState] = useState<Flu03FormState>(
    freshDefaultFlu03State,
  );
  const [executionState, setExecutionState] = useState<
    "error" | "idle" | "processing" | "success"
  >("idle");
  const [errors, setErrors] = useState<readonly ToolIssue[]>([]);
  const [warnings, setWarnings] = useState<readonly ToolIssue[]>([]);
  const [notice, setNotice] = useState("");
  const [result, setResult] = useState<{
    canonical: Flu03CanonicalResult;
    formatted: Flu03FormattedResult;
  }>();

  const execute = useCallback(
    async (state: Flu03FormState) => {
      setExecutionState("processing");
      setErrors([]);
      setWarnings([]);
      setNotice("");
      const engine = await loadFlu03Engine();
      const execution = await engine.run(state);
      if (!execution.ok) {
        setResult(undefined);
        setErrors(execution.issues);
        setExecutionState("error");
        return;
      }
      setResult({
        canonical: execution.canonical,
        formatted: execution.formatted,
      });
      setWarnings(execution.warnings);
      setExecutionState("success");
      recordRecent("tubulacoes-diametros-acessorios");
    },
    [recordRecent],
  );

  function edit(next: Flu03FormState) {
    setFormState(next);
    setResult(undefined);
    setErrors([]);
    setWarnings([]);
    setNotice("");
    setExecutionState("idle");
  }

  function editHydraulic(change: Partial<Flu03FormState["hydraulic"]>) {
    edit({
      ...formState,
      hydraulic: { ...formState.hydraulic, ...change },
    });
  }

  function updateAccessory(id: string, change: Partial<Flu03AccessoryRow>) {
    edit({
      ...formState,
      accessories: formState.accessories.map((row) =>
        row.id === id ? { ...row, ...change } : row,
      ),
    });
  }

  function clear() {
    const next = freshDefaultFlu03State();
    edit({
      ...next,
      accessories: [],
      hydraulic: {
        ...next.hydraulic,
        flow: { ...next.hydraulic.flow, value: "" },
        length: { ...next.hydraulic.length, value: "" },
        velocity: { ...next.hydraulic.velocity, value: "" },
      },
      manualInsideDiameter: { ...next.manualInsideDiameter, value: "" },
      manualOutsideDiameter: { ...next.manualOutsideDiameter, value: "" },
      manualWallThickness: { ...next.manualWallThickness, value: "" },
    });
  }

  async function copyResult() {
    if (!result) return;
    const copied = await copyText(
      { writeText: (value) => navigator.clipboard.writeText(value) },
      [
        `${result.formatted.primary.label}: ${result.formatted.primary.text}`,
        ...result.formatted.values.map(
          (value) => `${value.label}: ${value.text}`,
        ),
      ].join(" | "),
    );
    setNotice(copied.ok ? "Resultados copiados." : copied.issues[0].message);
  }

  const selectedEntry = getPipeDimension(formState.catalogEntryId);
  const dimensionCandidates = getPipeDimensionsForMaterial(formState.material);
  const comparisonCandidates = selectedEntry
    ? dimensionCandidates.filter(
        (entry) =>
          entry.familyId === selectedEntry.familyId &&
          entry.id !== selectedEntry.id,
      )
    : [];

  return (
    <ToolFrameworkShell
      actions={
        <ToolActionBar
          disabled={executionState === "processing"}
          onClear={clear}
          onCopy={result ? copyResult : undefined}
          onReset={() => edit(freshDefaultFlu03State())}
          showExport={false}
        />
      }
      errors={errors}
      help={<Flu03Help />}
      result={result ? <Flu03Result result={result} /> : undefined}
      state={executionState}
      title="Tubulações, diâmetros e acessórios"
      warnings={warnings}
    >
      <form
        className="space-y-8"
        onSubmit={(event) => {
          event.preventDefault();
          void execute(formState);
        }}
      >
        <section className="space-y-5" aria-labelledby="flu03-pipe-title">
          <h3
            className="text-lg font-bold text-content-primary"
            id="flu03-pipe-title"
          >
            1. Tubulação e dimensões
          </h3>
          <div className="grid gap-5 sm:grid-cols-2">
            <SelectToolInput
              id="flu03-dimension-mode"
              label="Origem das dimensões"
              onValueChange={(dimensionMode) => {
                if (
                  dimensionMode === "catalog" &&
                  !catalogMaterials.includes(formState.material as never)
                ) {
                  edit({
                    ...withFlu03Material(formState, "pvc"),
                    dimensionMode: "catalog",
                  });
                  return;
                }
                edit({
                  ...formState,
                  comparisonEntryIds: [],
                  dimensionMode:
                    dimensionMode as Flu03FormState["dimensionMode"],
                });
              }}
              options={[
                { label: "Catálogo dimensional auditável", value: "catalog" },
                { label: "Dimensões informadas manualmente", value: "manual" },
              ]}
              value={formState.dimensionMode}
            />
            <SelectToolInput
              help={
                formState.dimensionMode === "catalog"
                  ? "O catálogo inicial contém somente famílias com fonte dimensional primária selecionada."
                  : "No modo manual, outros materiais exigem rugosidade informada quando não há referência genérica."
              }
              id="flu03-material"
              label="Material"
              onValueChange={(material) =>
                edit(
                  withFlu03Material(
                    formState,
                    material as Flu03FormState["material"],
                  ),
                )
              }
              options={(formState.dimensionMode === "catalog"
                ? pipeMaterialCatalog.filter((material) =>
                    catalogMaterials.includes(material.id as never),
                  )
                : pipeMaterialCatalog
              ).map((material) => ({
                label: material.label,
                value: material.id,
              }))}
              value={formState.material}
            />
          </div>

          {formState.dimensionMode === "catalog" ? (
            <div className="space-y-5">
              <SelectToolInput
                help="A designação nominal e a série selecionam OD e parede; o solver usa exclusivamente o ID exibido."
                id="flu03-catalog-entry"
                label="Família, nominal e série"
                onValueChange={(catalogEntryId) =>
                  edit({
                    ...formState,
                    catalogEntryId,
                    comparisonEntryIds: [],
                  })
                }
                options={dimensionCandidates.map((entry) => ({
                  label: `${entry.familyLabel} — ${entry.nominalLabel} — ${entry.seriesLabel}`,
                  value: entry.id,
                }))}
                value={formState.catalogEntryId}
              />
              {selectedEntry ? (
                <DimensionSummary entry={selectedEntry} />
              ) : null}
              <fieldset className="space-y-3">
                <legend className="text-sm font-semibold text-content-primary">
                  Comparar até {FLU03_MAX_COMPARISONS} alternativas da mesma
                  família
                </legend>
                <div className="grid gap-2 sm:grid-cols-2">
                  {comparisonCandidates.map((entry) => {
                    const checked = formState.comparisonEntryIds.includes(
                      entry.id,
                    );
                    return (
                      <BooleanToolInput
                        checked={checked}
                        disabled={
                          !checked &&
                          formState.comparisonEntryIds.length >=
                            FLU03_MAX_COMPARISONS
                        }
                        id={`flu03-compare-${entry.id}`}
                        key={entry.id}
                        label={`${entry.nominalLabel} — ${entry.seriesLabel} — ID ${entry.insideDiameterMillimetres.toLocaleString("pt-BR", { maximumFractionDigits: 2 })} mm`}
                        onCheckedChange={(next) =>
                          edit({
                            ...formState,
                            comparisonEntryIds: next
                              ? [...formState.comparisonEntryIds, entry.id]
                              : formState.comparisonEntryIds.filter(
                                  (id) => id !== entry.id,
                                ),
                          })
                        }
                      />
                    );
                  })}
                </div>
                <p className="text-sm text-content-secondary">
                  A tabela compara resultados sem classificar automaticamente
                  uma seção como “melhor”.
                </p>
              </fieldset>
            </div>
          ) : (
            <div className="space-y-5">
              <SelectToolInput
                id="flu03-manual-kind"
                label="Geometria manual"
                onValueChange={(manualDimensionKind) =>
                  edit({
                    ...formState,
                    manualDimensionKind:
                      manualDimensionKind as Flu03FormState["manualDimensionKind"],
                  })
                }
                options={[
                  {
                    label: "OD externo + espessura de parede",
                    value: "outside-wall",
                  },
                  { label: "Diâmetro interno direto", value: "inside" },
                ]}
                value={formState.manualDimensionKind}
              />
              {formState.manualDimensionKind === "inside" ? (
                <ValueWithUnit
                  help="Informe o diâmetro interno/hidráulico medido ou documentado."
                  id="flu03-manual-id"
                  label="Diâmetro interno"
                  onChange={(manualInsideDiameter) =>
                    edit({ ...formState, manualInsideDiameter })
                  }
                  quantity="length"
                  value={formState.manualInsideDiameter}
                />
              ) : (
                <div className="grid gap-5 sm:grid-cols-2">
                  <ValueWithUnit
                    id="flu03-manual-od"
                    label="Diâmetro externo (OD)"
                    onChange={(manualOutsideDiameter) =>
                      edit({ ...formState, manualOutsideDiameter })
                    }
                    quantity="length"
                    value={formState.manualOutsideDiameter}
                  />
                  <ValueWithUnit
                    help="A validação exige OD > 2t. O diâmetro interno é ID = OD − 2t."
                    id="flu03-manual-wall"
                    label="Espessura de parede (t)"
                    onChange={(manualWallThickness) =>
                      edit({ ...formState, manualWallThickness })
                    }
                    quantity="length"
                    value={formState.manualWallThickness}
                  />
                </div>
              )}
            </div>
          )}
        </section>

        <HydraulicFields
          onEdit={edit}
          onEditHydraulic={editHydraulic}
          state={formState}
        />

        <AccessoryFields
          manualSumK={formState.manualSumK}
          onAdd={() =>
            edit({
              ...formState,
              accessories: [...formState.accessories, createFlu03Accessory()],
            })
          }
          onRemove={(id) =>
            edit({
              ...formState,
              accessories: formState.accessories.filter((row) => row.id !== id),
            })
          }
          onUpdate={updateAccessory}
          onUpdateManualSumK={(manualSumK) =>
            edit({ ...formState, manualSumK })
          }
          rows={formState.accessories}
        />

        <PipeSystemDiagram
          insideDiameterMillimetres={selectedEntry?.insideDiameterMillimetres}
          sumK={undefined}
        />

        <div className="space-y-3">
          <Button disabled={executionState === "processing"} type="submit">
            {executionState === "processing"
              ? "Calculando…"
              : "Calcular trecho"}
          </Button>
          <p
            aria-live="polite"
            className="min-h-5 text-sm font-medium text-content-secondary"
          >
            {notice}
          </p>
        </div>
      </form>
    </ToolFrameworkShell>
  );
}

function DimensionSummary({
  entry,
}: {
  entry: NonNullable<ReturnType<typeof getPipeDimension>>;
}) {
  return (
    <div className="rounded-xl border border-cyan-200 bg-cyan-50 p-5 text-sm">
      <dl className="grid gap-4 sm:grid-cols-3">
        <div>
          <dt className="text-content-secondary">Diâmetro externo (OD)</dt>
          <dd className="mt-1 font-bold text-content-primary">
            {entry.outsideDiameterMillimetres.toLocaleString("pt-BR", {
              maximumFractionDigits: 3,
            })}{" "}
            mm
          </dd>
        </div>
        <div>
          <dt className="text-content-secondary">Parede (t)</dt>
          <dd className="mt-1 font-bold text-content-primary">
            {entry.wallThicknessMillimetres.toLocaleString("pt-BR", {
              maximumFractionDigits: 3,
            })}{" "}
            mm
          </dd>
        </div>
        <div>
          <dt className="text-content-secondary">Diâmetro interno (ID)</dt>
          <dd className="mt-1 font-bold text-content-primary">
            {entry.insideDiameterMillimetres.toLocaleString("pt-BR", {
              maximumFractionDigits: 3,
            })}{" "}
            mm
          </dd>
        </div>
      </dl>
      <p className="mt-4 text-content-secondary">{entry.insideDiameterNote}</p>
      <p className="mt-2 text-content-secondary">
        {entry.standardLabel} · {entry.sourceEdition} ·{" "}
        <a
          className="font-semibold text-brand-700 underline"
          href={entry.sourceUrl}
          rel="noreferrer"
          target="_blank"
        >
          {entry.sourceLabel}
        </a>
      </p>
    </div>
  );
}

function HydraulicFields({
  onEdit,
  onEditHydraulic,
  state,
}: {
  onEdit: (state: Flu03FormState) => void;
  onEditHydraulic: (change: Partial<Flu03FormState["hydraulic"]>) => void;
  state: Flu03FormState;
}) {
  const hydraulic = state.hydraulic;
  const selectedFluid =
    hydraulic.fluidPreset === "custom"
      ? undefined
      : getFluidProperties(hydraulic.fluidPreset);
  return (
    <section className="space-y-5" aria-labelledby="flu03-flow-title">
      <h3
        className="text-lg font-bold text-content-primary"
        id="flu03-flow-title"
      >
        2. Fluido e escoamento
      </h3>
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectToolInput
          help="Presets são pontos documentados; não há interpolação térmica."
          id="flu03-fluid"
          label="Fluido"
          onValueChange={(preset) =>
            onEdit(
              withFlu03FluidPreset(
                state,
                preset as Flu03FormState["hydraulic"]["fluidPreset"],
              ),
            )
          }
          options={[
            ...fluidPropertiesCatalog.map((fluid) => ({
              label: `${fluid.name} — referência ${fluid.densityKilogramsPerCubicMetre.referenceTemperatureCelsius} °C`,
              value: fluid.id,
            })),
            { label: "Personalizado", value: "custom" },
          ]}
          value={hydraulic.fluidPreset}
        />
        <SelectToolInput
          id="flu03-flow-input"
          label="Grandeza de escoamento informada"
          onValueChange={(flowInput) =>
            onEditHydraulic({
              flowInput: flowInput as Flu03FormState["hydraulic"]["flowInput"],
            })
          }
          options={[
            { label: "Vazão volumétrica (Q)", value: "flow" },
            { label: "Velocidade média (v)", value: "velocity" },
          ]}
          value={hydraulic.flowInput}
        />
      </div>
      {selectedFluid ? (
        <div className="rounded-lg border border-cyan-200 bg-cyan-50 p-4 text-sm text-content-secondary">
          <p className="font-semibold text-content-primary">
            {selectedFluid.name}: ρ ={" "}
            {selectedFluid.densityKilogramsPerCubicMetre.value} kg/m³; μ ={" "}
            {selectedFluid.dynamicViscosityPascalSeconds?.value ??
              "não disponível"}{" "}
            Pa·s.
          </p>
          <p className="mt-2">{selectedFluid.limitations}</p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          <ValueWithUnit
            id="flu03-density"
            label="Massa específica (ρ)"
            onChange={(density) => onEditHydraulic({ density })}
            quantity="density"
            value={hydraulic.density}
          />
          <div className="space-y-4">
            <TextToolInput
              id="flu03-dynamic-viscosity"
              inputMode="decimal"
              label="Viscosidade dinâmica (μ)"
              onValueChange={(value) =>
                onEditHydraulic({
                  dynamicViscosity: {
                    ...hydraulic.dynamicViscosity,
                    value,
                  },
                  viscosityKind: "dynamic",
                })
              }
              value={hydraulic.dynamicViscosity.value}
            />
            <UnitSelectToolInput
              id="flu03-dynamic-viscosity-unit"
              label="Unidade de viscosidade dinâmica"
              onValueChange={(unitId) =>
                onEditHydraulic({
                  dynamicViscosity: {
                    ...hydraulic.dynamicViscosity,
                    unitId,
                  },
                })
              }
              options={flu02ViscosityUnits["dynamic-viscosity"].map((unit) => ({
                label: `${unit.label} (${unit.symbol})`,
                value: unit.id,
              }))}
              value={hydraulic.dynamicViscosity.unitId}
            />
          </div>
        </div>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        {hydraulic.flowInput === "flow" ? (
          <ValueWithUnit
            id="flu03-flow"
            label="Vazão volumétrica (Q)"
            onChange={(flow) => onEditHydraulic({ flow })}
            quantity="flow"
            value={hydraulic.flow}
          />
        ) : (
          <ValueWithUnit
            id="flu03-velocity"
            label="Velocidade média (v)"
            onChange={(velocity) => onEditHydraulic({ velocity })}
            quantity="velocity"
            value={hydraulic.velocity}
          />
        )}
        <ValueWithUnit
          id="flu03-length"
          label="Comprimento do trecho (L)"
          onChange={(length) => onEditHydraulic({ length })}
          quantity="length"
          value={hydraulic.length}
        />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <ValueWithUnit
          help="Valor explícito enviado à engine FLU-02. Ajuste quando a condição real divergir da referência genérica do material."
          id="flu03-roughness"
          label="Rugosidade absoluta (ε)"
          onChange={(roughness) => onEditHydraulic({ roughness })}
          quantity="length"
          value={hydraulic.roughness}
        />
        <SelectToolInput
          id="flu03-precision"
          label="Precisão de apresentação"
          onValueChange={(precision) =>
            onEditHydraulic({ precision: Number(precision) })
          }
          options={precisionOptions}
          value={String(hydraulic.precision)}
        />
      </div>
    </section>
  );
}

function AccessoryFields({
  manualSumK,
  onAdd,
  onRemove,
  onUpdate,
  onUpdateManualSumK,
  rows,
}: {
  manualSumK: string;
  onAdd: () => void;
  onRemove: (id: string) => void;
  onUpdate: (id: string, change: Partial<Flu03AccessoryRow>) => void;
  onUpdateManualSumK: (value: string) => void;
  rows: readonly Flu03AccessoryRow[];
}) {
  return (
    <section className="space-y-5" aria-labelledby="flu03-accessories-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3
            className="text-lg font-bold text-content-primary"
            id="flu03-accessories-title"
          >
            3. Acessórios e perdas localizadas
          </h3>
          <p className="mt-1 text-sm text-content-secondary">
            K catalogado só é usado na condição explicitamente descrita.
            Reduções, expansões e válvulas sem condição documentada exigem K
            manual.
          </p>
        </div>
        <Button
          disabled={rows.length >= FLU03_MAX_ACCESSORIES}
          onClick={onAdd}
          size="sm"
          variant="outline"
        >
          Adicionar acessório
        </Button>
      </div>
      <TextToolInput
        help="Opcional: soma K adicional já documentada para o trecho. Não duplique aqui acessórios listados abaixo."
        id="flu03-manual-sum-k"
        inputMode="decimal"
        label="ΣK manual adicional"
        onValueChange={onUpdateManualSumK}
        value={manualSumK}
      />
      {rows.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-300 p-4 text-sm text-content-secondary">
          Nenhum acessório: ΣK = 0. Adicione uma linha para calcular perdas
          localizadas.
        </p>
      ) : (
        <div className="space-y-4">
          {rows.map((row, index) => {
            const catalog =
              row.catalogId === "manual"
                ? undefined
                : getMinorLoss(row.catalogId);
            return (
              <fieldset
                className="rounded-xl border border-slate-200 p-4"
                key={row.id}
              >
                <legend className="px-2 text-sm font-semibold text-content-primary">
                  Acessório {index + 1}
                </legend>
                <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(8rem,0.7fr)_auto]">
                  <SelectToolInput
                    id={`flu03-accessory-${row.id}`}
                    label="Tipo e condição"
                    onValueChange={(catalogId) =>
                      onUpdate(row.id, { catalogId })
                    }
                    options={[
                      ...minorLossCatalog.map((entry) => ({
                        label: `${entry.label} — K ${entry.k}`,
                        value: entry.id,
                      })),
                      {
                        label: "K manual documentado pelo usuário",
                        value: "manual",
                      },
                    ]}
                    value={row.catalogId}
                  />
                  <TextToolInput
                    id={`flu03-accessory-quantity-${row.id}`}
                    inputMode="numeric"
                    label="Quantidade"
                    onValueChange={(quantity) => onUpdate(row.id, { quantity })}
                    value={row.quantity}
                  />
                  <Button
                    aria-label={`Remover acessório ${index + 1}`}
                    className="self-end"
                    onClick={() => onRemove(row.id)}
                    size="sm"
                    variant="outline"
                  >
                    Remover
                  </Button>
                </div>
                {row.catalogId === "manual" ? (
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <TextToolInput
                      id={`flu03-accessory-label-${row.id}`}
                      label="Descrição/condição"
                      onValueChange={(manualLabel) =>
                        onUpdate(row.id, { manualLabel })
                      }
                      value={row.manualLabel}
                    />
                    <TextToolInput
                      help="Informe o coeficiente da fonte ou condição do seu projeto."
                      id={`flu03-accessory-k-${row.id}`}
                      inputMode="decimal"
                      label="K unitário"
                      onValueChange={(manualK) => onUpdate(row.id, { manualK })}
                      value={row.manualK}
                    />
                  </div>
                ) : catalog ? (
                  <p className="mt-3 text-sm text-content-secondary">
                    Condição da fonte: {catalog.sourceCondition}. Quantidade × K
                    unitário é somado a ΣK.
                  </p>
                ) : null}
              </fieldset>
            );
          })}
        </div>
      )}
    </section>
  );
}

function Flu03Result({
  result,
}: {
  result: { canonical: Flu03CanonicalResult; formatted: Flu03FormattedResult };
}) {
  const entry = result.canonical.dimension.catalogEntry;
  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-cyan-200 bg-cyan-50 p-5">
        <p className="text-sm text-content-secondary">
          {result.formatted.primary.label}
        </p>
        <p className="mt-1 break-words text-2xl font-bold text-content-primary">
          {result.formatted.primary.text}
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {result.formatted.values.map((value) => (
          <div
            className="rounded-xl border border-slate-200 bg-white p-4"
            key={value.label}
          >
            <p className="text-sm text-content-secondary">{value.label}</p>
            <p className="mt-1 break-words text-lg font-bold text-content-primary">
              {value.text}
            </p>
          </div>
        ))}
      </div>
      <PipeSystemDiagram
        accessoryLabels={result.canonical.accessories.map(
          (item) => `${item.quantity}× ${item.label}`,
        )}
        insideDiameterMillimetres={
          result.canonical.dimension.insideDiameterMetres * 1_000
        }
        sumK={result.canonical.sumK}
      />
      {entry ? <DimensionSummary entry={entry} /> : null}
      {result.canonical.accessories.length > 0 ? (
        <div
          aria-label="Tabela rolável de coeficientes de perdas localizadas"
          className="overflow-x-auto rounded-xl border border-slate-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
          role="region"
          tabIndex={0}
        >
          <table className="min-w-[38rem] border-collapse text-left text-sm">
            <caption className="sr-only">
              Coeficientes de perdas localizadas utilizados
            </caption>
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3" scope="col">
                  Acessório/condição
                </th>
                <th className="px-4 py-3" scope="col">
                  Quantidade
                </th>
                <th className="px-4 py-3" scope="col">
                  K unitário
                </th>
                <th className="px-4 py-3" scope="col">
                  K total
                </th>
              </tr>
            </thead>
            <tbody>
              {result.canonical.accessories.map((item, index) => (
                <tr
                  className="border-t border-slate-200"
                  key={`${item.catalogId}-${index}`}
                >
                  <th className="px-4 py-3 font-semibold" scope="row">
                    {item.label}
                  </th>
                  <td className="px-4 py-3">{item.quantity}</td>
                  <td className="px-4 py-3">
                    {item.unitK.toLocaleString("pt-BR")}
                  </td>
                  <td className="px-4 py-3">
                    {item.totalK.toLocaleString("pt-BR")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      {result.canonical.comparisons.length > 0 ? (
        <div className="space-y-3">
          <h3 className="font-bold text-content-primary">
            Comparação sem ranking automático
          </h3>
          <div
            aria-label="Tabela rolável de comparação hidráulica"
            className="overflow-x-auto rounded-xl border border-slate-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
            role="region"
            tabIndex={0}
          >
            <table className="min-w-[48rem] border-collapse text-left text-sm">
              <caption className="sr-only">
                Comparação hidráulica de dimensões da mesma família
              </caption>
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3" scope="col">
                    Alternativa
                  </th>
                  <th className="px-4 py-3" scope="col">
                    ID
                  </th>
                  <th className="px-4 py-3" scope="col">
                    v
                  </th>
                  <th className="px-4 py-3" scope="col">
                    Re
                  </th>
                  <th className="px-4 py-3" scope="col">
                    h_f
                  </th>
                  <th className="px-4 py-3" scope="col">
                    h_m
                  </th>
                  <th className="px-4 py-3" scope="col">
                    h_total
                  </th>
                </tr>
              </thead>
              <tbody>
                {result.canonical.comparisons.map(
                  ({ dimension, hydraulic }) => (
                    <tr
                      className="border-t border-slate-200"
                      key={dimension.id}
                    >
                      <th className="px-4 py-3 font-semibold" scope="row">
                        {dimension.nominalLabel} — {dimension.seriesLabel}
                      </th>
                      <td className="px-4 py-3">
                        {dimension.insideDiameterMillimetres.toLocaleString(
                          "pt-BR",
                          { maximumFractionDigits: 3 },
                        )}{" "}
                        mm
                      </td>
                      <td className="px-4 py-3">
                        {hydraulic.velocityMetresPerSecond.toLocaleString(
                          "pt-BR",
                          { maximumFractionDigits: 4 },
                        )}{" "}
                        m/s
                      </td>
                      <td className="px-4 py-3">
                        {hydraulic.reynoldsNumber.toLocaleString("pt-BR", {
                          maximumFractionDigits: 2,
                        })}
                      </td>
                      <td className="px-4 py-3">
                        {hydraulic.distributedHeadLossMetres?.toLocaleString(
                          "pt-BR",
                          { maximumFractionDigits: 4 },
                        ) ?? "—"}{" "}
                        m
                      </td>
                      <td className="px-4 py-3">
                        {hydraulic.localHeadLossMetres.toLocaleString("pt-BR", {
                          maximumFractionDigits: 4,
                        })}{" "}
                        m
                      </td>
                      <td className="px-4 py-3">
                        {hydraulic.totalHeadLossMetres?.toLocaleString(
                          "pt-BR",
                          { maximumFractionDigits: 4 },
                        ) ?? "—"}{" "}
                        m
                      </td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
      <ul className="list-disc space-y-1 rounded-lg bg-slate-50 p-5 pl-10 text-sm text-content-secondary">
        {result.formatted.assumptions.map((assumption) => (
          <li key={assumption}>{assumption}</li>
        ))}
      </ul>
    </div>
  );
}

function Flu03Help() {
  return (
    <div className="space-y-6">
      <section>
        <h2 className="font-bold text-content-primary">
          Designações e geometria
        </h2>
        <p className="mt-3">
          DN e NPS são designações nominais. Schedule, SDR/DR, classe e série
          descrevem famílias dimensionais, mas não são diâmetros internos. O
          cálculo hidráulico sempre recebe o ID documentado ou calculado e
          exibido pela ferramenta. No modo manual, ID = OD − 2t.
        </p>
      </section>
      <section>
        <h2 className="font-bold text-content-primary">
          Catálogos versionados
        </h2>
        <p className="mt-3">
          Dimensões v{PIPE_DIMENSION_CATALOG_VERSION}; materiais/rugosidade v
          {PIPE_MATERIAL_CATALOG_VERSION}; fluidos v{FLUID_CATALOG_VERSION};
          perdas localizadas v{MINOR_LOSS_CATALOG_VERSION}. PVC Sch 40, aço ASTM
          A53 Sch 40/80 e HDPE PE4710 IPS DR 11/13,5 compõem o recorte inicial.
          PPR, cobre, aço inoxidável e ferro dúctil foram avaliados e adiados
          até a seleção de uma tabela dimensional primária específica.
        </p>
      </section>
      <section>
        <h2 className="font-bold text-content-primary">Acessórios e K</h2>
        <p className="mt-3">
          O catálogo reproduz apenas os treze coeficientes selecionados da
          tabela 3.3 do EPANET 2.2, sempre com a condição visível. Válvula
          esfera, redutor, expansão e qualquer geometria não documentada entram
          somente por K manual. Comprimento equivalente foi adiado para não
          misturar métodos e hipóteses.
        </p>
      </section>
      <section>
        <h2 className="font-bold text-content-primary">Integração FLU-01/02</h2>
        <p className="mt-3">
          Unidades, propriedades e continuidade usam contratos FLU-01. Reynolds,
          regime, fator de atrito Darcy, rugosidade e perdas são calculados pela
          engine FLU-02 existente. FLU-03 apenas resolve dimensões e ΣK antes de
          chamar esse solver.
        </p>
      </section>
      <section>
        <h2 className="font-bold text-content-primary">
          Limitações e segurança
        </h2>
        <p className="mt-3">
          <strong>
            A presença de um material no catálogo dimensional não significa que
            ele seja adequado ao fluido, temperatura ou pressão informados.
          </strong>{" "}
          PN, classe, Schedule e DR exibidos não certificam pressão admissível,
          temperatura, compatibilidade química, idade, corrosão ou adequação do
          produto. A ferramenta calcula dimensões hidráulicas e perdas com os
          dados selecionados. Não verifica compatibilidade química, pressão
          admissível, temperatura de serviço, golpe de aríete, cavitação ou
          conformidade completa da instalação. Não substitui catálogo vigente do
          fabricante, norma, projeto ou responsabilidade profissional.
        </p>
      </section>
      <section>
        <h2 className="font-bold text-content-primary">
          Referências primárias
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>
            <a
              className="font-semibold text-brand-700 underline"
              href="https://www.charlottepipe.com/uploads/documents/technical/TM-PL.pdf"
              rel="noreferrer"
              target="_blank"
            >
              Charlotte Pipe — PVC Schedule 40 ASTM D1785
            </a>
          </li>
          <li>
            <a
              className="font-semibold text-brand-700 underline"
              href="https://www.wheatland.com/wp-content/uploads/2017/12/Standard-Pipe-Brochure-2.pdf"
              rel="noreferrer"
              target="_blank"
            >
              Wheatland Tube — ASTM A53/A53M
            </a>
          </li>
          <li>
            <a
              className="font-semibold text-brand-700 underline"
              href="https://www.cpchem.com/sites/default/files/2020-06/PP%20152%204710%20IPS%20Size%20and%20Dimension%20Sheet.pdf"
              rel="noreferrer"
              target="_blank"
            >
              Performance Pipe — PE4710 IPS
            </a>
          </li>
          <li>
            <a
              className="font-semibold text-brand-700 underline"
              href="https://19january2021snapshot.epa.gov/sites/static/files/2020-05/documents/epanet_userss_manual_2.2.0.pdf"
              rel="noreferrer"
              target="_blank"
            >
              US EPA — EPANET 2.2
            </a>
          </li>
        </ul>
      </section>
      <section>
        <h2 className="font-bold text-content-primary">Privacidade</h2>
        <p className="mt-3">
          O processamento ocorre localmente. Entradas e resultados não são
          enviados a backend ou analytics e não criam armazenamento técnico.
        </p>
      </section>
    </div>
  );
}
