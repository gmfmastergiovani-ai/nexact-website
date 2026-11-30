"use client";

import { useCallback, useEffect, useState } from "react";

import { Button } from "@/components/ui/Button";
import { copyText } from "@/modules/tools/framework/actions";
import { createBrowserShareAdapter } from "@/modules/tools/framework/browser-adapters";
import type {
  ToolIssue,
  ToolPipelineSuccess,
} from "@/modules/tools/framework/contracts";
import { shareOrCopy } from "@/modules/tools/framework/sharing";
import { useNxtLocalState } from "@/modules/tools/framework/useNxtLocalState";
import { ToolActionBar } from "@/modules/tools/framework/ui/ToolActionBar";
import { ToolFrameworkShell } from "@/modules/tools/framework/ui/ToolFrameworkShell";
import {
  NumberToolInput,
  SelectToolInput,
  UnitSelectToolInput,
} from "@/modules/tools/framework/ui/ToolInputs";

import { loadCal01Engine } from "./load";
import {
  cal01Modes,
  cal01SemanticLabels,
  defaultCal01State,
  getCal01Mode,
  stateForCal01Mode,
} from "./model";
import { createCal01ShareUrl, parseCal01ShareUrl } from "./share";
import { SlopeDiagram } from "./SlopeDiagram";
import type {
  Cal01CanonicalResult,
  Cal01FormState,
  Cal01FormattedResult,
} from "./types";
import { cal01LengthUnits } from "./units";

type Cal01Success = ToolPipelineSuccess<
  Cal01CanonicalResult,
  Cal01FormattedResult
>;

const precisionOptions = Array.from({ length: 9 }, (_, precision) => ({
  label: `${precision} ${precision === 1 ? "casa" : "casas"}`,
  value: String(precision),
}));

