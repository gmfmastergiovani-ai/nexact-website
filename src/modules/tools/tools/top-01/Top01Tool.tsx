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
  TextToolInput,
  UnitSelectToolInput,
} from "@/modules/tools/framework/ui/ToolInputs";

import { CogoDiagram } from "./CogoDiagram";
import { loadTop01Engine } from "./load";
import {
  clearTop01Values,
  defaultTop01State,
  stateForTop01Mode,
  top01Modes,
} from "./model";
import { createTop01ShareUrl, parseTop01ShareUrl } from "./share";
import type {
  Top01CanonicalResult,
  Top01FormState,
  Top01FormattedResult,
} from "./types";
import { top01LengthUnits } from "./units";

type Top01Success = ToolPipelineSuccess<
  Top01CanonicalResult,
  Top01FormattedResult
>;

const precisionOptions = Array.from({ length: 9 }, (_, precision) => ({
  label: `${precision} ${precision === 1 ? "casa" : "casas"}`,
  value: String(precision),
}));

export function Top01Tool() {
  const { recordRecent } = useNxtLocalState();
  const [formState, setFormState] = useState<Top01FormState>({
    ...defaultTop01State,
  });
  const [executionState, setExecutionState] = useState<
    "error" | "idle" | "processing" | "success"
  >("idle");
  const [errors, setErrors] = useState<readonly ToolIssue[]>([]);
  const [run, setRun] = useState<Top01Success>();
  const [notice, setNotice] = useState("");

  const execute = useCallback(
    async (state: Top01FormState) => {
      setExecutionState("processing");
      setErrors([]);
      setNotice("");
      const engine = await loadTop01Engine();
      const calculation = await engine.run(state);
      if (!calculation.ok) {
        setRun(undefined);
        setErrors(calculation.issues);
        setExecutionState("error");
        return;
      }
      setRun(calculation);
      setExecutionState("success");
      recordRecent("cogo-direta-inversa");
    },
    [recordRecent],
  );

  useEffect(() => {
    const handle = window.setTimeout(() => {
      const url = new URL(window.location.href);
      if (!url.searchParams.has("nxt_v")) return;
      const shared = parseTop01ShareUrl(url.toString());
      if (!shared.ok) {
        setErrors(shared.issues);
        setExecutionState("error");
        return;
      }
      setFormState(shared.value);
      setNotice(
        "Configuração restaurada. Por privacidade, coordenadas não fazem parte do link.",
      );
    }, 0);
    return () => window.clearTimeout(handle);
  }, []);

  function clear() {
    setFormState((current) => clearTop01Values(current));
    setRun(undefined);
    setErrors([]);
    setNotice("");
    setExecutionState("idle");
  }

  function reset() {
    setFormState({ ...defaultTop01State });
    setRun(undefined);
    setErrors([]);
    setNotice("");
    setExecutionState("idle");
  }

  function resetResult() {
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

  async function shareConfiguration() {
    const baseUrl = `${window.location.origin}${window.location.pathname}`;
    const sharedUrl = createTop01ShareUrl(baseUrl, formState);
    if (!sharedUrl.ok) {
      setErrors(sharedUrl.issues);
      setExecutionState("error");
      return;
    }
    const shared = await shareOrCopy(createBrowserShareAdapter(), {
      text: "Configuração do COGO no NEXACT Tools — sem coordenadas",
      title: "COGO direta e inversa",
      url: sharedUrl.value,
    });
    setNotice(
      shared.ok
        ? shared.method === "share"
          ? "Compartilhamento aberto sem coordenadas."
          : "Link de configuração copiado sem coordenadas."
        : shared.issues[0].message,
    );
  }

  const fieldError = (field: string) =>
    errors.find((issue) => issue.field === field)?.message;
  const isDirect = formState.mode === "direct";

  return (
    <ToolFrameworkShell
      actions={
        <ToolActionBar
          disabled={executionState === "processing"}
          onClear={clear}
          onCopy={run ? copyResult : undefined}
          onReset={reset}
          onShare={shareConfiguration}
          showExport={false}
        />
      }
      errors={errors.filter((issue) => !issue.field)}
      help={
        <div className="space-y-6">
          <section aria-labelledby="top01-about">
            <h2 className="font-bold text-content-primary" id="top01-about">
              O que é COGO
            </h2>
            <p className="mt-3">
              COGO reúne cálculos de geometria coordenada. Na direta, um ponto
              inicial, um azimute e uma distância determinam o ponto final. Na
              inversa, dois pontos determinam distância e azimute.
            </p>
          </section>
          <section aria-labelledby="top01-conventions">
            <h2
              className="font-bold text-content-primary"
              id="top01-conventions"
            >
              Convenções adotadas
            </h2>
            <p className="mt-3">
              E/X cresce para Leste e N/Y cresce para Norte. O azimute começa no
              Norte, cresce no sentido horário e é normalizado para 0° ≤ Az &lt;
              360°. Todas as coordenadas e distâncias de uma operação usam a
              mesma unidade selecionada.
            </p>
            <p className="mt-3">
              Direta: ΔE = d × sen(Az) e ΔN = d × cos(Az). Inversa: d =
              hypot(ΔE,ΔN) e Az = atan2(ΔE,ΔN), normalizado. Não há
              arredondamento intermediário.
            </p>
          </section>
          <section aria-labelledby="top01-example">
            <h2 className="font-bold text-content-primary" id="top01-example">
              Exemplo auditável
            </h2>
            <p className="mt-3">
              Partindo de E=1.000 m e N=2.000 m, com Az=90° e distância=100 m, o
              resultado é E=1.100 m, N=2.000 m, ΔE=100 m e ΔN=0 m.
            </p>
          </section>
          <section aria-labelledby="top01-planar">
            <h2 className="font-bold text-content-primary" id="top01-planar">
              Geometria plana, não geodésia
            </h2>
            <p className="mt-3">
              A ferramenta trabalha em plano cartesiano local. E/N não é
              interpretado automaticamente como UTM. Não há CRS, elipsoide,
              transformação geográfica, correção de projeção, convergência
              meridiana ou fator de escala.
            </p>
          </section>
          <section aria-labelledby="top01-privacy">
            <h2 className="font-bold text-content-primary" id="top01-privacy">
              Privacidade das coordenadas
            </h2>
            <p className="mt-3">
              Coordenadas podem ser sensíveis. O cálculo é local e nada é
              persistido. Compartilhar cria somente um link de configuração com
              modo, formato, unidade e precisão; coordenadas, distância, azimute
              digitado e resultados nunca entram na URL ou em analytics.
            </p>
          </section>
          <section aria-labelledby="top01-faq">
            <h2 className="font-bold text-content-primary" id="top01-faq">
              Perguntas frequentes
            </h2>
            <h3 className="mt-3 font-semibold text-content-primary">
              Posso usar coordenadas negativas?
            </h3>
            <p className="mt-1">
              Sim. O cálculo cartesiano aceita valores negativos e não atribui a
              eles um sistema geográfico.
            </p>
            <h3 className="mt-3 font-semibold text-content-primary">
              Casas decimais representam precisão do equipamento?
            </h3>
            <p className="mt-1">
              Não. Elas controlam apenas a exibição; não representam acurácia,
              tolerância ou precisão instrumental/topográfica.
            </p>
          </section>
        </div>
      }
      result={
        run ? (
          <div className="space-y-6">
            <p className="text-sm leading-relaxed text-content-secondary">
              {run.formatted.summary}
            </p>
            <div className="grid gap-6 md:grid-cols-[1fr_16rem] md:items-start">
              <dl className="grid gap-4 sm:grid-cols-2">
                {[
                  ["E/X final", run.formatted.endEast],
                  ["N/Y final", run.formatted.endNorth],
                  ["Incremento ΔE", run.formatted.deltaEast],
                  ["Incremento ΔN", run.formatted.deltaNorth],
                  ["Distância horizontal", run.formatted.distance],
                  ["Azimute decimal", run.formatted.azimuthDecimal],
                  ["Azimute DMS", run.formatted.azimuthDms],
                  ["Rumo/quadrante", run.formatted.quadrant],
                ].map(([label, value]) => (
                  <div className="rounded-lg bg-slate-50 p-4" key={label}>
                    <dt className="text-sm text-content-muted">{label}</dt>
                    <dd className="mt-1 font-bold text-content-primary">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
              <CogoDiagram result={run.canonical} />
            </div>
          </div>
        ) : undefined
      }
      state={executionState}
      title="Calcular COGO direta e inversa"
      warnings={run?.warnings}
    >
      <form
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          void execute(formState);
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectToolInput
            id="top01-mode"
            label="Modo"
            onValueChange={(mode) => {
              setFormState((current) => stateForTop01Mode(mode, current));
              resetResult();
            }}
            options={top01Modes.map((mode) => ({
              label: mode.label,
              value: mode.id,
            }))}
            value={formState.mode}
          />
          <UnitSelectToolInput
            id="top01-unit"
            label="Unidade de coordenadas e distância"
            onValueChange={(unit) => {
              setFormState((current) => clearTop01Values({ ...current, unit }));
              resetResult();
            }}
            options={top01LengthUnits.map((unit) => ({
              label: `${unit.label} (${unit.symbol})`,
              value: unit.id,
            }))}
            value={formState.unit}
          />
        </div>
        <fieldset className="space-y-4">
          <legend className="text-sm font-bold text-content-primary">
            Ponto inicial
          </legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberToolInput
              autoComplete="off"
              error={fieldError("startEast")}
              id="top01-start-east"
              label="E/X inicial"
              onValueChange={(startEast) =>
                setFormState((current) => ({ ...current, startEast }))
              }
              placeholder="Ex.: 500000,000"
              value={formState.startEast}
            />
            <NumberToolInput
              autoComplete="off"
              error={fieldError("startNorth")}
              id="top01-start-north"
              label="N/Y inicial"
              onValueChange={(startNorth) =>
                setFormState((current) => ({ ...current, startNorth }))
              }
              placeholder="Ex.: 7400000,000"
              value={formState.startNorth}
            />
          </div>
        </fieldset>
        {isDirect ? (
          <fieldset className="space-y-4">
            <legend className="text-sm font-bold text-content-primary">
              Direção e distância
            </legend>
            <SelectToolInput
              id="top01-angle-format"
              label="Formato do azimute"
              onValueChange={(angleFormat) => {
                setFormState((current) => ({
                  ...current,
                  angleFormat,
                  azimuth: "",
                }));
                resetResult();
              }}
              options={[
                { label: "Graus decimais", value: "decimal" },
                { label: "Graus, minutos e segundos (DMS)", value: "dms" },
              ]}
              value={formState.angleFormat}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              {formState.angleFormat === "dms" ? (
                <TextToolInput
                  autoComplete="off"
                  error={fieldError("azimuth")}
                  help="Ex.: 123° 45′ 30,5″ ou 123 45 30,5. O valor é normalizado para 0°–360°."
                  id="top01-azimuth"
                  label="Azimute a partir do Norte, sentido horário"
                  onValueChange={(azimuth) =>
                    setFormState((current) => ({ ...current, azimuth }))
                  }
                  placeholder="Ex.: 45° 30′ 00″"
                  value={formState.azimuth}
                />
              ) : (
                <NumberToolInput
                  autoComplete="off"
                  error={fieldError("azimuth")}
                  help="Aceita valores fora da volta e normaliza para 0° ≤ Az &lt; 360°."
                  id="top01-azimuth"
                  label="Azimute decimal a partir do Norte (°)"
                  onValueChange={(azimuth) =>
                    setFormState((current) => ({ ...current, azimuth }))
                  }
                  placeholder="Ex.: 90"
                  value={formState.azimuth}
                />
              )}
              <NumberToolInput
                autoComplete="off"
                error={fieldError("distance")}
                help="Zero mantém o ponto final coincidente e gera um aviso."
                id="top01-distance"
                label="Distância horizontal"
                onValueChange={(distance) =>
                  setFormState((current) => ({ ...current, distance }))
                }
                placeholder="Ex.: 100,000"
                value={formState.distance}
              />
            </div>
          </fieldset>
        ) : (
          <fieldset className="space-y-4">
            <legend className="text-sm font-bold text-content-primary">
              Ponto final
            </legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <NumberToolInput
                autoComplete="off"
                error={fieldError("endEast")}
                id="top01-end-east"
                label="E/X final"
                onValueChange={(endEast) =>
                  setFormState((current) => ({ ...current, endEast }))
                }
                placeholder="Ex.: 500100,000"
                value={formState.endEast}
              />
              <NumberToolInput
                autoComplete="off"
                error={fieldError("endNorth")}
                id="top01-end-north"
                label="N/Y final"
                onValueChange={(endNorth) =>
                  setFormState((current) => ({ ...current, endNorth }))
                }
                placeholder="Ex.: 7400100,000"
                value={formState.endNorth}
              />
            </div>
          </fieldset>
        )}
        <SelectToolInput
          error={fieldError("precision")}
          id="top01-precision"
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
        <p className="text-xs text-content-muted">
          Compartilhar envia somente a configuração. Coordenadas e resultados
          permanecem neste navegador.
        </p>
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
