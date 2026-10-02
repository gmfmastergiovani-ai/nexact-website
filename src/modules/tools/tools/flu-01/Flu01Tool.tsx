"use client";

import { useCallback, useEffect, useState } from "react";

import { Button } from "@/components/ui/Button";
import { copyText } from "@/modules/tools/framework/actions";
import { createBrowserShareAdapter } from "@/modules/tools/framework/browser-adapters";
import type { ToolIssue } from "@/modules/tools/framework/contracts";
import { shareOrCopy } from "@/modules/tools/framework/sharing";
import { ToolActionBar } from "@/modules/tools/framework/ui/ToolActionBar";
import { ToolFrameworkShell } from "@/modules/tools/framework/ui/ToolFrameworkShell";
import {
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
  PIPE_MATERIAL_CATALOG_VERSION,
  pipeMaterialCatalog,
  type PipeMaterial,
} from "../../integrations/fluids/pipe-materials";
import { FlowDiagram } from "./FlowDiagram";
import { loadFlu01Engine } from "./load";
import { freshDefaultFlu01State, withFluidPreset } from "./model";
import { PressureHeadDiagram } from "./PressureHeadDiagram";
import { createFlu01ShareUrl, parseFlu01ShareUrl } from "./share";
import type {
  Flu01CanonicalResult,
  Flu01FormState,
  Flu01FormattedResult,
  RawValue,
} from "./types";
import { flu01Units, type Flu01Quantity } from "./units";

const precisionOptions = Array.from({ length: 9 }, (_, value) => ({
  label: `${value} ${value === 1 ? "casa" : "casas"}`,
  value: String(value),
}));

type RawKey =
  | "area"
  | "density"
  | "diameter"
  | "flow"
  | "gravity"
  | "head"
  | "massFlow"
  | "pressure"
  | "velocity";

function formatRoughnessMetres(roughness?: PipeMaterial["roughnessMetres"]) {
  if (!roughness) return "Definir conforme produto e condição";
  const minimumMillimetres = roughness.minimum * 1_000;
  const maximumMillimetres = roughness.maximum * 1_000;
  if (minimumMillimetres === maximumMillimetres) {
    return `${minimumMillimetres.toLocaleString("pt-BR", { maximumFractionDigits: 6 })} mm`;
  }
  return `${minimumMillimetres.toLocaleString("pt-BR", { maximumFractionDigits: 6 })}–${maximumMillimetres.toLocaleString("pt-BR", { maximumFractionDigits: 6 })} mm`;
}

function ValueField({
  error,
  fieldKey,
  help,
  label,
  onChange,
  quantity,
  state,
}: {
  error?: string;
  fieldKey: RawKey;
  help?: string;
  label: string;
  onChange: (key: RawKey, change: Partial<RawValue>) => void;
  quantity: Flu01Quantity;
  state: Flu01FormState;
}) {
  const value = state[fieldKey] as RawValue;
  const id = `flu01-${fieldKey}`;
  return (
    <div className="space-y-4">
      <TextToolInput
        autoComplete="off"
        error={error}
        help={help}
        id={id}
        inputMode="decimal"
        label={label}
        onValueChange={(next) => onChange(fieldKey, { value: next })}
        value={value.value}
      />
      <UnitSelectToolInput
        id={`${id}-unit`}
        label={`Unidade de ${label}`}
        onValueChange={(unitId) => onChange(fieldKey, { unitId })}
        options={flu01Units[quantity].map((unit) => ({
          label: `${unit.label} (${unit.symbol})`,
          value: unit.id,
        }))}
        value={value.unitId}
      />
    </div>
  );
}

