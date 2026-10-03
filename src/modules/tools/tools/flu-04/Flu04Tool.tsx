"use client";

import { useCallback, useState } from "react";

import { Button } from "@/components/ui/Button";
import { copyText } from "@/modules/tools/framework/actions";
import type { ToolIssue } from "@/modules/tools/framework/contracts";
import { ToolActionBar } from "@/modules/tools/framework/ui/ToolActionBar";
import { ToolFrameworkShell } from "@/modules/tools/framework/ui/ToolFrameworkShell";
import {
  SelectToolInput,
  TextToolInput,
  UnitSelectToolInput,
} from "@/modules/tools/framework/ui/ToolInputs";
import { useNxtLocalState } from "@/modules/tools/framework/useNxtLocalState";

import {
  fluidPropertiesCatalog,
  getFluidProperties,
} from "../../integrations/fluids/fluid-properties";
import {
  getPipeDimension,
  getPipeDimensionsForMaterial,
} from "../../integrations/fluids/pipe-dimensions";
import { pipeMaterialCatalog } from "../../integrations/fluids/pipe-materials";
import { flu01Units, type Flu01Quantity } from "../flu-01/units";
import { flu02ViscosityUnits } from "../flu-02/units";
import { withFlu03FluidPreset, withFlu03Material } from "../flu-03/model";
import { loadFlu04Engine } from "./load";
import {
  FLU04_MAX_EFFICIENCY_POINTS,
  FLU04_MAX_PUMP_POINTS,
  createFlu04EfficiencyPoint,
  createFlu04PumpPoint,
  freshDefaultFlu04State,
  nextFlu04RowId,
} from "./model";
import { PumpSystemChart } from "./PumpSystemChart";
import type {
  Flu04CanonicalResult,
  Flu04CurvePoint,
  Flu04EfficiencyPoint,
  Flu04FormState,
  Flu04FormattedResult,
} from "./types";

const catalogMaterials = [
  "pvc",
  "hdpe",
  "carbon-steel",
  "galvanized-steel",
] as const;

function unitOptions(quantity: Flu01Quantity) {
  return flu01Units[quantity].map((unit) => ({
    label: `${unit.symbol} — ${unit.label}`,
    value: unit.id,
  }));
}

