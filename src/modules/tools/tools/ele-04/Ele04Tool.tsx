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
import { NXT_COMMERCIAL_CONDUCTOR_SECTIONS_MM2 } from "@/modules/tools/integrations/electrical/conductor-sections";

import { getElectricalQuantity } from "../ele-01/matrix";
import { ELE03_MATERIALS } from "../ele-03/materials";
import { loadEle04Engine } from "./load";
import { freshDefaultEle04State } from "./model";
import { createEle04ShareUrl, parseEle04ShareUrl } from "./share";
import { SelectionDiagram } from "./SelectionDiagram";
import type {
  Ele04CanonicalResult,
  Ele04CriterionState,
  Ele04FormState,
  Ele04FormattedCandidate,
  Ele04FormattedResult,
  Ele04RawValue,
} from "./types";

const precisionOptions = Array.from({ length: 9 }, (_, precision) => ({
  label: `${precision} ${precision === 1 ? "casa" : "casas"}`,
  value: String(precision),
}));

const commercialSectionOptions = NXT_COMMERCIAL_CONDUCTOR_SECTIONS_MM2.map(
  (section) => String(section).replace(".", ","),
);

const criterionLabels: Record<Ele04CriterionState, string> = {
  FAIL: "FAIL",
  NOT_APPLICABLE: "N/A",
  NOT_CHECKED: "NOT_CHECKED",
  PASS: "PASS",
};