export function Flu01Tool() {
  const { recordRecent } = useNxtLocalState();
  const [formState, setFormState] = useState<Flu01FormState>(
    freshDefaultFlu01State,
  );
  const [executionState, setExecutionState] = useState<
    "error" | "idle" | "processing" | "success"
  >("idle");
  const [errors, setErrors] = useState<readonly ToolIssue[]>([]);
  const [notice, setNotice] = useState("");
  const [result, setResult] = useState<{
    canonical: Flu01CanonicalResult;
    formatted: Flu01FormattedResult;
  }>();

  const execute = useCallback(
    async (state: Flu01FormState) => {
      setExecutionState("processing");
      setErrors([]);
      setNotice("");
      const engine = await loadFlu01Engine();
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
      setExecutionState("success");
      recordRecent("vazao-velocidade-pressao");
    },
    [recordRecent],
  );

  useEffect(() => {
    const handle = window.setTimeout(() => {
      const url = new URL(window.location.href);
      if (!url.searchParams.has("nxt_v")) return;
      const shared = parseFlu01ShareUrl(url.toString());
      if (!shared.ok) {
        setErrors(shared.issues);
        setExecutionState("error");
        return;
      }
      setFormState(shared.value);
      void execute(shared.value);
    }, 0);
    return () => window.clearTimeout(handle);
  }, [execute]);

  function edit(next: Flu01FormState) {
    setFormState(next);
    setResult(undefined);
    setErrors([]);
    setNotice("");
    setExecutionState("idle");
  }

  function updateRaw(key: RawKey, change: Partial<RawValue>) {
    edit({
      ...formState,
      [key]: { ...(formState[key] as RawValue), ...change },
    });
  }

  function clear() {
    const next = { ...formState };
    for (const key of [
      "area",
      "density",
      "diameter",
      "flow",
      "gravity",
      "head",
      "massFlow",
      "pressure",
      "velocity",
    ] as const) {
      next[key] = { ...next[key], value: "" };
    }
    edit(next);
  }

  async function copyResult() {
    if (!result) return;
    const copied = await copyText(
      { writeText: (value) => navigator.clipboard.writeText(value) },
      [
        result.formatted.primary.text,
        ...result.formatted.values.map(
          (value) => `${value.label}: ${value.text}`,
        ),
      ].join(" | "),
    );
    setNotice(copied.ok ? "Resultados copiados." : copied.issues[0].message);
  }

  async function share() {
    const sharedUrl = createFlu01ShareUrl(
      `${window.location.origin}${window.location.pathname}`,
      formState,
    );
    if (!sharedUrl.ok) {
      setErrors(sharedUrl.issues);
      setExecutionState("error");
      return;
    }
    const shared = await shareOrCopy(createBrowserShareAdapter(), {
      text: "Cálculo de fluidos preparado no NEXACT Tools",
      title: "Vazão, velocidade e pressão",
      url: sharedUrl.value,
    });
    setNotice(
      shared.ok
        ? shared.method === "share"
          ? "Compartilhamento aberto."
          : "Link copiado."
        : shared.issues[0].message,
    );
  }

  const selectedFluid =
    formState.fluidPreset === "custom"
      ? undefined
      : getFluidProperties(formState.fluidPreset);

  return (
    <ToolFrameworkShell
      actions={
        <ToolActionBar
          disabled={executionState === "processing"}
          onClear={clear}
          onCopy={result ? copyResult : undefined}
          onReset={() => edit(freshDefaultFlu01State())}
          onShare={share}
          showExport={false}
        />
      }
      errors={errors.filter((issue) => !issue.field)}
      help={<Flu01Help />}
      result={result ? <Flu01Result result={result} /> : undefined}
      state={executionState}
      title="Vazão, velocidade e pressão"
    >
      <form
        className="space-y-6"
        onSubmit={(event) => {
          event.preventDefault();
          void execute(formState);
        }}
      >
        <SelectToolInput
          id="flu01-mode"
          label="Módulo"
          onValueChange={(mode) =>
            edit({ ...formState, mode: mode as Flu01FormState["mode"] })
          }
          options={[
            { label: "Vazão e velocidade", value: "continuity" },
            { label: "Vazão mássica", value: "mass-flow" },
            { label: "Pressão e carga", value: "pressure-head" },
          ]}
          value={formState.mode}
        />

        {formState.mode === "continuity" ? (
          <ContinuityFields
            errors={errors}
            onEdit={edit}
            onRaw={updateRaw}
            state={formState}
          />
        ) : null}
        {formState.mode === "mass-flow" ? (
          <MassFlowFields
            errors={errors}
            onEdit={edit}
            onRaw={updateRaw}
            selectedFluid={selectedFluid}
            state={formState}
          />
        ) : null}
        {formState.mode === "pressure-head" ? (
          <PressureFields
            errors={errors}
            onEdit={edit}
            onRaw={updateRaw}
            selectedFluid={selectedFluid}
            state={formState}
          />
        ) : null}

        <SelectToolInput
          id="flu01-precision"
          label="Precisão de apresentação"
          onValueChange={(precision) =>
            edit({ ...formState, precision: Number(precision) })
          }
          options={precisionOptions}
          value={String(formState.precision)}
        />
        <Button disabled={executionState === "processing"} type="submit">
          {executionState === "processing" ? "Calculando…" : "Calcular"}
        </Button>
        <p
          aria-live="polite"
          className="min-h-5 text-sm font-medium text-content-secondary"
        >
          {notice}
        </p>
      </form>
    </ToolFrameworkShell>
  );
}

