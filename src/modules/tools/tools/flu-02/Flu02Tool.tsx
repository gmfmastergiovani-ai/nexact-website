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
} from "../../integrations/fluids/pipe-materials";
import { flu01Units, type Flu01Quantity } from "../flu-01/units";
import { HeadLossDiagram } from "./HeadLossDiagram";
import { loadFlu02Engine } from "./load";
import {
  freshDefaultFlu02State,
  materialRoughness,
  withFlu02FluidPreset,
  withFlu02Material,
} from "./model";
import { createFlu02ShareUrl, parseFlu02ShareUrl } from "./share";
import type {
  Flu02CanonicalResult,
  Flu02FormState,
  Flu02FormattedResult,
  Flu02RawValue,
} from "./types";
import { flu02ViscosityUnits, type ViscosityQuantity } from "./units";

const precisionOptions = Array.from({ length: 9 }, (_, value) => ({
  label: `${value} ${value === 1 ? "casa" : "casas"}`,
  value: String(value),
}));

type RawKey =
  | "density"
  | "diameter"
  | "dynamicViscosity"
  | "flow"
  | "gravity"
  | "kinematicViscosity"
  | "length"
  | "roughness"
  | "velocity";

function fieldError(errors: readonly ToolIssue[], field: string) {
  return errors.find((issue) => issue.field === field)?.message;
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
  onChange: (key: RawKey, change: Partial<Flu02RawValue>) => void;
  quantity: Flu01Quantity;
  state: Flu02FormState;
}) {
  const value = state[fieldKey] as Flu02RawValue;
  const id = `flu02-${fieldKey}`;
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

function ViscosityField({
  error,
  fieldKey,
  label,
  onChange,
  quantity,
  state,
}: {
  error?: string;
  fieldKey: "dynamicViscosity" | "kinematicViscosity";
  label: string;
  onChange: (key: RawKey, change: Partial<Flu02RawValue>) => void;
  quantity: ViscosityQuantity;
  state: Flu02FormState;
}) {
  const value = state[fieldKey];
  const id = `flu02-${fieldKey}`;
  return (
    <div className="space-y-4">
      <TextToolInput
        autoComplete="off"
        error={error}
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
        options={flu02ViscosityUnits[quantity].map((unit) => ({
          label: `${unit.label} (${unit.symbol})`,
          value: unit.id,
        }))}
        value={value.unitId}
      />
    </div>
  );
}

export function Flu02Tool() {
  const { recordRecent } = useNxtLocalState();
  const [formState, setFormState] = useState<Flu02FormState>(
    freshDefaultFlu02State,
  );
  const [executionState, setExecutionState] = useState<
    "error" | "idle" | "processing" | "success"
  >("idle");
  const [errors, setErrors] = useState<readonly ToolIssue[]>([]);
  const [warnings, setWarnings] = useState<readonly ToolIssue[]>([]);
  const [notice, setNotice] = useState("");
  const [result, setResult] = useState<{
    canonical: Flu02CanonicalResult;
    formatted: Flu02FormattedResult;
  }>();

  const execute = useCallback(
    async (state: Flu02FormState) => {
      setExecutionState("processing");
      setErrors([]);
      setWarnings([]);
      setNotice("");
      const engine = await loadFlu02Engine();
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
      recordRecent("perda-de-carga-reynolds");
    },
    [recordRecent],
  );

  useEffect(() => {
    const handle = window.setTimeout(() => {
      const url = new URL(window.location.href);
      if (!url.searchParams.has("nxt_v")) return;
      const shared = parseFlu02ShareUrl(url.toString());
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

  function edit(next: Flu02FormState) {
    setFormState(next);
    setResult(undefined);
    setErrors([]);
    setWarnings([]);
    setNotice("");
    setExecutionState("idle");
  }

  function updateRaw(key: RawKey, change: Partial<Flu02RawValue>) {
    edit({
      ...formState,
      [key]: { ...(formState[key] as Flu02RawValue), ...change },
    });
  }

  function clear() {
    const next = { ...formState };
    for (const key of [
      "density",
      "diameter",
      "dynamicViscosity",
      "flow",
      "gravity",
      "kinematicViscosity",
      "length",
      "roughness",
      "velocity",
    ] as const) {
      next[key] = { ...next[key], value: "" };
    }
    edit({ ...next, localLossCoefficient: "" });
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

  async function share() {
    const sharedUrl = createFlu02ShareUrl(
      `${window.location.origin}${window.location.pathname}`,
      formState,
    );
    if (!sharedUrl.ok) {
      setErrors(sharedUrl.issues);
      setExecutionState("error");
      return;
    }
    const shared = await shareOrCopy(createBrowserShareAdapter(), {
      text: "Cálculo de Reynolds e perda de carga preparado no NEXACT Tools",
      title: "Reynolds e perda de carga",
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
  const selectedMaterial =
    formState.material === "custom"
      ? undefined
      : pipeMaterialCatalog.find(
          (candidate) => candidate.id === formState.material,
        );
  const selectedMaterialRoughness =
    selectedMaterial && "roughnessMetres" in selectedMaterial
      ? selectedMaterial.roughnessMetres
      : undefined;

  return (
    <ToolFrameworkShell
      actions={
        <ToolActionBar
          disabled={executionState === "processing"}
          onClear={clear}
          onCopy={result ? copyResult : undefined}
          onReset={() => edit(freshDefaultFlu02State())}
          onShare={share}
          showExport={false}
        />
      }
      errors={errors.filter((issue) => !issue.field)}
      help={<Flu02Help />}
      result={result ? <Flu02Result result={result} /> : undefined}
      state={executionState}
      title="Reynolds e perda de carga"
      warnings={warnings}
    >
      <form
        className="space-y-8"
        onSubmit={(event) => {
          event.preventDefault();
          void execute(formState);
        }}
      >
        <section className="space-y-5" aria-labelledby="flu02-fluid-title">
          <h3
            className="text-lg font-bold text-content-primary"
            id="flu02-fluid-title"
          >
            1. Fluido e propriedades
          </h3>
          <SelectToolInput
            help="Presets são pontos de referência documentados; não há interpolação automática por temperatura."
            id="flu02-fluid"
            label="Fluido / condição de referência"
            onValueChange={(preset) =>
              edit(
                withFlu02FluidPreset(
                  formState,
                  preset as Flu02FormState["fluidPreset"],
                ),
              )
            }
            options={[
              ...fluidPropertiesCatalog.map((fluid) => ({
                label: `${fluid.name} — referência catalogada`,
                value: fluid.id,
              })),
              {
                label: "Personalizado — informar ρ e viscosidade",
                value: "custom",
              },
            ]}
            value={formState.fluidPreset}
          />
          {selectedFluid ? (
            <div className="rounded-lg border border-cyan-200 bg-cyan-50 p-4 text-sm">
              <p className="font-semibold text-content-primary">
                {selectedFluid.name}: ρ ={" "}
                {selectedFluid.densityKilogramsPerCubicMetre.value} kg/m³ a{" "}
                {
                  selectedFluid.densityKilogramsPerCubicMetre
                    .referenceTemperatureCelsius
                }{" "}
                °C; μ = {selectedFluid.dynamicViscosityPascalSeconds?.value}{" "}
                Pa·s a{" "}
                {
                  selectedFluid.dynamicViscosityPascalSeconds
                    ?.referenceTemperatureCelsius
                }{" "}
                °C.
              </p>
              <p className="mt-2 text-content-secondary">
                {selectedFluid.limitations}
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              <ValueField
                error={fieldError(errors, "density")}
                fieldKey="density"
                label="Massa específica (ρ)"
                onChange={updateRaw}
                quantity="density"
                state={formState}
              />
              <SelectToolInput
                id="flu02-viscosity-kind"
                label="Propriedade de viscosidade informada"
                onValueChange={(viscosityKind) =>
                  edit({
                    ...formState,
                    viscosityKind:
                      viscosityKind as Flu02FormState["viscosityKind"],
                  })
                }
                options={[
                  { label: "Viscosidade dinâmica (μ)", value: "dynamic" },
                  { label: "Viscosidade cinemática (ν)", value: "kinematic" },
                ]}
                value={formState.viscosityKind}
              />
              {formState.viscosityKind === "dynamic" ? (
                <ViscosityField
                  error={fieldError(errors, "viscosity")}
                  fieldKey="dynamicViscosity"
                  label="Viscosidade dinâmica (μ)"
                  onChange={updateRaw}
                  quantity="dynamic-viscosity"
                  state={formState}
                />
              ) : (
                <ViscosityField
                  error={fieldError(errors, "viscosity")}
                  fieldKey="kinematicViscosity"
                  label="Viscosidade cinemática (ν)"
                  onChange={updateRaw}
                  quantity="kinematic-viscosity"
                  state={formState}
                />
              )}
            </div>
          )}
        </section>

        <section
          className="space-y-5 border-t border-slate-200 pt-7"
          aria-labelledby="flu02-flow-title"
        >
          <h3
            className="text-lg font-bold text-content-primary"
            id="flu02-flow-title"
          >
            2. Vazão, velocidade e tubo
          </h3>
          <SelectToolInput
            id="flu02-flow-input"
            label="Grandeza informada"
            onValueChange={(flowInput) =>
              edit({
                ...formState,
                flowInput: flowInput as Flu02FormState["flowInput"],
              })
            }
            options={[
              { label: "Vazão volumétrica (Q) — calcular v", value: "flow" },
              { label: "Velocidade média (v) — calcular Q", value: "velocity" },
            ]}
            value={formState.flowInput}
          />
          <div className="grid gap-5 sm:grid-cols-2">
            {formState.flowInput === "flow" ? (
              <ValueField
                error={fieldError(errors, "flow")}
                fieldKey="flow"
                label="Vazão volumétrica (Q)"
                onChange={updateRaw}
                quantity="flow"
                state={formState}
              />
            ) : (
              <ValueField
                error={fieldError(errors, "velocity")}
                fieldKey="velocity"
                label="Velocidade média (v)"
                onChange={updateRaw}
                quantity="velocity"
                state={formState}
              />
            )}
            <ValueField
              error={fieldError(errors, "diameter")}
              fieldKey="diameter"
              help="Informe o diâmetro interno/hidráulico. DN e NPS não são convertidos automaticamente."
              label="Diâmetro interno (D)"
              onChange={updateRaw}
              quantity="length"
              state={formState}
            />
            <ValueField
              error={fieldError(errors, "length")}
              fieldKey="length"
              label="Comprimento do trecho (L)"
              onChange={updateRaw}
              quantity="length"
              state={formState}
            />
          </div>
        </section>

        <section
          className="space-y-5 border-t border-slate-200 pt-7"
          aria-labelledby="flu02-roughness-title"
        >
          <h3
            className="text-lg font-bold text-content-primary"
            id="flu02-roughness-title"
          >
            3. Material e rugosidade
          </h3>
          <SelectToolInput
            help="A rugosidade é uma entrada física deste cálculo. Confirme produto, idade, revestimento e condição real."
            id="flu02-material"
            label="Material de referência"
            onValueChange={(material) =>
              edit(
                withFlu02Material(
                  formState,
                  material as Flu02FormState["material"],
                ),
              )
            }
            options={[
              ...pipeMaterialCatalog.map((material) => ({
                label: material.label,
                value: material.id,
              })),
              { label: "Personalizado", value: "custom" },
            ]}
            value={formState.material}
          />
          {selectedMaterial ? (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-content-secondary">
              <p className="font-semibold text-content-primary">
                {selectedMaterial.label}: {selectedMaterial.condition}
              </p>
              <p className="mt-2">
                {materialRoughness(selectedMaterial) === undefined
                  ? "Sem valor geral no catálogo: informe ε conforme produto e condição."
                  : selectedMaterialRoughness?.minimum ===
                      selectedMaterialRoughness?.maximum
                    ? "Valor catalogado aplicado ao campo ε."
                    : "Faixa catalogada: o campo inicia no ponto médio, que deve ser revisado para o projeto."}
              </p>
            </div>
          ) : null}
          <ValueField
            error={fieldError(errors, "roughness")}
            fieldKey="roughness"
            label="Rugosidade absoluta (ε)"
            onChange={updateRaw}
            quantity="length"
            state={formState}
          />
        </section>

        <section
          className="space-y-5 border-t border-slate-200 pt-7"
          aria-labelledby="flu02-local-title"
        >
          <h3
            className="text-lg font-bold text-content-primary"
            id="flu02-local-title"
          >
            4. Perdas localizadas e apresentação
          </h3>
          <TextToolInput
            autoComplete="off"
            error={fieldError(errors, "localLossCoefficient")}
            help="Informe somente a soma dos coeficientes conhecidos. A ferramenta não inventa acessórios nem valores K."
            id="flu02-local-k"
            inputMode="decimal"
            label="Soma dos coeficientes localizados (ΣK)"
            onValueChange={(localLossCoefficient) =>
              edit({ ...formState, localLossCoefficient })
            }
            value={formState.localLossCoefficient}
          />
          <div className="grid gap-5 sm:grid-cols-2">
            <ValueField
              error={fieldError(errors, "gravity")}
              fieldKey="gravity"
              help="Padrão convencional: 9,80665 m/s²."
              label="Aceleração da gravidade (g)"
              onChange={updateRaw}
              quantity="gravity"
              state={formState}
            />
            <SelectToolInput
              id="flu02-head-output"
              label="Unidade das perdas de carga"
              onValueChange={(headOutputUnitId) =>
                edit({ ...formState, headOutputUnitId })
              }
              options={flu01Units.length.map((unit) => ({
                label: `${unit.label} (${unit.symbol})`,
                value: unit.id,
              }))}
              value={formState.headOutputUnitId}
            />
            <SelectToolInput
              id="flu02-pressure-output"
              label="Unidade da queda de pressão"
              onValueChange={(pressureOutputUnitId) =>
                edit({ ...formState, pressureOutputUnitId })
              }
              options={flu01Units.pressure.map((unit) => ({
                label: `${unit.label} (${unit.symbol})`,
                value: unit.id,
              }))}
              value={formState.pressureOutputUnitId}
            />
            <SelectToolInput
              id="flu02-precision"
              label="Precisão de apresentação"
              onValueChange={(precision) =>
                edit({ ...formState, precision: Number(precision) })
              }
              options={precisionOptions}
              value={String(formState.precision)}
            />
          </div>
        </section>

        <HeadLossDiagram />
        <Button disabled={executionState === "processing"} type="submit">
          {executionState === "processing" ? "Calculando…" : "Calcular perdas"}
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

function Flu02Result({
  result,
}: {
  result: {
    canonical: Flu02CanonicalResult;
    formatted: Flu02FormattedResult;
  };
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
            className="min-w-0 rounded-xl border border-slate-200 bg-white p-4"
            key={value.label}
          >
            <p className="text-sm text-content-secondary">{value.label}</p>
            <p className="mt-1 break-words text-base font-bold text-content-primary">
              {value.text}
            </p>
          </div>
        ))}
      </div>
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm">
        <p className="font-semibold text-content-primary">
          {result.formatted.method}
        </p>
        <p className="mt-2 break-words font-mono text-content-primary">
          {result.formatted.formula}
        </p>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-content-secondary">
          {result.formatted.assumptions.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <HeadLossDiagram />
    </div>
  );
}

function Flu02Help() {
  return (
    <div className="space-y-6">
      <section>
        <h2 className="font-bold text-content-primary">Métodos e regimes</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>
            Re = ρvD/μ, com velocidade média e diâmetro interno/hidráulico.
          </li>
          <li>Laminar: Re &lt; 2.000, fator de Darcy f = 64/Re.</li>
          <li>
            Transição: 2.000 ≤ Re ≤ 4.000; a ferramenta alerta e não apresenta
            um fator exato silencioso.
          </li>
          <li>
            Turbulento: Re &gt; 4.000, Colebrook-White por bisseção
            determinística.
          </li>
          <li>
            Darcy-Weisbach: h_f = f(L/D)(v²/2g). Perda localizada: h_m =
            ΣK(v²/2g).
          </li>
        </ul>
        <p className="mt-3">
          A iteração resolve 1/√f entre 1 e 100, com ponto inicial 50,5,
          tolerância residual/intervalo 10⁻¹² e máximo de 100 iterações. Falha
          de convergência interrompe o resultado.
        </p>
      </section>
      <section>
        <h2 className="font-bold text-content-primary">
          Fluidos, materiais e condições
        </h2>
        <p className="mt-3">
          Catálogos de fluidos v{FLUID_CATALOG_VERSION} e tubos v
          {PIPE_MATERIAL_CATALOG_VERSION}. Densidade, viscosidade e rugosidade
          passam a afetar diretamente o solver. Presets mantêm as condições e
          fontes do FLU-01; não há interpolação térmica fictícia.
        </p>
        <p className="mt-3">
          Para concreto, a interface inicia no ponto médio da faixa catalogada e
          exige revisão. Cobre, aço inoxidável e ferro dúctil não têm valor
          geral e exigem ε específico. Envelhecimento, corrosão, depósitos e
          revestimentos podem alterar substancialmente a rugosidade.
        </p>
      </section>
      <section>
        <h2 className="font-bold text-content-primary">Escopo e limites</h2>
        <p className="mt-3">
          Hazen-Williams foi avaliado e adiado para evitar coeficientes ambíguos
          e comparação indevida com Darcy-Weisbach. Esta versão não calcula
          redes, múltiplos trechos, bombas, cavitação, linha piezométrica,
          DN/NPS, diâmetro comercial nem catálogo automático de acessórios.
        </p>
        <p className="mt-3 font-semibold text-content-primary">
          Ferramenta educacional e de pré-dimensionamento. Os resultados
          dependem das propriedades, rugosidade, geometria e hipóteses
          informadas. Não substitui projeto hidráulico, seleção de tubulação,
          dados do fabricante, normas aplicáveis ou responsabilidade
          profissional.
        </p>
      </section>
      <section>
        <h2 className="font-bold text-content-primary">Referências</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>
            <a
              className="font-semibold text-brand-700 underline"
              href="https://www.epa.gov/water-research/epanet"
              rel="noreferrer"
              target="_blank"
            >
              US EPA — EPANET 2.2 User Manual
            </a>
            : Darcy-Weisbach, regimes, perdas localizadas e rugosidades de tubos
            novos.
          </li>
          <li>
            <a
              className="font-semibold text-brand-700 underline"
              href="https://doi.org/10.1680/ijoti.1939.13150"
              rel="noreferrer"
              target="_blank"
            >
              C. F. Colebrook (1939)
            </a>
            : equação implícita para escoamento turbulento em tubos.
          </li>
          <li>
            <a
              className="font-semibold text-brand-700 underline"
              href="https://www.iapws.org/relguide/viscosity.html"
              rel="noreferrer"
              target="_blank"
            >
              IAPWS — Viscosity of Ordinary Water
            </a>
            .
          </li>
        </ul>
      </section>
      <section>
        <h2 className="font-bold text-content-primary">Privacidade</h2>
        <p className="mt-3">
          Todo cálculo ocorre localmente no navegador. Entradas e resultados não
          são enviados a backend ou analytics e não geram armazenamento técnico.
          O compartilhamento inclui apenas valores escalares e somente após ação
          explícita.
        </p>
      </section>
    </div>
  );
}
