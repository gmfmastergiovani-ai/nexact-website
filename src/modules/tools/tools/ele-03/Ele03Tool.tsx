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

import { getElectricalQuantity } from "../ele-01/matrix";
import { CircuitDiagram } from "./CircuitDiagram";
import { loadEle03Engine } from "./load";
import { ELE03_MATERIALS } from "./materials";
import { ELE03_COMMON_SECTIONS, freshDefaultEle03State } from "./model";
import { createEle03ShareUrl, parseEle03ShareUrl } from "./share";
import type {
  Ele03CanonicalResult,
  Ele03FormState,
  Ele03FormattedResult,
  Ele03RawValue,
} from "./types";

const precisionOptions = Array.from({ length: 9 }, (_, precision) => ({
  label: `${precision} ${precision === 1 ? "casa" : "casas"}`,
  value: String(precision),
}));

export function Ele03Tool() {
  const [formState, setFormState] = useState<Ele03FormState>(
    freshDefaultEle03State,
  );
  const [executionState, setExecutionState] = useState<
    "error" | "idle" | "processing" | "success"
  >("idle");
  const [errors, setErrors] = useState<readonly ToolIssue[]>([]);
  const [result, setResult] = useState<{
    canonical: Ele03CanonicalResult;
    formatted: Ele03FormattedResult;
  }>();
  const [notice, setNotice] = useState("");

  const execute = useCallback(async (state: Ele03FormState) => {
    setExecutionState("processing");
    setErrors([]);
    setNotice("");
    const engine = await loadEle03Engine();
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
      const shared = parseEle03ShareUrl(url.toString());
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

  function prepareEdit(next: Ele03FormState) {
    setFormState(next);
    setResult(undefined);
    setErrors([]);
    setNotice("");
    setExecutionState("idle");
  }

  function updateValue(
    field: "activePower" | "current" | "length" | "voltage",
    change: Partial<Ele03RawValue>,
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
      powerFactor: "",
      sectionSquareMillimetres: "",
      temperatureCelsius: "",
      voltage: { ...formState.voltage, value: "" },
    });
  }

  async function copyResult() {
    if (!result) return;
    const copied = await copyText(
      { writeText: (value) => navigator.clipboard.writeText(value) },
      result.formatted.values.map((value) => value.text).join(" | "),
    );
    setNotice(copied.ok ? "Resultados copiados." : copied.issues[0].message);
  }

  async function share() {
    const sharedUrl = createEle03ShareUrl(
      `${window.location.origin}${window.location.pathname}`,
      formState,
    );
    if (!sharedUrl.ok) {
      setErrors(sharedUrl.issues);
      setExecutionState("error");
      return;
    }
    const shared = await shareOrCopy(createBrowserShareAdapter(), {
      text: "Cálculo de queda de tensão preparado no NEXACT Tools",
      title: "Queda de tensão",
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
          onReset={() => prepareEdit(freshDefaultEle03State())}
          onShare={share}
          showExport={false}
        />
      }
      errors={errors.filter((issue) => !issue.field)}
      help={<Ele03Help />}
      result={
        result ? (
          <div className="space-y-6">
            {result.formatted.currentNotice ? (
              <p className="rounded-lg border border-cyan-200 bg-cyan-50 p-4 font-semibold text-cyan-900">
                {result.formatted.currentNotice}
              </p>
            ) : null}
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {result.formatted.values.map((value) => (
                <div
                  className="rounded-xl border border-slate-200 bg-white p-4"
                  key={value.label}
                >
                  <p className="text-sm text-content-secondary">
                    {value.label}
                  </p>
                  <p className="mt-1 break-words text-xl font-bold text-content-primary">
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
                {result.formatted.assumptions.map((assumption) => (
                  <li key={assumption}>{assumption}</li>
                ))}
              </ul>
            </div>
            <CircuitDiagram result={result.canonical} />
          </div>
        ) : undefined
      }
      state={executionState}
      title="Queda de tensão em circuitos elétricos"
    >
      <form
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          void execute(formState);
        }}
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <SelectToolInput
            id="ele03-system"
            label="Sistema"
            onValueChange={(system) =>
              prepareEdit({
                ...formState,
                system: system as Ele03FormState["system"],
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
            id="ele03-current-source"
            label="Origem da corrente"
            onValueChange={(currentSource) =>
              prepareEdit({
                ...formState,
                currentSource: currentSource as Ele03FormState["currentSource"],
              })
            }
            options={[
              { label: "Corrente informada", value: "direct" },
              {
                label: "Calcular pela potência ativa",
                value: "active-power",
              },
            ]}
            value={formState.currentSource}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-4">
            <TextToolInput
              autoComplete="off"
              error={errors.find((issue) => issue.field === "voltage")?.message}
              id="ele03-voltage"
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
              id="ele03-voltage-unit"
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
                  id="ele03-active-power"
                  inputMode="decimal"
                  label="Potência ativa"
                  onValueChange={(value) =>
                    updateValue("activePower", { value })
                  }
                  value={formState.activePower.value}
                />
                <UnitSelectToolInput
                  id="ele03-active-power-unit"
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
                  id="ele03-current"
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
                  id="ele03-current-unit"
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
              help="Informe o comprimento físico do trecho em um sentido. Não dobre manualmente."
              id="ele03-length"
              inputMode="decimal"
              label="Comprimento do trecho — um sentido"
              onValueChange={(value) => updateValue("length", { value })}
              value={formState.length.value}
            />
            <UnitSelectToolInput
              id="ele03-length-unit"
              label="Unidade do comprimento"
              onValueChange={(unitId) => updateValue("length", { unitId })}
              options={[
                { label: "metro (m)", value: "m" },
                { label: "quilômetro (km)", value: "km" },
              ]}
              value={formState.length.unitId ?? "m"}
            />
          </div>
          <div>
            <TextToolInput
              autoComplete="off"
              error={errors.find((issue) => issue.field === "section")?.message}
              help="Entrada manual em mm²; a lista contém apenas valores usuais e não implica dimensionamento normativo."
              id="ele03-section"
              inputMode="decimal"
              label="Seção do condutor (mm²)"
              list="ele03-common-sections"
              onValueChange={(sectionSquareMillimetres) =>
                prepareEdit({ ...formState, sectionSquareMillimetres })
              }
              value={formState.sectionSquareMillimetres}
            />
            <datalist id="ele03-common-sections">
              {ELE03_COMMON_SECTIONS.map((section) => (
                <option key={section} value={section} />
              ))}
            </datalist>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <SelectToolInput
            id="ele03-material"
            label="Material do condutor"
            onValueChange={(material) =>
              prepareEdit({
                ...formState,
                material: material as Ele03FormState["material"],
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
            help="Temperatura do condutor, entre 10 °C e 100 °C; referência das propriedades: 20 °C."
            id="ele03-temperature"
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
              id="ele03-power-factor"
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
            id="ele03-precision"
            label="Precisão de apresentação"
            onValueChange={(precision) =>
              prepareEdit({ ...formState, precision: Number(precision) })
            }
            options={precisionOptions}
            value={String(formState.precision)}
          />
        </div>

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

function Ele03Help() {
  return (
    <div className="space-y-6">
      <section>
        <h2 className="font-bold text-content-primary">Modelo e fórmulas</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>Resistência de um condutor: R = ρₜ × L ÷ S.</li>
          <li>CC: ΔV = 2 × I × R.</li>
          <li>CA monofásica resistiva: ΔV = 2 × I × R × FP.</li>
          <li>
            CA trifásica equilibrada: ΔV = √3 × Iₗ × R × FP, com tensão
            fase-fase e corrente de linha.
          </li>
          <li>
            O comprimento é sempre o trecho físico em um sentido; a engine
            aplica o fator correspondente.
          </li>
        </ul>
      </section>
      <section>
        <h2 className="font-bold text-content-primary">
          Materiais e temperatura
        </h2>
        <p className="mt-3">
          A 20 °C: cobre recozido 100% IACS usa ρ = 0,017241 Ω·mm²/m e α =
          0,00393 °C⁻¹; alumínio 1350 61% IACS usa ρ = 0,028264 Ω·mm²/m e α =
          0,0039 °C⁻¹. A correção linear é limitada a 10–100 °C.
        </p>
      </section>
      <section>
        <h2 className="font-bold text-content-primary">Reatância adiada</h2>
        <p className="mt-3">
          Esta primeira versão não presume uma reatância genérica. X depende da
          geometria, formação, instalação e dados do cabo; um modo R/X só deve
          entrar quando esses parâmetros forem explícitos e testáveis.
        </p>
      </section>
      <section>
        <h2 className="font-bold text-content-primary">Referências</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>
            <a
              className="font-semibold text-brand-700 underline"
              href="https://nvlpubs.nist.gov/nistpubs/Legacy/hb/nbshandbook100.pdf"
              rel="noreferrer"
              target="_blank"
            >
              NIST Handbook 100 — Copper Wire Tables
            </a>
          </li>
          <li>
            <a
              className="font-semibold text-brand-700 underline"
              href="https://nvlpubs.nist.gov/nistpubs/Legacy/circ/nbscircular76.pdf"
              rel="noreferrer"
              target="_blank"
            >
              NIST Circular 76 — Aluminum and Its Light Alloys
            </a>
          </li>
          <li>
            <a
              className="font-semibold text-brand-700 underline"
              href="https://www.aluminum.org/sites/default/files/2022-12/Table_16.3.pdf"
              rel="noreferrer"
              target="_blank"
            >
              Aluminum Association — conductivity and equivalent resistivity
            </a>
          </li>
          <li>
            <a
              className="font-semibold text-brand-700 underline"
              href="https://webstore.iec.ch/en/publication/1065"
              rel="noreferrer"
              target="_blank"
            >
              IEC 60228 — conductors of insulated cables
            </a>
          </li>
        </ul>
      </section>
      <section>
        <h2 className="font-bold text-content-primary">
          Limitações e segurança
        </h2>
        <p className="mt-3">
          Esta ferramenta calcula queda de tensão pelo modelo indicado. Não
          verifica capacidade de condução de corrente, curto-circuito, proteção,
          método de instalação ou conformidade normativa do condutor. Não
          seleciona automaticamente a seção e não substitui projeto, verificação
          normativa nem responsabilidade profissional.
        </p>
      </section>
      <section>
        <h2 className="font-bold text-content-primary">Privacidade</h2>
        <p className="mt-3">
          O cálculo ocorre localmente no navegador. Entradas e resultados não
          são enviados ao backend ou analytics; o link só inclui valores
          escalares após a ação explícita Compartilhar.
        </p>
      </section>
    </div>
  );
}
