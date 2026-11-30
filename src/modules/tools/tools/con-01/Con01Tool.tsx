"use client";

import { useCallback, useEffect, useState } from "react";

import { Button } from "@/components/ui/Button";
import { copyText } from "@/modules/tools/framework/actions";
import { createBrowserShareAdapter } from "@/modules/tools/framework/browser-adapters";
import type { ToolIssue } from "@/modules/tools/framework/contracts";
import { shareOrCopy } from "@/modules/tools/framework/sharing";
import { useNxtLocalState } from "@/modules/tools/framework/useNxtLocalState";
import { ToolActionBar } from "@/modules/tools/framework/ui/ToolActionBar";
import { ToolFrameworkShell } from "@/modules/tools/framework/ui/ToolFrameworkShell";
import {
  NumberToolInput,
  SelectToolInput,
  UnitSelectToolInput,
} from "@/modules/tools/framework/ui/ToolInputs";

import { loadCon01Engine } from "./load";
import { engineeringDimensions, getEngineeringDimension } from "./matrix";
import {
  defaultCon01State,
  stateForDimension,
  swapConversionUnits,
} from "./model";
import { createCon01ShareUrl, parseCon01ShareUrl } from "./share";
import type { Con01FormState, Con01FormattedResult } from "./types";

const precisionOptions = Array.from({ length: 9 }, (_, precision) => ({
  label: `${precision} ${precision === 1 ? "casa" : "casas"}`,
  value: String(precision),
}));