export function Cal01Tool() {
  const { recordRecent } = useNxtLocalState();
  const [formState, setFormState] = useState<Cal01FormState>({
    ...defaultCal01State,
  });
  const [executionState, setExecutionState] = useState<
    "error" | "idle" | "processing" | "success"
  >("idle");
  const [errors, setErrors] = useState<readonly ToolIssue[]>([]);
  const [run, setRun] = useState<Cal01Success>();
  const [notice, setNotice] = useState("");
  const mode = getCal01Mode(formState.mode) ?? cal01Modes[0];

  const execute = useCallback(
    async (state: Cal01FormState) => {
      setExecutionState("processing");
      setErrors([]);
      setNotice("");
      const engine = await loadCal01Engine();
      const calculation = await engine.run(state);
      if (!calculation.ok) {
        setRun(undefined);
        setErrors(calculation.issues);
        setExecutionState("error");
        return;
      }
      setRun(calculation);
      setExecutionState("success");
      recordRecent("inclinacao-rampa-desnivel");
    },
    [recordRecent],
  );

  useEffect(() => {
    const handle = window.setTimeout(() => {
      const url = new URL(window.location.href);
      if (!url.searchParams.has("nxt_v")) return;
      const shared = parseCal01ShareUrl(url.toString());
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
    setFormState((current) => ({
      ...current,
      firstValue: "",
      secondValue: "",
    }));
    setRun(undefined);
    setErrors([]);
    setNotice("");
    setExecutionState("idle");
  }

  function reset() {
    setFormState({ ...defaultCal01State });
    setRun(undefined);
    setErrors([]);
    setNotice("");
    setExecutionState("idle");
  }

  async function copyResult() {
    if (!run) return;
    const copied = await copyText(
      { writeText: (value) => navigator.clipboard.writeText(value) },
      run.formatted.resultText,
    );
    setNotice(copied.ok ? "Resultado copiado." : copied.issues[0].message);
  }

  async function share() {
    const baseUrl = `${window.location.origin}${window.location.pathname}`;
    const sharedUrl = createCal01ShareUrl(baseUrl, formState);
    if (!sharedUrl.ok) {
      setErrors(sharedUrl.issues);
      setExecutionState("error");
      return;
    }
    const shared = await shareOrCopy(createBrowserShareAdapter(), {
      text: "Geometria de inclinação preparada no NEXACT Tools",
      title: "Inclinação, rampa e desnível",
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

  const fieldError = (field: string) =>
    errors.find((issue) => issue.field === field)?.message;

  return (
    <ToolFrameworkShell
      actions={
        <ToolActionBar
          disabled={executionState === "processing"}
          onClear={clear}
          onCopy={run ? copyResult : undefined}
          onReset={reset}
          onShare={
            formState.firstValue.trim() && formState.secondValue.trim()
              ? share
              : undefined
          }
          showExport={false}
        />
      }
      errors={errors.filter((issue) => !issue.field)}
      help={
        <div className="space-y-6">
          <section aria-labelledby="cal01-method">
            <h2 className="font-bold text-content-primary" id="cal01-method">
              Convenções e metodologia
            </h2>
            <p className="mt-3">
              H é a projeção horizontal, V é o desnível assinado, L é o
              comprimento inclinado e θ é medido em relação à horizontal.
              Valores de V positivos representam subida; negativos, descida.
            </p>
            <p className="mt-3">
              A engine normaliza comprimentos em metros e aplica i = 100 × V/H,
              L = √(H² + V²), θ = atan2(V,H) e n = H/|V|. A precisão escolhida
              altera somente a apresentação, sem arredondamento intermediário.
            </p>
          </section>
          <section aria-labelledby="cal01-modes">
            <h2 className="font-bold text-content-primary" id="cal01-modes">
              Modos suportados
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5">
              {cal01Modes.map((item) => (
                <li key={item.id}>{item.label}</li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="cal01-limits">
            <h2 className="font-bold text-content-primary" id="cal01-limits">
              Limitações
            </h2>
            <p className="mt-3">
              Esta é uma calculadora geométrica. Ela não verifica normas de
              acessibilidade, vias, coberturas, drenagem ou segurança.
              Geometrias verticais exatas são recusadas porque percentual e
              razão ficam indefinidos; valores muito próximos de 90° podem
              atingir o limite numérico seguro.
            </p>
          </section>
          <section aria-labelledby="cal01-privacy">
            <h2 className="font-bold text-content-primary" id="cal01-privacy">
              Privacidade e compartilhamento
            </h2>
            <p className="mt-3">
              O cálculo ocorre localmente. O link só contém os valores
              escalares, modo, unidade, sentido e precisão após uma ação
              explícita; nenhum resultado bruto é enviado para analytics.
            </p>
          </section>
        </div>
      }
      result={
        run ? (
          <div className="grid gap-6 md:grid-cols-[1fr_16rem] md:items-start">
            <dl className="grid gap-4 sm:grid-cols-2">
              {[
                ["Projeção horizontal H", run.formatted.horizontal],
                ["Desnível V", run.formatted.vertical],
                ["Comprimento inclinado L", run.formatted.inclined],
                ["Inclinação i", run.formatted.slope],
                ["Ângulo θ", run.formatted.angle],
                ["Razão horizontal", run.formatted.ratio],
              ].map(([label, value]) => (
                <div className="rounded-lg bg-slate-50 p-4" key={label}>
                  <dt className="text-sm text-content-muted">{label}</dt>
                  <dd className="mt-1 text-lg font-bold text-content-primary">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
            <SlopeDiagram result={run.canonical} />
          </div>
        ) : undefined
      }
      state={executionState}
      title="Calcular inclinação, rampa e desnível"
    >
      <form
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          void execute(formState);
        }}
      >
        <SelectToolInput
          id="cal01-mode"
          label="Dados conhecidos"
          onValueChange={(value) => {
            setFormState((current) => stateForCal01Mode(value, current));
            setRun(undefined);
            setErrors([]);
            setExecutionState("idle");
          }}
          options={cal01Modes.map((item) => ({
            label: item.label,
            value: item.id,
          }))}
          value={formState.mode}
        />
        <UnitSelectToolInput
          id="cal01-unit"
          label="Unidade dos comprimentos"
          onValueChange={(unit) =>
            setFormState((current) => ({ ...current, unit }))
          }
          options={cal01LengthUnits.map((unit) => ({
            label: `${unit.label} (${unit.symbol})`,
            value: unit.id,
          }))}
          value={formState.unit}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberToolInput
            autoComplete="off"
            error={fieldError("firstValue")}
            id="cal01-first-value"
            label={cal01SemanticLabels[mode.first]}
            onValueChange={(firstValue) =>
              setFormState((current) => ({ ...current, firstValue }))
            }
            placeholder="Ex.: 12,5"
            value={formState.firstValue}
          />
          <NumberToolInput
            autoComplete="off"
            error={fieldError("secondValue")}
            help={
              mode.second === "ratio"
                ? "Digite somente n. Ex.: para 1:20, informe 20."
                : mode.second === "vertical"
                  ? "Use sinal negativo para descida."
                  : "Use sinal negativo para descida."
            }
            id="cal01-second-value"
            label={cal01SemanticLabels[mode.second]}
            onValueChange={(secondValue) =>
              setFormState((current) => ({ ...current, secondValue }))
            }
            placeholder={mode.second === "ratio" ? "Ex.: 20" : "Ex.: 8,33"}
            value={formState.secondValue}
          />
        </div>
        {mode.second === "ratio" ? (
          <SelectToolInput
            error={fieldError("direction")}
            id="cal01-direction"
            label="Sentido"
            onValueChange={(direction) =>
              setFormState((current) => ({ ...current, direction }))
            }
            options={[
              { label: "Subida", value: "up" },
              { label: "Descida", value: "down" },
            ]}
            value={formState.direction}
          />
        ) : null}
        <SelectToolInput
          error={fieldError("precision")}
          id="cal01-precision"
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