function CriterionPill({ state }: { state: Ele04CriterionState }) {
  const style =
    state === "PASS"
      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
      : state === "FAIL"
        ? "border-red-200 bg-red-50 text-red-800"
        : "border-amber-200 bg-amber-50 text-amber-900";
  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-bold ${style}`}
    >
      {criterionLabels[state]}
    </span>
  );
}

function CandidateTable({
  candidates,
}: {
  candidates: readonly Ele04FormattedCandidate[];
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200">
      <table className="w-full min-w-[760px] border-collapse text-left text-sm">
        <thead className="bg-slate-100 text-content-primary">
          <tr>
            {[
              "Seção",
              "Resistência",
              "ΔV",
              "ΔV%",
              "Tensão final",
              "Margem",
              "Estado",
            ].map((label) => (
              <th className="px-4 py-3 font-semibold" key={label} scope="col">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {candidates.map((candidate) => (
            <tr
              className="border-t border-slate-200 bg-white"
              key={candidate.section}
            >
              <th
                className="px-4 py-3 font-semibold text-content-primary"
                scope="row"
              >
                {candidate.section}
              </th>
              <td className="px-4 py-3">{candidate.resistance}</td>
              <td className="px-4 py-3">{candidate.voltageDrop}</td>
              <td className="px-4 py-3">{candidate.voltageDropPercent}</td>
              <td className="px-4 py-3">{candidate.loadVoltage}</td>
              <td className="px-4 py-3">{candidate.margin}</td>
              <td className="px-4 py-3 font-medium">{candidate.state}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Ele04Tool() {
  const [formState, setFormState] = useState<Ele04FormState>(
    freshDefaultEle04State,
  );
  const [executionState, setExecutionState] = useState<
    "error" | "idle" | "processing" | "success"
  >("idle");
  const [errors, setErrors] = useState<readonly ToolIssue[]>([]);
  const [result, setResult] = useState<{
    canonical: Ele04CanonicalResult;
    formatted: Ele04FormattedResult;
  }>();
  const [notice, setNotice] = useState("");

  const execute = useCallback(async (state: Ele04FormState) => {
    setExecutionState("processing");
    setErrors([]);
    setNotice("");
    const engine = await loadEle04Engine();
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
  }, []);

  useEffect(() => {
    const handle = window.setTimeout(() => {
      const url = new URL(window.location.href);
      if (!url.searchParams.has("nxt_v")) return;
      const shared = parseEle04ShareUrl(url.toString());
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

  function prepareEdit(next: Ele04FormState) {
    setFormState(next);
    setResult(undefined);
    setErrors([]);
    setNotice("");
    setExecutionState("idle");
  }

  function updateValue(
    field: "activePower" | "current" | "length" | "voltage",
    change: Partial<Ele04RawValue>,
  ) {
    prepareEdit({
      ...formState,
      [field]: { ...formState[field], ...change },
    });
  }

  function clear() {
    prepareEdit({
      ...formState,
      activePower: { ...formState.activePower, value: "" },
      current: { ...formState.current, value: "" },
      length: { ...formState.length, value: "" },
      manualSectionSquareMillimetres: "",
      maximumVoltageDropPercent: "",
      minimumSectionSquareMillimetres: "",
      powerFactor: "",
      temperatureCelsius: "",
      voltage: { ...formState.voltage, value: "" },
    });
  }

  async function copyResult() {
    if (!result) return;
    const selection = result.formatted.selection;
    const text = selection
      ? [
          result.formatted.primaryMessage,
          selection.section,
          `I = ${result.formatted.current}`,
          `ΔV = ${selection.voltageDrop} (${selection.voltageDropPercent})`,
          `Tensão final = ${selection.loadVoltage}`,
          "Ampacidade, método/agrupamento, curto-circuito e proteção: não verificados.",
        ].join(" | ")
      : `${result.formatted.primaryMessage} | Nenhuma seção cadastrada atende aos critérios suportados.`;
    const copied = await copyText(
      { writeText: (value) => navigator.clipboard.writeText(value) },
      text,
    );
    setNotice(copied.ok ? "Resultado copiado." : copied.issues[0].message);
  }

  async function share() {
    const sharedUrl = createEle04ShareUrl(
      `${window.location.origin}${window.location.pathname}`,
      formState,
    );
    if (!sharedUrl.ok) {
      setErrors(sharedUrl.issues);
      setExecutionState("error");
      return;
    }
    const shared = await shareOrCopy(createBrowserShareAdapter(), {
      text: "Seleção assistida de seção preparada no NEXACT Tools",
      title: "Seleção assistida de seção de condutores",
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

  const voltageQuantity = getElectricalQuantity("voltage");
  const currentQuantity = getElectricalQuantity("current");
  const powerQuantity = getElectricalQuantity("active-power");
  const isAc = formState.system !== "dc";
  const usesCalculatedCurrent = formState.currentSource === "active-power";
  return (
    <ToolFrameworkShell
      actions={
        <ToolActionBar
          disabled={executionState === "processing"}
          onClear={clear}
          onCopy={result ? copyResult : undefined}
          onReset={() => prepareEdit(freshDefaultEle04State())}
          onShare={share}
          showExport={false}
        />
      }
      errors={errors.filter((issue) => !issue.field)}
      help={<Ele04Help />}
      result={
        result ? (
          <div className="space-y-6">
            <div
              className={`rounded-xl border p-5 ${
                result.canonical.selection
                  ? "border-emerald-200 bg-emerald-50 text-emerald-950"
                  : "border-red-200 bg-red-50 text-red-950"
              }`}
            >
              <p className="text-lg font-bold">
                {result.formatted.primaryMessage}
              </p>
              <p className="mt-2 text-sm leading-relaxed">
                A seção indicada é uma seleção assistida segundo os critérios
                efetivamente verificados pela ferramenta. Não representa, por si
                só, dimensionamento completo ou conformidade normativa da
                instalação.
              </p>
            </div>

            {result.formatted.selection ? (
              <>
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {[
                    ["Seção candidata", result.formatted.selection.section],
                    ["Material", result.formatted.material],
                    ["Corrente", result.formatted.current],
                    ["Comprimento — um sentido", result.formatted.length],
                    ["Resistência", result.formatted.selection.resistance],
                    ["Queda de tensão", result.formatted.selection.voltageDrop],
                    [
                      "Queda percentual",
                      result.formatted.selection.voltageDropPercent,
                    ],
                    [
                      "Tensão estimada na carga",
                      result.formatted.selection.loadVoltage,
                    ],
                    ["Margem para o limite", result.formatted.selection.margin],
                  ].map(([label, value]) => (
                    <div
                      className="rounded-xl border border-slate-200 bg-white p-4"
                      key={label}
                    >
                      <p className="text-sm text-content-secondary">{label}</p>
                      <p className="mt-1 break-words text-lg font-bold text-content-primary">
                        {value}
                      </p>
                    </div>
                  ))}
                </div>
                <SelectionDiagram result={result.canonical} />
              </>
            ) : (
              <p className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-content-secondary">
                Nenhuma seção cadastrada entre 0,5 mm² e 300 mm² satisfaz
                simultaneamente o limite de queda e a seção mínima informados.
                Revise os dados ou faça uma análise técnica fora do catálogo.
              </p>
            )}

            <section aria-labelledby="ele04-verification-title">
              <h3
                className="text-lg font-bold text-content-primary"
                id="ele04-verification-title"
              >
                Matriz de verificação
              </h3>
              <p className="mt-2 text-sm text-content-secondary">
                NOT_CHECKED significa não verificado e nunca deve ser
                interpretado como PASS.
              </p>
              <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                  <thead className="bg-slate-100">
                    <tr>
                      <th className="px-4 py-3" scope="col">
                        Critério
                      </th>
                      <th className="px-4 py-3" scope="col">
                        Estado
                      </th>
                      <th className="px-4 py-3" scope="col">
                        Evidência
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.canonical.verificationMatrix.map((criterion) => (
                      <tr
                        className="border-t border-slate-200 bg-white"
                        key={criterion.id}
                      >
                        <th
                          className="px-4 py-3 font-semibold text-content-primary"
                          scope="row"
                        >
                          {criterion.label}
                        </th>
                        <td className="px-4 py-3">
                          <CriterionPill state={criterion.state} />
                        </td>
                        <td className="px-4 py-3 text-content-secondary">
                          {criterion.detail}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section aria-labelledby="ele04-comparison-title">
              <h3
                className="text-lg font-bold text-content-primary"
                id="ele04-comparison-title"
              >
                Comparação de seções cadastradas
              </h3>
              <p className="mt-2 text-sm text-content-secondary">
                Seções vizinhas são mostradas para comparação. Uma seção maior
                não é classificada automaticamente como melhor.
              </p>
              <div className="mt-3">
                <CandidateTable candidates={result.formatted.comparison} />
              </div>
            </section>

            {result.formatted.manualAnalysis ? (
              <section aria-labelledby="ele04-manual-title">
                <h3
                  className="text-lg font-bold text-content-primary"
                  id="ele04-manual-title"
                >
                  Análise de seção manual
                </h3>
                <p className="mt-2 text-sm text-content-secondary">
                  Entrada manual analisada separadamente; ela não altera nem
                  integra automaticamente o catálogo de seções comerciais.
                </p>
                <div className="mt-3">
                  <CandidateTable
                    candidates={[result.formatted.manualAnalysis]}
                  />
                </div>
              </section>
            ) : null}

            <div className="rounded-xl border border-amber-300 bg-amber-50 p-5 text-amber-950">
              <p className="font-bold">Verificações ausentes nesta versão</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                {result.canonical.missingChecks.map((check) => (
                  <li key={check}>{check}: não verificada.</li>
                ))}
              </ul>
            </div>
          </div>
        ) : undefined
      }
      state={executionState}
      title="Seleção assistida de seção de condutores"
    >
      <form
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          void execute(formState);
        }}
      >
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-950">
          A ferramenta verifica queda de tensão e seção mínima opcional. Não
          assume limite normativo: o limite percentual é uma escolha explícita
          do usuário.
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <SelectToolInput
            id="ele04-system"
            label="Sistema"
            onValueChange={(system) =>
              prepareEdit({
                ...formState,
                system: system as Ele04FormState["system"],
              })
            }
            options={[
              { label: "Corrente contínua (CC)", value: "dc" },
              { label: "CA monofásica", value: "single-phase" },
              {
                label: "CA trifásica equilibrada",
                value: "three-phase-balanced",
              },
            ]}
            value={formState.system}
          />
          <SelectToolInput
            id="ele04-current-source"
            label="Origem da corrente"
            onValueChange={(currentSource) =>
              prepareEdit({
                ...formState,
                currentSource: currentSource as Ele04FormState["currentSource"],
              })
            }
            options={[
              { label: "Corrente informada", value: "direct" },
              { label: "Calcular pela potência ativa", value: "active-power" },
            ]}
            value={formState.currentSource}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-4">
            <TextToolInput
              autoComplete="off"
              error={errors.find((issue) => issue.field === "voltage")?.message}
              id="ele04-voltage"
              inputMode="decimal"
              label={
                formState.system === "three-phase-balanced"
                  ? "Tensão nominal de linha (fase-fase)"
                  : "Tensão nominal"
              }
              onValueChange={(value) => updateValue("voltage", { value })}
              value={formState.voltage.value}
            />
            <UnitSelectToolInput
              id="ele04-voltage-unit"
              label="Unidade da tensão"
              onValueChange={(unitId) => updateValue("voltage", { unitId })}
              options={voltageQuantity.units.map((unit) => ({
                label: `${unit.name} (${unit.symbol})`,
                value: unit.id,
              }))}
              value={formState.voltage.unitId ?? "v"}
            />
          </div>
          <div className="space-y-4">
            {usesCalculatedCurrent ? (
              <>
                <TextToolInput
                  autoComplete="off"
                  error={
                    errors.find((issue) => issue.field === "activePower")
                      ?.message
                  }
                  id="ele04-active-power"
                  inputMode="decimal"
                  label="Potência ativa"
                  onValueChange={(value) =>
                    updateValue("activePower", { value })
                  }
                  value={formState.activePower.value}
                />
                <UnitSelectToolInput
                  id="ele04-active-power-unit"
                  label="Unidade da potência ativa"
                  onValueChange={(unitId) =>
                    updateValue("activePower", { unitId })
                  }
                  options={powerQuantity.units.map((unit) => ({
                    label: `${unit.name} (${unit.symbol})`,
                    value: unit.id,
                  }))}
                  value={formState.activePower.unitId ?? "kw"}
                />
              </>
            ) : (
              <>
                <TextToolInput
                  autoComplete="off"
                  error={
                    errors.find((issue) => issue.field === "current")?.message
                  }
                  id="ele04-current"
                  inputMode="decimal"
                  label={
                    formState.system === "three-phase-balanced"
                      ? "Corrente de linha"
                      : "Corrente"
                  }
                  onValueChange={(value) => updateValue("current", { value })}
                  value={formState.current.value}
                />
                <UnitSelectToolInput
                  id="ele04-current-unit"
                  label="Unidade da corrente"
                  onValueChange={(unitId) => updateValue("current", { unitId })}
                  options={currentQuantity.units.map((unit) => ({
                    label: `${unit.name} (${unit.symbol})`,
                    value: unit.id,
                  }))}
                  value={formState.current.unitId ?? "a"}
                />
              </>
            )}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-4">
            <TextToolInput
              autoComplete="off"
              error={errors.find((issue) => issue.field === "length")?.message}
              help="Comprimento físico do trecho em um sentido. Não dobre manualmente."
              id="ele04-length"
              inputMode="decimal"
              label="Comprimento do trecho — um sentido"
              onValueChange={(value) => updateValue("length", { value })}
              value={formState.length.value}
            />
            <UnitSelectToolInput
              id="ele04-length-unit"
              label="Unidade do comprimento"
              onValueChange={(unitId) => updateValue("length", { unitId })}
              options={[
                { label: "metro (m)", value: "m" },
                { label: "quilômetro (km)", value: "km" },
              ]}
              value={formState.length.unitId ?? "m"}
            />
          </div>
          <div className="grid gap-4">
            <TextToolInput
              autoComplete="off"
              error={
                errors.find((issue) => issue.field === "maximumVoltageDrop")
                  ?.message
              }
              help="Escolha do usuário; nenhuma origem normativa é presumida."
              id="ele04-drop-limit"
              inputMode="decimal"
              label="Limite de queda de tensão (%)"
              onValueChange={(maximumVoltageDropPercent) =>
                prepareEdit({ ...formState, maximumVoltageDropPercent })
              }
              value={formState.maximumVoltageDropPercent}
            />
            <TextToolInput
              autoComplete="off"
              error={
                errors.find((issue) => issue.field === "minimumSection")
                  ?.message
              }
              help="Opcional. Atua como restrição adicional, sem presumir origem normativa."
              id="ele04-minimum-section"
              inputMode="decimal"
              label="Seção mínima informada (mm²)"
              list="ele04-commercial-sections"
              onValueChange={(minimumSectionSquareMillimetres) =>
                prepareEdit({ ...formState, minimumSectionSquareMillimetres })
              }
              value={formState.minimumSectionSquareMillimetres}
            />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <SelectToolInput
            id="ele04-material"
            label="Material do condutor"
            onValueChange={(material) =>
              prepareEdit({
                ...formState,
                material: material as Ele04FormState["material"],
              })
            }
            options={Object.values(ELE03_MATERIALS).map((material) => ({
              label: material.label,
              value: material.id,
            }))}
            value={formState.material}
          />
          <TextToolInput
            autoComplete="off"
            error={
              errors.find((issue) => issue.field === "temperature")?.message
            }
            help="Temperatura usada apenas no modelo resistivo, não como fator normativo de ampacidade."
            id="ele04-temperature"
            inputMode="decimal"
            label="Temperatura do condutor (°C)"
            onValueChange={(temperatureCelsius) =>
              prepareEdit({ ...formState, temperatureCelsius })
            }
            value={formState.temperatureCelsius}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {isAc ? (
            <TextToolInput
              autoComplete="off"
              error={
                errors.find((issue) => issue.field === "powerFactor")?.message
              }
              help="Valor maior que zero e menor ou igual a 1."
              id="ele04-power-factor"
              inputMode="decimal"
              label="Fator de potência (FP)"
              onValueChange={(powerFactor) =>
                prepareEdit({ ...formState, powerFactor })
              }
              value={formState.powerFactor}
            />
          ) : (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-content-secondary">
              Em corrente contínua, FP = 1 e não é solicitado.
            </div>
          )}
          <SelectToolInput
            id="ele04-precision"
            label="Precisão de apresentação"
            onValueChange={(precision) =>
              prepareEdit({ ...formState, precision: Number(precision) })
            }
            options={precisionOptions}
            value={String(formState.precision)}
          />
        </div>

        <TextToolInput
          autoComplete="off"
          error={
            errors.find((issue) => issue.field === "manualSection")?.message
          }
          help="Opcional. Calcula uma seção informada por você e identifica se ela consta no catálogo, sem promovê-la à seleção comercial."
          id="ele04-manual-section"
          inputMode="decimal"
          label="Seção manual para análise (mm²)"
          list="ele04-commercial-sections"
          onValueChange={(manualSectionSquareMillimetres) =>
            prepareEdit({ ...formState, manualSectionSquareMillimetres })
          }
          value={formState.manualSectionSquareMillimetres}
        />
        <datalist id="ele04-commercial-sections">
          {commercialSectionOptions.map((section) => (
            <option key={section} value={section} />
          ))}
        </datalist>

        <Button disabled={executionState === "processing"} type="submit">
          {executionState === "processing"
            ? "Selecionando…"
            : "Selecionar seção"}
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

function Ele04Help() {
  return (
    <div className="space-y-6">
      <section>
        <h2 className="font-bold text-content-primary">Escopo da seleção</h2>
        <p className="mt-3">
          A engine deriva a corrente pelo contrato compartilhado da ELE-02
          quando solicitado e avalia cada seção pelo solver resistivo da ELE-03.
          A menor seção cadastrada que atende ao limite de queda escolhido e à
          seção mínima opcional é apresentada como candidata.
        </p>
      </section>
      <section>
        <h2 className="font-bold text-content-primary">Catálogo de seções</h2>
        <p className="mt-3">
          Série inicial: 0,5; 0,75; 1; 1,5; 2,5; 4; 6; 10; 16; 25; 35; 50; 70;
          95; 120; 150; 185; 240 e 300 mm². A série é um catálogo técnico de
          seções nominais, não uma tabela de ampacidade nem garantia de
          disponibilidade comercial para toda construção/material.
        </p>
      </section>
      <section>
        <h2 className="font-bold text-content-primary">
          Verificações não realizadas
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>
            Capacidade de condução de corrente: não verificada nesta versão.
          </li>
          <li>Suportabilidade térmica ao curto-circuito: não verificada.</li>
          <li>Coordenação com dispositivo de proteção: não verificada.</li>
          <li>
            Método de instalação, isolação, agrupamento, ambiente e fatores de
            correção: não verificados.
          </li>
          <li>
            A temperatura informada corrige resistividade; não é fator normativo
            de ampacidade.
          </li>
        </ul>
      </section>
      <section>
        <h2 className="font-bold text-content-primary">
          Referências e proveniência
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>
            <a
              className="font-semibold text-brand-700 underline"
              href="https://webstore.iec.ch/en/publication/71891"
              rel="noreferrer"
              target="_blank"
            >
              IEC 60228:2023, edição 4.0
            </a>{" "}
            — domínio de seções nominais métricas; nenhuma tabela protegida é
            reproduzida.
          </li>
          <li>
            <a
              className="font-semibold text-brand-700 underline"
              href="https://www.nexans.com.br/pt/products/Construction/Insulated-copper-cables-for-low-voltage/Standard.cables.for.general.use/Nexans-HEP37553.html"
              rel="noreferrer"
              target="_blank"
            >
              Nexans — dados de produto
            </a>{" "}
            — confirmação da faixa comercial adotada.
          </li>
          <li>
            <a
              className="font-semibold text-brand-700 underline"
              href="https://nvlpubs.nist.gov/nistpubs/Legacy/hb/nbshandbook100.pdf"
              rel="noreferrer"
              target="_blank"
            >
              NIST Handbook 100
            </a>{" "}
            — propriedades do cobre recozido.
          </li>
          <li>
            <a
              className="font-semibold text-brand-700 underline"
              href="https://www.aluminum.org/sites/default/files/2022-12/Table_16.3.pdf"
              rel="noreferrer"
              target="_blank"
            >
              Aluminum Association
            </a>{" "}
            — condutividade do alumínio 1350.
          </li>
        </ul>
      </section>
      <section>
        <h2 className="font-bold text-content-primary">Segurança conceitual</h2>
        <p className="mt-3 font-semibold text-content-primary">
          A seção indicada é uma seleção assistida segundo os critérios
          efetivamente verificados pela ferramenta. Não representa, por si só,
          dimensionamento completo ou conformidade normativa da instalação.
        </p>
      </section>
      <section>
        <h2 className="font-bold text-content-primary">Privacidade</h2>
        <p className="mt-3">
          O cálculo ocorre localmente. Entradas e resultados não são enviados ao
          backend ou analytics; o link inclui somente estado escalar após a ação
          explícita Compartilhar.
        </p>
      </section>
    </div>
  );
}