function fieldError(errors: readonly ToolIssue[], field: string) {
  return errors.find((issue) => issue.field === field)?.message;
}

function ContinuityFields({
  errors,
  onEdit,
  onRaw,
  state,
}: {
  errors: readonly ToolIssue[];
  onEdit: (state: Flu01FormState) => void;
  onRaw: (key: RawKey, change: Partial<RawValue>) => void;
  state: Flu01FormState;
}) {
  const unknown = state.continuityUnknown;
  return (
    <div className="space-y-6">
      <SelectToolInput
        id="flu01-continuity-unknown"
        label="Grandeza a calcular"
        onValueChange={(value) =>
          onEdit({
            ...state,
            continuityUnknown: value as Flu01FormState["continuityUnknown"],
            ...(value === "diameter"
              ? { geometryKind: "circular" as const }
              : {}),
          })
        }
        options={[
          { label: "Vazão volumétrica (Q)", value: "flow" },
          { label: "Velocidade média (v)", value: "velocity" },
          { label: "Área interna (A)", value: "area" },
          { label: "Diâmetro interno (D)", value: "diameter" },
        ]}
        value={unknown}
      />
      {unknown === "flow" || unknown === "velocity" ? (
        <SelectToolInput
          id="flu01-geometry"
          label="Geometria conhecida"
          onValueChange={(geometryKind) =>
            onEdit({
              ...state,
              geometryKind: geometryKind as Flu01FormState["geometryKind"],
            })
          }
          options={[
            { label: "Seção circular por diâmetro interno", value: "circular" },
            { label: "Área interna conhecida", value: "area" },
          ]}
          value={state.geometryKind}
        />
      ) : null}
      <div className="grid gap-5 sm:grid-cols-2">
        {unknown !== "flow" ? (
          <ValueField
            error={fieldError(errors, "flow")}
            fieldKey="flow"
            label="Vazão volumétrica (Q)"
            onChange={onRaw}
            quantity="flow"
            state={state}
          />
        ) : null}
        {unknown !== "velocity" ? (
          <ValueField
            error={fieldError(errors, "velocity")}
            fieldKey="velocity"
            label="Velocidade média (v)"
            onChange={onRaw}
            quantity="velocity"
            state={state}
          />
        ) : null}
        {(unknown === "flow" || unknown === "velocity") &&
        state.geometryKind === "circular" ? (
          <ValueField
            error={fieldError(errors, "diameter")}
            fieldKey="diameter"
            help="Informe o diâmetro interno/hidráulico, nunca o nominal."
            label="Diâmetro interno (D)"
            onChange={onRaw}
            quantity="length"
            state={state}
          />
        ) : null}
        {(unknown === "flow" || unknown === "velocity") &&
        state.geometryKind === "area" ? (
          <ValueField
            error={fieldError(errors, "area")}
            fieldKey="area"
            label="Área interna (A)"
            onChange={onRaw}
            quantity="area"
            state={state}
          />
        ) : null}
      </div>
      <FlowDiagram />
    </div>
  );
}