function fmt(value: number, maximumFractionDigits = 5) {
  return value.toLocaleString("pt-BR", { maximumFractionDigits });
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
  onChange: (value: {
    readonly unitId: string;
    readonly value: string;
  }) => void;
  quantity: Flu01Quantity;
  value: { readonly unitId: string; readonly value: string };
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

export function Flu04Tool() {
  const { recordRecent } = useNxtLocalState();
  const [formState, setFormState] = useState<Flu04FormState>(
    freshDefaultFlu04State,
  );
  const [executionState, setExecutionState] = useState<
    "error" | "idle" | "processing" | "success"
  >("idle");
  const [errors, setErrors] = useState<readonly ToolIssue[]>([]);
  const [warnings, setWarnings] = useState<readonly ToolIssue[]>([]);
  const [notice, setNotice] = useState("");
  const [result, setResult] = useState<{
    canonical: Flu04CanonicalResult;
    formatted: Flu04FormattedResult;
  }>();

  const execute = useCallback(
    async (state: Flu04FormState) => {
      setExecutionState("processing");
      setErrors([]);
      setWarnings([]);
      setNotice("");
      const engine = await loadFlu04Engine();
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
      recordRecent("bombas-ponto-operacao");
    },
    [recordRecent],
  );

  function edit(next: Flu04FormState) {
    setFormState(next);
    setResult(undefined);
    setErrors([]);
    setWarnings([]);
    setNotice("");
    setExecutionState("idle");
  }

  function editSystem(change: Partial<Flu04FormState["system"]>) {
    edit({ ...formState, system: { ...formState.system, ...change } });
  }

  function editHydraulic(
    change: Partial<Flu04FormState["system"]["hydraulic"]>,
  ) {
    editSystem({
      hydraulic: { ...formState.system.hydraulic, ...change },
    });
  }

  function updatePumpPoint(id: string, change: Partial<Flu04CurvePoint>) {
    edit({
      ...formState,
      pumpPoints: formState.pumpPoints.map((point) =>
        point.id === id ? { ...point, ...change } : point,
      ),
    });
  }

  function updateEfficiencyPoint(
    id: string,
    change: Partial<Flu04EfficiencyPoint>,
  ) {
    edit({
      ...formState,
      efficiencyPoints: formState.efficiencyPoints.map((point) =>
        point.id === id ? { ...point, ...change } : point,
      ),
    });
  }

  async function copyResult() {
    if (!result) return;
    const lines = [result.formatted.headline];
    for (const [index, point] of result.canonical.intersections.entries()) {
      lines.push(
        `Ponto ${index + 1}: Q ${fmt(point.flowCubicMetresPerSecond * 3_600)} m³/h; H ${fmt(point.headMetres)} m; Ph ${fmt(point.hydraulicPowerWatts)} W`,
      );
    }
    const copied = await copyText(
      { writeText: (value) => navigator.clipboard.writeText(value) },
      lines.join(" | "),
    );
    setNotice(copied.ok ? "Resultados copiados." : copied.issues[0].message);
  }

  const system = formState.system;
  const dimensions = getPipeDimensionsForMaterial(system.material);
  const selectedDimension = getPipeDimension(system.catalogEntryId);

  return (
    <ToolFrameworkShell
      actions={
        <ToolActionBar
          disabled={executionState === "processing"}
          onClear={() => {
            const next = freshDefaultFlu04State();
            edit({
              ...next,
              efficiencyPoints: [],
              pumpPoints: [
                createFlu04PumpPoint("pump-1"),
                createFlu04PumpPoint("pump-2"),
              ],
            });
          }}
          onCopy={result ? copyResult : undefined}
          onReset={() => edit(freshDefaultFlu04State())}
          showExport={false}
        />
      }
      errors={errors}
      help={<Flu04Help />}
      result={result ? <Flu04Result result={result} /> : undefined}
      state={executionState}
      title="Bombas, curva do sistema e ponto de operação"
      warnings={warnings}
    >
      <form
        className="space-y-9"
        onSubmit={(event) => {
          event.preventDefault();
          void execute(formState);
        }}
      >
        <section className="space-y-5" aria-labelledby="flu04-fluid-title">
          <h3
            className="text-lg font-bold text-content-primary"
            id="flu04-fluid-title"
          >
            1. Fluido
          </h3>
          <SelectToolInput
            help="Presets FLU-01 com temperatura e condição de referência; não há interpolação térmica."
            id="flu04-fluid"
            label="Fluido e propriedades"
            onValueChange={(fluidPreset) =>
              edit({
                ...formState,
                system: withFlu03FluidPreset(
                  system,
                  fluidPreset as typeof system.hydraulic.fluidPreset,
                ),
              })
            }
            options={[
              ...fluidPropertiesCatalog.map((fluid) => ({
                label: fluid.name,
                value: fluid.id,
              })),
              { label: "Propriedades personalizadas", value: "custom" },
            ]}
            value={system.hydraulic.fluidPreset}
          />
          {system.hydraulic.fluidPreset === "custom" ? (
            <div className="grid gap-5 sm:grid-cols-2">
              <ValueWithUnit
                id="flu04-density"
                label="Densidade"
                onChange={(density) => editHydraulic({ density })}
                quantity="density"
                value={system.hydraulic.density}
              />
              <div className="space-y-4">
                <TextToolInput
                  id="flu04-viscosity"
                  inputMode="decimal"
                  label="Viscosidade dinâmica"
                  onValueChange={(value) =>
                    editHydraulic({
                      dynamicViscosity: {
                        ...system.hydraulic.dynamicViscosity,
                        value,
                      },
                      viscosityKind: "dynamic",
                    })
                  }
                  value={system.hydraulic.dynamicViscosity.value}
                />
                <UnitSelectToolInput
                  id="flu04-viscosity-unit"
                  label="Unidade de viscosidade dinâmica"
                  onValueChange={(unitId) =>
                    editHydraulic({
                      dynamicViscosity: {
                        ...system.hydraulic.dynamicViscosity,
                        unitId,
                      },
                    })
                  }
                  options={flu02ViscosityUnits["dynamic-viscosity"].map(
                    (unit) => ({
                      label: `${unit.symbol} — ${unit.label}`,
                      value: unit.id,
                    }),
                  )}
                  value={system.hydraulic.dynamicViscosity.unitId}
                />
              </div>
            </div>
          ) : (
            <p className="rounded-lg bg-slate-50 p-4 text-sm text-content-secondary">
              {getFluidProperties(system.hydraulic.fluidPreset).limitations}
            </p>
          )}
        </section>

        <section className="space-y-5" aria-labelledby="flu04-system-title">
          <h3
            className="text-lg font-bold text-content-primary"
            id="flu04-system-title"
          >
            2. Tubulação e sistema
          </h3>
          <div className="grid gap-5 sm:grid-cols-2">
            <SelectToolInput
              id="flu04-dimension-mode"
              label="Origem do diâmetro interno"
              onValueChange={(dimensionMode) => {
                if (
                  dimensionMode === "catalog" &&
                  !catalogMaterials.includes(system.material as never)
                ) {
                  edit({
                    ...formState,
                    system: {
                      ...withFlu03Material(system, "pvc"),
                      dimensionMode: "catalog",
                    },
                  });
                  return;
                }
                editSystem({
                  dimensionMode: dimensionMode as typeof system.dimensionMode,
                  manualDimensionKind: "inside",
                });
              }}
              options={[
                { label: "Catálogo dimensional FLU-03", value: "catalog" },
                { label: "Diâmetro interno informado", value: "manual" },
              ]}
              value={system.dimensionMode}
            />
            <SelectToolInput
              id="flu04-material"
              label="Material / rugosidade"
              onValueChange={(material) =>
                edit({
                  ...formState,
                  system: withFlu03Material(
                    system,
                    material as typeof system.material,
                  ),
                })
              }
              options={(system.dimensionMode === "catalog"
                ? pipeMaterialCatalog.filter((material) =>
                    catalogMaterials.includes(material.id as never),
                  )
                : pipeMaterialCatalog
              ).map((material) => ({
                label: material.label,
                value: material.id,
              }))}
              value={system.material}
            />
          </div>
          {system.dimensionMode === "catalog" ? (
            <SelectToolInput
              help={
                selectedDimension
                  ? `ID real usado: ${fmt(selectedDimension.insideDiameterMillimetres, 3)} mm — ${selectedDimension.sourceLabel}.`
                  : undefined
              }
              id="flu04-pipe"
              label="Família, nominal e série"
              onValueChange={(catalogEntryId) => editSystem({ catalogEntryId })}
              options={dimensions.map((entry) => ({
                label: `${entry.familyLabel} — ${entry.nominalLabel} — ${entry.seriesLabel}`,
                value: entry.id,
              }))}
              value={system.catalogEntryId}
            />
          ) : (
            <ValueWithUnit
              help="Informe o ID hidráulico. DN/NPS não são convertidos automaticamente em diâmetro interno."
              id="flu04-manual-id"
              label="Diâmetro interno"
              onChange={(manualInsideDiameter) =>
                editSystem({
                  manualDimensionKind: "inside",
                  manualInsideDiameter,
                })
              }
              quantity="length"
              value={system.manualInsideDiameter}
            />
          )}
          <div className="grid gap-5 sm:grid-cols-2">
            <ValueWithUnit
              id="flu04-length"
              label="Comprimento do trecho"
              onChange={(length) => editHydraulic({ length })}
              quantity="length"
              value={system.hydraulic.length}
            />
            <TextToolInput
              help="Soma dos coeficientes dos acessórios/condições, conforme o contrato FLU-03."
              id="flu04-sum-k"
              inputMode="decimal"
              label="ΣK de perdas localizadas"
              onValueChange={(manualSumK) => editSystem({ manualSumK })}
              value={system.manualSumK}
            />
          </div>
        </section>

        <section className="space-y-5" aria-labelledby="flu04-static-title">
          <h3
            className="text-lg font-bold text-content-primary"
            id="flu04-static-title"
          >
            3. Carga estática
          </h3>
          <p className="text-sm text-content-secondary">
            Convenção: destino − sucção. Sinal positivo exige carga da bomba;
            sinal negativo auxilia o escoamento.
          </p>
          <div className="grid gap-5 sm:grid-cols-2">
            <ValueWithUnit
              id="flu04-elevation"
              label="Diferença de cotas"
              onChange={(elevationDifference) =>
                edit({ ...formState, elevationDifference })
              }
              quantity="length"
              value={formState.elevationDifference}
            />
            <ValueWithUnit
              help="Diferença de pressão destino − sucção, convertida em carga por Δp/(ρg)."
              id="flu04-pressure"
              label="Diferença de pressão"
              onChange={(pressureDifference) =>
                edit({ ...formState, pressureDifference })
              }
              quantity="pressure"
              value={formState.pressureDifference}
            />
          </div>
        </section>

        <section className="space-y-5" aria-labelledby="flu04-pump-title">
          <h3
            className="text-lg font-bold text-content-primary"
            id="flu04-pump-title"
          >
            4. Curva da bomba
          </h3>
          <p className="text-sm text-content-secondary">
            Dados manuais do usuário/fabricante. A ferramenta ordena por Q,
            interpola linearmente por trechos e não extrapola.
          </p>
          <div className="grid gap-5 sm:grid-cols-2">
            <UnitSelectToolInput
              id="flu04-flow-unit"
              label="Unidade de Q nas curvas"
              onValueChange={(curveFlowUnitId) =>
                edit({ ...formState, curveFlowUnitId })
              }
              options={unitOptions("flow")}
              value={formState.curveFlowUnitId}
            />
            <UnitSelectToolInput
              id="flu04-head-unit"
              label="Unidade de H da bomba"
              onValueChange={(curveHeadUnitId) =>
                edit({ ...formState, curveHeadUnitId })
              }
              options={unitOptions("length")}
              value={formState.curveHeadUnitId}
            />
          </div>
          <CurveTable
            kind="pump"
            maximum={FLU04_MAX_PUMP_POINTS}
            onAdd={() =>
              edit({
                ...formState,
                pumpPoints: [
                  ...formState.pumpPoints,
                  createFlu04PumpPoint(
                    nextFlu04RowId("pump", formState.pumpPoints),
                  ),
                ],
              })
            }
            onRemove={(id) =>
              edit({
                ...formState,
                pumpPoints: formState.pumpPoints.filter(
                  (point) => point.id !== id,
                ),
              })
            }
            onUpdate={updatePumpPoint}
            points={formState.pumpPoints}
          />
          <h4 className="font-bold text-content-primary">
            Curva de eficiência opcional
          </h4>
          <p className="text-sm text-content-secondary">
            Nenhuma eficiência é estimada. Informe pontos Q × η somente quando
            houver dados rastreáveis.
          </p>
          <CurveTable
            kind="efficiency"
            maximum={FLU04_MAX_EFFICIENCY_POINTS}
            onAdd={() =>
              edit({
                ...formState,
                efficiencyPoints: [
                  ...formState.efficiencyPoints,
                  createFlu04EfficiencyPoint(
                    nextFlu04RowId("efficiency", formState.efficiencyPoints),
                  ),
                ],
              })
            }
            onRemove={(id) =>
              edit({
                ...formState,
                efficiencyPoints: formState.efficiencyPoints.filter(
                  (point) => point.id !== id,
                ),
              })
            }
            onUpdate={updateEfficiencyPoint}
            points={formState.efficiencyPoints}
          />
        </section>

        <div className="border-warning-200 text-warning-900 rounded-xl border bg-warning-50 p-5 text-sm">
          <strong>
            O ponto de operação é calculado pela interseção entre a curva
            informada da bomba e o modelo hidráulico do sistema. A ferramenta
            não verifica NPSH/cavitação, transientes, pressão admissível,
            adequação química, motor ou conformidade integral da instalação.
          </strong>
        </div>
        <div className="space-y-3">
          <Button disabled={executionState === "processing"} type="submit">
            {executionState === "processing"
              ? "Calculando…"
              : "Calcular ponto de operação"}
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

function CurveTable({
  kind,
  maximum,
  onAdd,
  onRemove,
  onUpdate,
  points,
}: {
  kind: "efficiency" | "pump";
  maximum: number;
  onAdd: () => void;
  onRemove: (id: string) => void;
  onUpdate: (id: string, change: never) => void;
  points: readonly (Flu04CurvePoint | Flu04EfficiencyPoint)[];
}) {
  const secondKey = kind === "pump" ? "head" : "efficiencyPercent";
  return (
    <fieldset className="space-y-3">
      <legend className="sr-only">
        {kind === "pump" ? "Pontos Q × H" : "Pontos Q × eficiência"}
      </legend>
      {points.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-300 p-4 text-sm text-content-secondary">
          Nenhum ponto de eficiência informado.
        </p>
      ) : null}
      {points.map((point, index) => (
        <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]" key={point.id}>
          <TextToolInput
            id={`flu04-${kind}-q-${point.id}`}
            inputMode="decimal"
            label={`Q, ponto ${index + 1}`}
            onValueChange={(flow) => onUpdate(point.id, { flow } as never)}
            value={point.flow}
          />
          <TextToolInput
            id={`flu04-${kind}-value-${point.id}`}
            inputMode="decimal"
            label={
              kind === "pump"
                ? `H, ponto ${index + 1}`
                : `η (%), ponto ${index + 1}`
            }
            onValueChange={(value) =>
              onUpdate(point.id, { [secondKey]: value } as never)
            }
            value={
              kind === "pump"
                ? (point as Flu04CurvePoint).head
                : (point as Flu04EfficiencyPoint).efficiencyPercent
            }
          />
          <Button
            aria-label={`Remover ponto ${index + 1}`}
            className="self-end"
            onClick={() => onRemove(point.id)}
            size="sm"
            type="button"
            variant="outline"
          >
            Remover
          </Button>
        </div>
      ))}
      <Button
        disabled={points.length >= maximum}
        onClick={onAdd}
        size="sm"
        type="button"
        variant="outline"
      >
        Adicionar ponto
      </Button>
      <p className="text-sm text-content-secondary">
        Limite seguro: {maximum} pontos.
      </p>
    </fieldset>
  );
}

function Flu04Result({
  result,
}: {
  result: { canonical: Flu04CanonicalResult; formatted: Flu04FormattedResult };
}) {
  return (
    <div className="space-y-7">
      <div className="rounded-xl border border-cyan-200 bg-cyan-50 p-5">
        <p className="text-sm text-content-secondary">Ponto de operação</p>
        <p className="mt-1 text-2xl font-bold text-content-primary">
          {result.formatted.headline}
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
      <PumpSystemChart result={result.canonical} />
      {result.canonical.intersections.length > 0 ? (
        <div
          aria-label="Tabela rolável de pontos de operação"
          className="overflow-x-auto rounded-xl border border-slate-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
          role="region"
          tabIndex={0}
        >
          <table className="min-w-[64rem] border-collapse text-left text-sm">
            <caption className="sr-only">
              Pontos de operação e resultados hidráulicos
            </caption>
            <thead className="bg-slate-50">
              <tr>
                {[
                  "Ponto",
                  "Q",
                  "H",
                  "v",
                  "Re",
                  "f Darcy",
                  "hf",
                  "hm",
                  "Perda total",
                  "Potência",
                ].map((label) => (
                  <th className="px-4 py-3" key={label} scope="col">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {result.canonical.intersections.map((point, index) => (
                <tr
                  className="border-t border-slate-200"
                  key={`${point.flowCubicMetresPerSecond}-${index}`}
                >
                  <th className="px-4 py-3" scope="row">
                    {index + 1}
                  </th>
                  <td className="px-4 py-3">
                    {fmt(point.flowCubicMetresPerSecond * 3_600)} m³/h
                  </td>
                  <td className="px-4 py-3">{fmt(point.headMetres)} m</td>
                  <td className="px-4 py-3">
                    {point.hydraulic
                      ? `${fmt(point.hydraulic.velocityMetresPerSecond)} m/s`
                      : "0 m/s"}
                  </td>
                  <td className="px-4 py-3">
                    {point.hydraulic
                      ? fmt(point.hydraulic.reynoldsNumber)
                      : "0"}
                  </td>
                  <td className="px-4 py-3">
                    {point.hydraulic?.frictionFactorDarcy === null ||
                    !point.hydraulic
                      ? "—"
                      : fmt(point.hydraulic.frictionFactorDarcy)}
                  </td>
                  <td className="px-4 py-3">
                    {point.hydraulic?.distributedHeadLossMetres === null ||
                    !point.hydraulic
                      ? "0 m"
                      : `${fmt(point.hydraulic.distributedHeadLossMetres)} m`}
                  </td>
                  <td className="px-4 py-3">
                    {point.hydraulic
                      ? `${fmt(point.hydraulic.localHeadLossMetres)} m`
                      : "0 m"}
                  </td>
                  <td className="px-4 py-3">
                    {point.hydraulic?.totalHeadLossMetres === null ||
                    !point.hydraulic
                      ? "0 m"
                      : `${fmt(point.hydraulic.totalHeadLossMetres)} m`}
                  </td>
                  <td className="px-4 py-3">
                    {fmt(point.hydraulicPowerWatts)} W
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      <div className="rounded-xl border border-slate-200 p-5 text-sm text-content-secondary">
        <p>
          Carga geométrica:{" "}
          <strong>{fmt(result.canonical.geometricHeadMetres)} m</strong>; carga
          de pressão:{" "}
          <strong>{fmt(result.canonical.pressureHeadMetres)} m</strong>; carga
          estática total:{" "}
          <strong>{fmt(result.canonical.staticHeadMetres)} m</strong>.
        </p>
        <p className="mt-2">
          Avaliações hidráulicas: {result.canonical.evaluationCount}; iterações
          de refinamento: {result.canonical.iterations}; amostras em transição:{" "}
          {result.canonical.transitionSamples}.
        </p>
      </div>
      <section className="border-warning-200 text-warning-900 rounded-xl border bg-warning-50 p-5">
        <h3 className="font-bold">Verificações não realizadas</h3>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
          <li>Cavitação/NPSH: não verificado.</li>
          <li>Golpe de aríete e demais transientes: não verificados.</li>
          <li>Pressão admissível e adequação química: não verificadas.</li>
          <li>Motor, acionamento e proteção: não dimensionados.</li>
        </ul>
      </section>
      <ul className="list-disc space-y-1 rounded-lg bg-slate-50 p-5 pl-10 text-sm text-content-secondary">
        {result.formatted.assumptions.map((assumption) => (
          <li key={assumption}>{assumption}</li>
        ))}
      </ul>
    </div>
  );
}

function Flu04Help() {
  return (
    <div className="space-y-6">
      <section>
        <h2 className="font-bold text-content-primary">Modelo e integração</h2>
        <p className="mt-3">
          H_sistema(Q) = H_estática + hf(Q) + hm(Q). Para cada Q, a FLU-04 chama
          a engine FLU-03, que resolve o ID e ΣK e delega Reynolds, fator de
          atrito Darcy e perdas à FLU-02. Propriedades e unidades seguem a
          FLU-01. DN/NPS não são convertidos automaticamente em diâmetro
          interno. Não existe KQ² fixo nem solver hidráulico paralelo.
        </p>
      </section>
      <section>
        <h2 className="font-bold text-content-primary">
          Interseção controlada
        </h2>
        <p className="mt-3">
          A curva da bomba é linear por trechos, sem spline e sem extrapolação.
          A faixa é amostrada, mudanças de sinal são limitadas por brackets e
          refinadas por bisseção. Há limites de 20 pontos por curva, 101
          amostras, 512 avaliações e 64 iterações por bracket.
        </p>
      </section>
      <section>
        <h2 className="font-bold text-content-primary">Escopo e evolução</h2>
        <p className="mt-3">
          Esta versão aceita uma bomba e um trecho equivalente. Bombas em
          série/paralelo, velocidade variável, leis de afinidade, NPSH,
          importação CSV, múltiplos trechos e redes permanecem extensões futuras
          explicitamente fora do solver atual.
        </p>
      </section>
      <section>
        <h2 className="font-bold text-content-primary">Privacidade</h2>
        <p className="mt-3">
          Curvas, propriedades e resultados permanecem no navegador. Não há
          envio a backend/analytics, banco de fabricantes ou persistência
          técnica local.
        </p>
      </section>
    </div>
  );
}