export function Con01Tool() {
  const { recordRecent } = useNxtLocalState();
  const [formState, setFormState] = useState<Con01FormState>({
    ...defaultCon01State,
  });
  const [executionState, setExecutionState] = useState<
    "error" | "idle" | "processing" | "success"
  >("idle");
  const [errors, setErrors] = useState<readonly ToolIssue[]>([]);
  const [result, setResult] = useState<Con01FormattedResult>();
  const [notice, setNotice] = useState("");
  const dimension =
    getEngineeringDimension(formState.dimension) ?? engineeringDimensions[0];

  const execute = useCallback(
    async (state: Con01FormState) => {
      setExecutionState("processing");
      setErrors([]);
      setNotice("");
      const engine = await loadCon01Engine();
      const conversion = await engine.run(state);
      if (!conversion.ok) {
        setResult(undefined);
        setErrors(conversion.issues);
        setExecutionState("error");
        return;
      }
      setResult(conversion.formatted);
      setExecutionState("success");
      recordRecent("conversor-unidades-engenharia");
    },
    [recordRecent],
  );

  useEffect(() => {
    const handle = window.setTimeout(() => {
      const url = new URL(window.location.href);
      if (!url.searchParams.has("nxt_v")) return;
      const shared = parseCon01ShareUrl(url.toString());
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

  function clear() {
    setFormState((current) => ({ ...current, value: "" }));
    setResult(undefined);
    setErrors([]);
    setNotice("");
    setExecutionState("idle");
  }

  function reset() {
    setFormState({ ...defaultCon01State });
    setResult(undefined);
    setErrors([]);
    setNotice("");
    setExecutionState("idle");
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
    const sharedUrl = createCon01ShareUrl(baseUrl, formState);
    if (!sharedUrl.ok) {
      setErrors(sharedUrl.issues);
      setExecutionState("error");
      return;
    }
    const shared = await shareOrCopy(createBrowserShareAdapter(), {
      text: "Conversão preparada no NEXACT Tools",
      title: "Conversor de unidades de engenharia",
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

  function invertUnits() {
    const next = swapConversionUnits(formState);
    setFormState(next);
    if (formState.value.trim()) void execute(next);
  }

  return (
    <ToolFrameworkShell
      actions={
        <ToolActionBar
          disabled={executionState === "processing"}
          onClear={clear}
          onCopy={result ? copyResult : undefined}
          onReset={reset}
          onShare={formState.value.trim() ? share : undefined}
          showExport={false}
        />
      }
      errors={errors.filter((issue) => !issue.field)}
      help={
        <div className="space-y-6">
          <section aria-labelledby="con01-how-to">
            <h2 className="font-bold text-content-primary" id="con01-how-to">
              Como utilizar
            </h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5">
              <li>
                Escolha a grandeza; as unidades são redefinidas para defaults
                compatíveis.
              </li>
              <li>
                Informe o valor com vírgula decimal ou notação não ambígua.
              </li>
              <li>Selecione origem, destino e precisão de apresentação.</li>
              <li>
                Converta, inverta as unidades, copie ou compartilhe o estado
                escalar.
              </li>
            </ol>
          </section>
          <section aria-labelledby="con01-method">
            <h2 className="font-bold text-content-primary" id="con01-method">
              Metodologia e referências
            </h2>
            <p className="mt-3">
              O valor é transformado primeiro para a unidade canônica da
              grandeza e depois para a unidade de destino. Não há arredondamento
              intermediário. A matriz segue a 9ª edição da Brochura do SI, sua
              tradução do Inmetro e os fatores do NIST SP 811.
            </p>
            <ul className="mt-3 list-disc space-y-2 pl-5">
              <li>
                <a
                  className="font-semibold text-brand-700 underline"
                  href="https://www.bipm.org/en/publications/si-brochure"
                  rel="noreferrer"
                  target="_blank"
                >
                  BIPM — Brochura do SI
                </a>
              </li>
              <li>
                <a
                  className="font-semibold text-brand-700 underline"
                  href="https://www.gov.br/inmetro/pt-br/assuntos/metrologia-cientifica/documentos-tecnicos-em-metrologia/si_versao_final.pdf"
                  rel="noreferrer"
                  target="_blank"
                >
                  Inmetro — Sistema Internacional de Unidades
                </a>
              </li>
              <li>
                <a
                  className="font-semibold text-brand-700 underline"
                  href="https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors"
                  rel="noreferrer"
                  target="_blank"
                >
                  NIST SP 811 — fatores de conversão
                </a>
              </li>
            </ul>
          </section>
          <section aria-labelledby="con01-supported">
            <h2 className="font-bold text-content-primary" id="con01-supported">
              Grandezas suportadas
            </h2>
            <p className="mt-3">
              Comprimento, área, volume, massa, pressão, vazão volumétrica e
              ângulo plano. Exemplos de referência: 1 in = 25,4 mm; 1 ha =
              10.000 m²; 1 L/s = 3,6 m³/h; 180° = π rad.
            </p>
          </section>
          <section aria-labelledby="con01-limits">
            <h2 className="font-bold text-content-primary" id="con01-limits">
              Limitações
            </h2>
            <p className="mt-3">
              Os cálculos usam números IEEE 754 do navegador. Casas decimais
              controlam somente a exibição e não representam incerteza de
              medição. O conversor não valida plausibilidade física, calibração,
              tolerâncias, temperatura, densidade ou condições ambientais.
            </p>
          </section>
          <section aria-labelledby="con01-faq">
            <h2 className="font-bold text-content-primary" id="con01-faq">
              Perguntas frequentes
            </h2>
            <h3 className="mt-3 font-semibold text-content-primary">
              O valor digitado é enviado ou salvo?
            </h3>
            <p className="mt-1">
              Não. A conversão ocorre localmente. Somente um link criado por
              ação explícita pode conter o valor escalar e as unidades
              escolhidas.
            </p>
            <h3 className="mt-3 font-semibold text-content-primary">
              Por que 1.234 é recusado?
            </h3>
            <p className="mt-1">
              Porque pode significar mil duzentos e trinta e quatro ou 1,234.
              Use 1234 ou 1,234 conforme a intenção.
            </p>
          </section>
        </div>
      }
      result={
        result ? (
          <div>
            <p className="text-3xl font-bold tracking-tight text-content-primary sm:text-4xl">
              {result.resultText}
            </p>
            <p className="mt-2 text-sm text-content-secondary">
              {result.unitName}
            </p>
          </div>
        ) : undefined
      }
      state={executionState}
      title="Converter unidades"
    >
      <form
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          void execute(formState);
        }}
      >
        <SelectToolInput
          id="con01-dimension"
          label="Grandeza"
          onValueChange={(value) => {
            setFormState((current) => stateForDimension(value, current));
            setResult(undefined);
            setExecutionState("idle");
          }}
          options={engineeringDimensions.map((item) => ({
            label: item.label,
            value: item.id,
          }))}
          value={formState.dimension}
        />
        <NumberToolInput
          autoComplete="off"
          error={errors.find((issue) => issue.field === "value")?.message}
          help="Use vírgula decimal. Separadores ambíguos são recusados."
          id="con01-value"
          label="Valor"
          onValueChange={(value) =>
            setFormState((current) => ({ ...current, value }))
          }
          placeholder="Ex.: 12,5"
          value={formState.value}
        />
        <div className="grid gap-4 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
          <UnitSelectToolInput
            id="con01-from"
            label="Unidade de origem"
            onValueChange={(fromUnit) =>
              setFormState((current) => ({ ...current, fromUnit }))
            }
            options={dimension.units.map((item) => ({
              label: `${item.name} (${item.symbol})`,
              value: item.id,
            }))}
            value={formState.fromUnit}
          />
          <Button
            className="w-full sm:w-auto"
            onClick={invertUnits}
            variant="outline"
          >
            Inverter
          </Button>
          <UnitSelectToolInput
            id="con01-to"
            label="Unidade de destino"
            onValueChange={(toUnit) =>
              setFormState((current) => ({ ...current, toUnit }))
            }
            options={dimension.units.map((item) => ({
              label: `${item.name} (${item.symbol})`,
              value: item.id,
            }))}
            value={formState.toUnit}
          />
        </div>
        <SelectToolInput
          id="con01-precision"
          label="Precisão de apresentação"
          onValueChange={(precision) =>
            setFormState((current) => ({
              ...current,
              precision: Number(precision),
            }))
          }
          options={precisionOptions}
          value={String(formState.precision)}
        />
        <Button
          className="w-full sm:w-auto"
          disabled={executionState === "processing"}
          type="submit"
        >
          {executionState === "processing" ? "Convertendo…" : "Converter"}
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