function FluidFields({
  errors,
  onEdit,
  onRaw,
  selectedFluid,
  state,
}: {
  errors: readonly ToolIssue[];
  onEdit: (state: Flu01FormState) => void;
  onRaw: (key: RawKey, change: Partial<RawValue>) => void;
  selectedFluid?: ReturnType<typeof getFluidProperties>;
  state: Flu01FormState;
}) {
  return (
    <div className="space-y-4">
      <SelectToolInput
        help="Os presets usam um ponto de referência documentado; não há correção térmica automática."
        id="flu01-fluid"
        label="Fluido / massa específica"
        onValueChange={(preset) =>
          onEdit(
            withFluidPreset(state, preset as Flu01FormState["fluidPreset"]),
          )
        }
        options={[
          ...fluidPropertiesCatalog.map((fluid) => ({
            label: `${fluid.name} — ${fluid.densityKilogramsPerCubicMetre.referenceTemperatureCelsius} °C`,
            value: fluid.id,
          })),
          { label: "Personalizado — informar ρ", value: "custom" },
        ]}
        value={state.fluidPreset}
      />
      {state.fluidPreset === "custom" ? (
        <ValueField
          error={fieldError(errors, "density")}
          fieldKey="density"
          label="Massa específica (ρ)"
          onChange={onRaw}
          quantity="density"
          state={state}
        />
      ) : selectedFluid ? (
        <div className="rounded-lg border border-cyan-200 bg-cyan-50 p-4 text-sm">
          <p className="font-semibold text-content-primary">
            {selectedFluid.name}: ρ ={" "}
            {selectedFluid.densityKilogramsPerCubicMetre.value} kg/m³ a{" "}
            {
              selectedFluid.densityKilogramsPerCubicMetre
                .referenceTemperatureCelsius
            }{" "}
            °C
            {selectedFluid.densityKilogramsPerCubicMetre
              .referencePressureKilopascals
              ? ` e ${selectedFluid.densityKilogramsPerCubicMetre.referencePressureKilopascals} kPa`
              : ""}
            .
          </p>
          <p className="mt-2 text-content-secondary">
            {selectedFluid.limitations}
          </p>
          <p className="mt-2 text-content-secondary">
            Viscosidade armazenada para FLU-02; não participa deste cálculo.
          </p>
        </div>
      ) : null}
    </div>
  );
}

function MassFlowFields({
  errors,
  onEdit,
  onRaw,
  selectedFluid,
  state,
}: {
  errors: readonly ToolIssue[];
  onEdit: (state: Flu01FormState) => void;
  onRaw: (key: RawKey, change: Partial<RawValue>) => void;
  selectedFluid?: ReturnType<typeof getFluidProperties>;
  state: Flu01FormState;
}) {
  const unknown = state.massFlowUnknown;
  return (
    <div className="space-y-6">
      <SelectToolInput
        id="flu01-mass-unknown"
        label="Grandeza a calcular"
        onValueChange={(value) =>
          onEdit({
            ...state,
            massFlowUnknown: value as Flu01FormState["massFlowUnknown"],
            ...(value === "density" ? { fluidPreset: "custom" as const } : {}),
          })
        }
        options={[
          { label: "Vazão mássica (ṁ)", value: "mass-flow" },
          { label: "Vazão volumétrica (Q)", value: "volume-flow" },
          { label: "Massa específica (ρ)", value: "density" },
        ]}
        value={unknown}
      />
      {unknown !== "density" ? (
        <FluidFields
          errors={errors}
          onEdit={onEdit}
          onRaw={onRaw}
          selectedFluid={selectedFluid}
          state={state}
        />
      ) : null}
      <div className="grid gap-5 sm:grid-cols-2">
        {unknown !== "mass-flow" ? (
          <ValueField
            error={fieldError(errors, "massFlow")}
            fieldKey="massFlow"
            label="Vazão mássica (ṁ)"
            onChange={onRaw}
            quantity="mass-flow"
            state={state}
          />
        ) : null}
        {unknown !== "volume-flow" ? (
          <ValueField
            error={fieldError(errors, "flow")}
            fieldKey="flow"
            label="Vazão volumétrica (Q)"
            onChange={onRaw}
            quantity="flow"
            state={state}
          />
        ) : null}
      </div>
      <p className="rounded-lg bg-slate-50 p-4 font-mono text-sm text-content-primary">
        ṁ = ρ × Q
      </p>
    </div>
  );
}

