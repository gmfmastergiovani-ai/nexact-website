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

import { loadEle01CalculationEngine, loadEle01ConversionEngine } from "./load";
import { ELECTRICAL_QUANTITIES, getElectricalQuantity } from "./matrix";
import {
  defaultEle01State,
  ELECTRICAL_CALCULATION_MODELS,
  getElectricalCalculationModel,
  stateForCalculationModel,
  stateForElectricalQuantity,
} from "./model";
import { createEle01ShareUrl, parseEle01ShareUrl } from "./share";
import type {
  Ele01FormState,
  Ele01Mode,
  ElectricalCalculationVariableId,
} from "./types";

const precisionOptions = Array.from({ length: 9 }, (_, precision) => ({
  label: `${precision} ${precision === 1 ? "casa" : "casas"}`,
  value: String(precision),
}));

type DisplayedResult = {
  assumption?: string;
  formula?: string;
  resultText: string;
  subtitle: string;
};

export function Ele01Tool() {
  const { recordRecent } = useNxtLocalState();
  const [formState, setFormState] = useState<Ele01FormState>({
    ...defaultEle01State,
    calculationValues: { ...defaultEle01State.calculationValues },
  });
  const [executionState, setExecutionState] = useState<
    "error" | "idle" | "processing" | "success"
  >("idle");
  const [errors, setErrors] = useState<readonly ToolIssue[]>([]);
  const [result, setResult] = useState<DisplayedResult>();
  const [notice, setNotice] = useState("");

  const conversionQuantity = getElectricalQuantity(formState.quantityId);
  const calculationModel = getElectricalCalculationModel(formState.modelId);
  const resultQuantity = getElectricalQuantity(
    calculationModel.resultQuantityId,
  );

  const execute = useCallback(
    async (state: Ele01FormState) => {
      setExecutionState("processing");
      setErrors([]);
      setNotice("");
      if (state.mode === "converter") {
        const engine = await loadEle01ConversionEngine();
        const execution = await engine.run({
          fromUnitId: state.fromUnitId,
          precision: state.precision,
          quantityId: state.quantityId,
          toUnitId: state.toUnitId,
          value: state.conversionValue,
        });
        if (!execution.ok) {
          setResult(undefined);
          setErrors(execution.issues);
          setExecutionState("error");
          return;
        }
        setResult({
          resultText: execution.formatted.resultText,
          subtitle: execution.formatted.unitName,
        });
      } else {
        const engine = await loadEle01CalculationEngine();
        const execution = await engine.run({
          modelId: state.modelId,
          precision: state.precision,
          resultUnitId: state.resultUnitId,
          values: state.calculationValues,
        });
        if (!execution.ok) {
          setResult(undefined);
          setErrors(execution.issues);
          setExecutionState("error");
          return;
        }
        setResult({
          assumption: execution.formatted.assumption,
          formula: execution.formatted.formula,
          resultText: execution.formatted.resultText,
          subtitle: getElectricalQuantity(
            getElectricalCalculationModel(state.modelId).resultQuantityId,
          ).name,
        });
      }
      setExecutionState("success");
      recordRecent("calculadora-grandezas-eletricas");
    },
    [recordRecent],
  );

  useEffect(() => {
    const handle = window.setTimeout(() => {
      const url = new URL(window.location.href);
      if (!url.searchParams.has("nxt_v")) return;
      const shared = parseEle01ShareUrl(url.toString());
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

  function prepareEdit(next: Ele01FormState) {
    setFormState(next);
    setResult(undefined);
    setErrors([]);
    setNotice("");
    setExecutionState("idle");
  }

  function setMode(mode: Ele01Mode) {
    prepareEdit({ ...formState, mode });
  }

  function updateCalculationValue(
    field: ElectricalCalculationVariableId,
    change: { unitId?: string; value?: string },
  ) {
    const current = formState.calculationValues[field];
    prepareEdit({
      ...formState,
      calculationValues: {
        ...formState.calculationValues,
        [field]: { ...current, ...change },
      },
    });
  }

  function clear() {
    if (formState.mode === "converter") {
      prepareEdit({ ...formState, conversionValue: "" });
      return;
    }
    const cleared = { ...formState.calculationValues };
    for (const field of calculationModel.fields) {
      cleared[field.id] = { ...cleared[field.id], value: "" };
    }
    prepareEdit({ ...formState, calculationValues: cleared });
  }

  function reset() {
    prepareEdit({
      ...defaultEle01State,
      calculationValues: { ...defaultEle01State.calculationValues },
    });
  }

  async function copyResult() {
    if (!result) return;
    const copied = await copyText(
      { writeText: (value) => navigator.clipboard.writeText(value) },
      result.resultText,
    );
    setNotice(copied.ok ? "Resultado copiado." : copied.issues[0].message);
  }

  async function share() {
    const baseUrl = `${window.location.origin}${window.location.pathname}`;
    const sharedUrl = createEle01ShareUrl(baseUrl, formState);
    if (!sharedUrl.ok) {
      setErrors(sharedUrl.issues);
      setExecutionState("error");
      return;
    }
    const shared = await shareOrCopy(createBrowserShareAdapter(), {
      text: "Cálculo elétrico preparado no NEXACT Tools",
      title: "Calculadora de grandezas elétricas",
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

  const hasShareableValue =
    formState.mode === "converter"
      ? Boolean(formState.conversionValue.trim())
      : calculationModel.fields.every((field) =>
          Boolean(formState.calculationValues[field.id].value.trim()),
        );

  return (
    <ToolFrameworkShell
      actions={
        <ToolActionBar
          disabled={executionState === "processing"}
          onClear={clear}
          onCopy={result ? copyResult : undefined}
          onReset={reset}
          onShare={hasShareableValue ? share : undefined}
          showExport={false}
        />
      }
      errors={errors.filter((issue) => !issue.field)}
      help={<Ele01Help />}
      result={
        result ? (
          <div className="space-y-3">
            <p className="break-words text-3xl font-bold tracking-tight text-content-primary sm:text-4xl">
              {result.resultText}
            </p>
            <p className="text-sm text-content-secondary">{result.subtitle}</p>
            {result.formula ? (
              <p className="font-semibold text-content-primary">
                Relação aplicada: {result.formula}
              </p>
            ) : null}
            {result.assumption ? (
              <p className="border-warning-200 text-warning-900 rounded-lg border bg-warning-50 p-3 text-sm">
                Hipótese: {result.assumption}
              </p>
            ) : null}
          </div>
        ) : undefined
      }
      state={executionState}
      title="Grandezas elétricas"
    >
      <div
        aria-label="Modo da ferramenta"
        className="grid gap-2 sm:grid-cols-2"
        role="group"
      >
        <Button
          aria-pressed={formState.mode === "converter"}
          onClick={() => setMode("converter")}
          variant={formState.mode === "converter" ? "primary" : "outline"}
        >
          Converter unidades
        </Button>
        <Button
          aria-pressed={formState.mode === "calculator"}
          onClick={() => setMode("calculator")}
          variant={formState.mode === "calculator" ? "primary" : "outline"}
        >
          Calcular relações
        </Button>
      </div>

      <form
        className="mt-6 space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          void execute(formState);
        }}
      >
        {formState.mode === "converter" ? (
          <>
            <SelectToolInput
              id="ele01-quantity"
              label="Grandeza"
              onValueChange={(value) =>
                prepareEdit(
                  stateForElectricalQuantity(
                    value as Ele01FormState["quantityId"],
                    formState,
                  ),
                )
              }
              options={ELECTRICAL_QUANTITIES.map((quantity) => ({
                label: quantity.name,
                value: quantity.id,
              }))}
              value={formState.quantityId}
            />
            <TextToolInput
              autoComplete="off"
              error={
                errors.find((issue) => issue.field === "conversion-value")
                  ?.message
              }
              help="Aceita vírgula decimal e notação científica, por exemplo 1,2e-6."
              id="ele01-conversion-value"
              inputMode="decimal"
              label="Valor"
              onValueChange={(conversionValue) =>
                prepareEdit({ ...formState, conversionValue })
              }
              placeholder="Ex.: 1,5"
              value={formState.conversionValue}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <UnitSelectToolInput
                id="ele01-from"
                label="Unidade de origem"
                onValueChange={(fromUnitId) =>
                  prepareEdit({ ...formState, fromUnitId })
                }
                options={conversionQuantity.units.map((unit) => ({
                  label: `${unit.name} (${unit.symbol})`,
                  value: unit.id,
                }))}
                value={formState.fromUnitId}
              />
              <UnitSelectToolInput
                id="ele01-to"
                label="Unidade de destino"
                onValueChange={(toUnitId) =>
                  prepareEdit({ ...formState, toUnitId })
                }
                options={conversionQuantity.units.map((unit) => ({
                  label: `${unit.name} (${unit.symbol})`,
                  value: unit.id,
                }))}
                value={formState.toUnitId}
              />
            </div>
          </>
        ) : (
          <>
            <SelectToolInput
              id="ele01-model"
              label="Relação"
              onValueChange={(value) =>
                prepareEdit(
                  stateForCalculationModel(
                    value as Ele01FormState["modelId"],
                    formState,
                  ),
                )
              }
              options={ELECTRICAL_CALCULATION_MODELS.map((model) => ({
                label: `${model.label} — ${model.formula}`,
                value: model.id,
              }))}
              value={formState.modelId}
            />
            <p className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-content-secondary">
              <strong className="text-content-primary">Hipótese:</strong>{" "}
              {calculationModel.assumption}
            </p>
            <div className="grid gap-5 sm:grid-cols-2">
              {calculationModel.fields.map((field) => {
                const quantity = getElectricalQuantity(field.quantityId);
                const current = formState.calculationValues[field.id];
                return (
                  <div className="space-y-4" key={field.id}>
                    <TextToolInput
                      autoComplete="off"
                      error={
                        errors.find((issue) => issue.field === field.id)
                          ?.message
                      }
                      help="Informe uma magnitude igual ou maior que zero."
                      id={`ele01-${field.id}`}
                      inputMode="decimal"
                      label={field.label}
                      onValueChange={(value) =>
                        updateCalculationValue(field.id, { value })
                      }
                      placeholder="Ex.: 220"
                      value={current.value}
                    />
                    <UnitSelectToolInput
                      id={`ele01-${field.id}-unit`}
                      label={`Unidade de ${field.label}`}
                      onValueChange={(unitId) =>
                        updateCalculationValue(field.id, { unitId })
                      }
                      options={quantity.units.map((unit) => ({
                        label: `${unit.name} (${unit.symbol})`,
                        value: unit.id,
                      }))}
                      value={current.unitId}
                    />
                  </div>
                );
              })}
            </div>
            <UnitSelectToolInput
              id="ele01-result-unit"
              label="Unidade do resultado"
              onValueChange={(resultUnitId) =>
                prepareEdit({ ...formState, resultUnitId })
              }
              options={resultQuantity.units.map((unit) => ({
                label: `${unit.name} (${unit.symbol})`,
                value: unit.id,
              }))}
              value={formState.resultUnitId}
            />
          </>
        )}

        <SelectToolInput
          id="ele01-precision"
          label="Precisão de apresentação"
          onValueChange={(precision) =>
            prepareEdit({ ...formState, precision: Number(precision) })
          }
          options={precisionOptions}
          value={String(formState.precision)}
        />
        <Button
          className="w-full sm:w-auto"
          disabled={executionState === "processing"}
          type="submit"
        >
          {executionState === "processing"
            ? "Processando…"
            : formState.mode === "converter"
              ? "Converter"
              : "Calcular"}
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

function Ele01Help() {
  return (
    <div className="space-y-6">
      <section aria-labelledby="ele01-scope">
        <h2 className="font-bold text-content-primary" id="ele01-scope">
          Conversão e cálculo são operações diferentes
        </h2>
        <p className="mt-3">
          O conversor apenas muda a unidade dentro da mesma grandeza. A
          calculadora aplica relações físicas explícitas entre tensão, corrente,
          resistência e potência ativa. Os valores são normalizados para V, A, Ω
          e W e não sofrem arredondamento intermediário.
        </p>
      </section>
      <section aria-labelledby="ele01-power-types">
        <h2 className="font-bold text-content-primary" id="ele01-power-types">
          W, VA e var não são intercambiáveis
        </h2>
        <p className="mt-3">
          Watt mede potência ativa, volt-ampere mede potência aparente e var
          mede potência reativa. A ferramenta converte os prefixos de cada
          grandeza separadamente e nunca transforma uma delas em outra. Energia
          em Wh também não é potência em W.
        </p>
      </section>
      <section aria-labelledby="ele01-method">
        <h2 className="font-bold text-content-primary" id="ele01-method">
          Relações e hipóteses
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>Lei de Ohm: V = R × I, I = V ÷ R e R = V ÷ I.</li>
          <li>
            Potência ativa: P = V × I, P = I² × R e P = V² ÷ R, somente para
            corrente contínua ou carga puramente resistiva apropriada.
          </li>
          <li>
            Os cálculos usam magnitudes não negativas. Divisão por zero é
            recusada; sinais de circuito e fasores não são modelados.
          </li>
          <li>
            Não há fórmulas implícitas de sistemas CA monofásicos ou trifásicos,
            fator de potência, defasagem ou rendimento.
          </li>
        </ul>
      </section>
      <section aria-labelledby="ele01-examples">
        <h2 className="font-bold text-content-primary" id="ele01-examples">
          Exemplos auditáveis
        </h2>
        <p className="mt-3">
          220 V ÷ 22 Ω = 10 A; 5 A × 10 Ω = 50 V; 220 V × 10 A = 2.200 W. Em
          conversões, 1 kV = 1.000 V, 1 MΩ = 1.000 kΩ e 1 kWh = 1.000 Wh.
        </p>
      </section>
      <section aria-labelledby="ele01-references">
        <h2 className="font-bold text-content-primary" id="ele01-references">
          Referências
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>
            <a
              className="font-semibold text-brand-700 underline"
              href="https://www.bipm.org/en/si-brochure-9"
              rel="noreferrer"
              target="_blank"
            >
              BIPM — SI Brochure, 9ª edição
            </a>
          </li>
          <li>
            <a
              className="font-semibold text-brand-700 underline"
              href="https://www.nist.gov/pml/special-publication-811/nist-guide-si-chapter-4-two-classes-si-units-and-si-prefixes"
              rel="noreferrer"
              target="_blank"
            >
              NIST SP 811 — unidades SI e prefixos
            </a>
          </li>
          <li>
            <a
              className="font-semibold text-brand-700 underline"
              href="https://electropedia.org/iev/iev.nsf/display?openform&ievref=131-11-42"
              rel="noreferrer"
              target="_blank"
            >
              IEC Electropedia — active power
            </a>
          </li>
          <li>
            <a
              className="font-semibold text-brand-700 underline"
              href="https://openstax.org/books/university-physics-volume-2/pages/9-5-electrical-energy-and-power"
              rel="noreferrer"
              target="_blank"
            >
              OpenStax — energia e potência elétrica
            </a>
          </li>
        </ul>
      </section>
      <section aria-labelledby="ele01-safety">
        <h2 className="font-bold text-content-primary" id="ele01-safety">
          Limitações e segurança
        </h2>
        <p className="mt-3">
          Esta ferramenta realiza conversões e cálculos elétricos simplificados.
          Não dimensiona condutores, proteções, instalações ou equipamentos; não
          verifica queda de tensão, curto-circuito, aquecimento, coordenação,
          seletividade, aterramento, normas ou segurança. Não substitui projeto,
          verificação normativa nem responsabilidade de profissional habilitado.
        </p>
      </section>
      <section aria-labelledby="ele01-privacy">
        <h2 className="font-bold text-content-primary" id="ele01-privacy">
          Privacidade
        </h2>
        <p className="mt-3">
          O processamento ocorre localmente no navegador. Valores e resultados
          não são enviados ao backend nem à analytics. Um link só contém os
          valores escalares quando você aciona Compartilhar.
        </p>
      </section>
    </div>
  );
}