function PressureFields({
  errors,
  onEdit,
  onRaw,
  selectedFluid,
  state,
}: {
  errors: readonly ToolIssue[];
  onEdit: (state: Flu01FormState) => void;
  onRaw: (key: RawKey, change: Partial<RawValue>) => void;
  selectedFluid?: ReturnType<typeof getFluidProperties>;
  state: Flu01FormState;
}) {
  const unknown = state.pressureHeadUnknown;
  return (
    <div className="space-y-6">
      <SelectToolInput
        id="flu01-pressure-unknown"
        label="Grandeza a calcular"
        onValueChange={(value) =>
          onEdit({
            ...state,
            pressureHeadUnknown: value as Flu01FormState["pressureHeadUnknown"],
            ...(value === "density" ? { fluidPreset: "custom" as const } : {}),
          })
        }
        options={[
          { label: "Pressão / diferença de pressão (p)", value: "pressure" },
          { label: "Carga / altura de fluido (h)", value: "head" },
          { label: "Massa específica (ρ)", value: "density" },
        ]}
        value={unknown}
      />
      {unknown !== "density" ? (
        <FluidFields
          errors={errors}
          onEdit={onEdit}
          onRaw={onRaw}
          selectedFluid={selectedFluid}
          state={state}
        />
      ) : null}
      <div className="grid gap-5 sm:grid-cols-2">
        {unknown !== "pressure" ? (
          <ValueField
            error={fieldError(errors, "pressure")}
            fieldKey="pressure"
            label="Pressão / Δp"
            onChange={onRaw}
            quantity="pressure"
            state={state}
          />
        ) : null}
        {unknown !== "head" ? (
          <ValueField
            error={fieldError(errors, "head")}
            fieldKey="head"
            label="Carga / altura de fluido (h)"
            onChange={onRaw}
            quantity="length"
            state={state}
          />
        ) : null}
        <ValueField
          error={fieldError(errors, "gravity")}
          fieldKey="gravity"
          help="Padrão convencional: 9,80665 m/s². Altere somente se houver valor local justificado."
          label="Aceleração da gravidade (g)"
          onChange={onRaw}
          quantity="gravity"
          state={state}
        />
      </div>
      <PressureHeadDiagram />
    </div>
  );
}

function Flu01Result({
  result,
}: {
  result: { canonical: Flu01CanonicalResult; formatted: Flu01FormattedResult };
}) {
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
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm">
        <p className="font-semibold text-content-primary">
          {result.formatted.model}
        </p>
        <p className="mt-2 font-mono text-content-primary">
          {result.formatted.formula}
        </p>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-content-secondary">
          {result.formatted.assumptions.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      {result.canonical.flowState ? (
        <FlowDiagram flow={result.canonical.flowState} />
      ) : result.canonical.mode === "pressure-head" ? (
        <PressureHeadDiagram />
      ) : null}
    </div>
  );
}

function Flu01Help() {
  return (
    <div className="space-y-6">
      <section>
        <h2 className="font-bold text-content-primary">Modelos e convenções</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>Continuidade: Q = A × v; para seção circular, A = πD²/4.</li>
          <li>Vazão mássica: ṁ = ρ × Q.</li>
          <li>
            Pressão/carga estática: p = ρ × g × h, com origem vertical definida
            entre os dois níveis comparados.
          </li>
          <li>
            Velocidade é média na seção e D é diâmetro interno/hidráulico, nunca
            nominal.
          </li>
        </ul>
      </section>
      <section>
        <h2 className="font-bold text-content-primary">
          Propriedades e temperatura
        </h2>
        <p className="mt-3">
          Catálogo de fluidos v{FLUID_CATALOG_VERSION}. Cada preset é um ponto
          de referência documentado. A ferramenta não interpola temperatura,
          concentração ou pressão; use “Personalizado” quando o estado real
          diferir.
        </p>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          {fluidPropertiesCatalog.map((fluid) => (
            <li key={fluid.id}>
              <a
                className="font-semibold text-brand-700 underline"
                href={fluid.densityKilogramsPerCubicMetre.sourceUrl}
                rel="noreferrer"
                target="_blank"
              >
                {fluid.name}
              </a>
              : {fluid.limitations}
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="font-bold text-content-primary">
          Materiais preparados para FLU-02
        </h2>
        <p className="mt-3">
          Catálogo de tubos v{PIPE_MATERIAL_CATALOG_VERSION}. Rugosidade é
          apenas referência de preparação: não entra em nenhuma fórmula,
          resultado ou recomendação do FLU-01.
        </p>
        <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200">
          <table className="min-w-[42rem] border-collapse text-left text-sm">
            <caption className="sr-only">
              Materiais e rugosidades de referência preparados para FLU-02
            </caption>
            <thead className="bg-slate-50 text-content-primary">
              <tr>
                <th className="px-4 py-3 font-semibold" scope="col">
                  Material
                </th>
                <th className="px-4 py-3 font-semibold" scope="col">
                  Rugosidade de referência
                </th>
                <th className="px-4 py-3 font-semibold" scope="col">
                  Condição
                </th>
              </tr>
            </thead>
            <tbody>
              {pipeMaterialCatalog.map((material) => (
                <tr className="border-t border-slate-200" key={material.id}>
                  <th className="px-4 py-3 font-semibold" scope="row">
                    {material.label}
                  </th>
                  <td className="px-4 py-3">
                    {formatRoughnessMetres(
                      "roughnessMetres" in material
                        ? material.roughnessMetres
                        : undefined,
                    )}
                  </td>
                  <td className="px-4 py-3 text-content-secondary">
                    {material.condition}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section>
        <h2 className="font-bold text-content-primary">
          Limitações e segurança
        </h2>
        <p className="mt-3">
          Pressão, diferença de pressão e carga hidrostática não são perda de
          pressão. Esta versão não calcula Reynolds, regime de escoamento, fator
          de atrito, Darcy-Weisbach, perdas distribuídas/localizadas, bombas,
          cavitação ou adequação de tubo/material. Propriedades variam com
          temperatura, composição e pressão. Não substitui projeto,
          especificação do fabricante ou responsabilidade profissional.
        </p>
      </section>
      <section>
        <h2 className="font-bold text-content-primary">Referências</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>
            <a
              className="font-semibold text-brand-700 underline"
              href="https://www.bipm.org/en/web/guest/publications/si-brochure"
              rel="noreferrer"
              target="_blank"
            >
              BIPM — SI Brochure
            </a>
          </li>
          <li>
            <a
              className="font-semibold text-brand-700 underline"
              href="https://physics.nist.gov/cuu/pdf/sp811.pdf"
              rel="noreferrer"
              target="_blank"
            >
              NIST SP 811 — unidades e gravidade padrão
            </a>
          </li>
          <li>
            <a
              className="font-semibold text-brand-700 underline"
              href="https://www.epa.gov/water-research/epanet"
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
          O cálculo ocorre localmente no navegador. Entradas e resultados não
          são enviados a backend ou analytics e não criam armazenamento técnico.
          O link só inclui valores escalares quando você aciona Compartilhar.
        </p>
      </section>
    </div>
  );
}
