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
import { ToolActionBar } from "@/modules/tools/framework/ui/ToolActionBar";
import { ToolFrameworkShell } from "@/modules/tools/framework/ui/ToolFrameworkShell";
import {
  NumberToolInput,
  SelectToolInput,
  UnitSelectToolInput,
} from "@/modules/tools/framework/ui/ToolInputs";
import { useNxtLocalState } from "@/modules/tools/framework/useNxtLocalState";

import { BeamDiagrams } from "./BeamDiagrams";
import { loadStr01Engine } from "./load";
import { defaultStr01State, str01LoadTypes, str01SupportTypes } from "./model";
import { createStr01ShareUrl, parseStr01ShareUrl } from "./share";
import type {
  Str01CanonicalResult,
  Str01FormState,
  Str01FormattedResult,
} from "./types";
import {
  str01DistributedLoadUnits,
  str01ForceUnits,
  str01LengthUnits,
} from "./units";

type Str01Success = ToolPipelineSuccess<
  Str01CanonicalResult,
  Str01FormattedResult
>;

const precisionOptions = Array.from({ length: 9 }, (_, precision) => ({
  label: `${precision} ${precision === 1 ? "casa" : "casas"}`,
  value: String(precision),
}));

export function Str01Tool() {
  const { recordRecent } = useNxtLocalState();
  const [formState, setFormState] = useState<Str01FormState>({
    ...defaultStr01State,
  });
  const [executionState, setExecutionState] = useState<
    "error" | "idle" | "processing" | "success"
  >("idle");
  const [errors, setErrors] = useState<readonly ToolIssue[]>([]);
  const [run, setRun] = useState<Str01Success>();
  const [notice, setNotice] = useState("");

  const execute = useCallback(
    async (state: Str01FormState) => {
      setExecutionState("processing");
      setErrors([]);
      setNotice("");
      const engine = await loadStr01Engine();
      const calculation = await engine.run(state);
      if (!calculation.ok) {
        setRun(undefined);
        setErrors(calculation.issues);
        setExecutionState("error");
        return;
      }
      setRun(calculation);
      setExecutionState("success");
      recordRecent("diagramas-esforco-cortante-momento-fletor");
    },
    [recordRecent],
  );

  useEffect(() => {
    const handle = window.setTimeout(() => {
      const url = new URL(window.location.href);
      if (!url.searchParams.has("nxt_v")) return;
      const shared = parseStr01ShareUrl(url.toString());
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

  function invalidateResult() {
    setRun(undefined);
    setErrors([]);
    setNotice("");
    setExecutionState("idle");
  }

  function updateFormField<Key extends keyof Str01FormState>(
    field: Key,
    value: Str01FormState[Key],
  ) {
    setFormState((current) => ({ ...current, [field]: value }));
    invalidateResult();
  }

  function clear() {
    setFormState((current) => ({
      ...current,
      distributedIntensity: "",
      loadEnd: "",
      loadStart: "",
      pointMagnitude: "",
      pointPosition: "",
      span: "",
    }));
    invalidateResult();
  }

  function reset() {
    setFormState({ ...defaultStr01State });
    invalidateResult();
  }

  async function copyResult() {
    if (!run) return;
    const copied = await copyText(
      { writeText: (value) => navigator.clipboard.writeText(value) },
      run.formatted.resultText,
    );
    setNotice(copied.ok ? "Resultados copiados." : copied.issues[0].message);
  }

  async function share() {
    const baseUrl = `${window.location.origin}${window.location.pathname}`;
    const sharedUrl = createStr01ShareUrl(baseUrl, formState);
    if (!sharedUrl.ok) {
      setErrors(sharedUrl.issues);
      setExecutionState("error");
      return;
    }
    const shared = await shareOrCopy(createBrowserShareAdapter(), {
      text: "Modelo isostático preparado no NEXACT Tools",
      title: "Diagramas de esforço cortante e momento fletor",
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
  const canShare =
    formState.span.trim() &&
    (formState.loadType === "point"
      ? formState.pointMagnitude.trim() && formState.pointPosition.trim()
      : formState.distributedIntensity.trim() &&
        (formState.loadType === "uniform-full" ||
          (formState.loadStart.trim() && formState.loadEnd.trim())));

  return (
    <ToolFrameworkShell
      actions={
        <ToolActionBar
          disabled={executionState === "processing"}
          onClear={clear}
          onCopy={run ? copyResult : undefined}
          onReset={reset}
          onShare={canShare ? share : undefined}
          showExport={false}
        />
      }
      errors={errors.filter((issue) => !issue.field)}
      help={
        <div className="space-y-7">
          <section aria-labelledby="str01-conventions">
            <h2
              className="font-bold text-content-primary"
              id="str01-conventions"
            >
              Convenções de sinais e eixos
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5">
              <li>
                O eixo x nasce no apoio ou engaste esquerdo e cresce para a
                direita até L.
              </li>
              <li>
                As cargas informadas são magnitudes positivas atuando para
                baixo; reações verticais positivas atuam para cima.
              </li>
              <li>
                V positivo atua para cima na face esquerda do corte e para baixo
                na face direita.
              </li>
              <li>
                M positivo é sagente (traciona a face inferior); M negativo é
                hogente. Os gráficos preservam esses sinais sem inversão visual.
              </li>
              <li>
                Momento de reação positivo no engaste é anti-horário. O momento
                interno junto ao engaste pode, portanto, ser negativo.
              </li>
            </ul>
          </section>
          <section aria-labelledby="str01-method">
            <h2 className="font-bold text-content-primary" id="str01-method">
              Metodologia
            </h2>
            <p className="mt-3">
              A engine transforma cada carga distribuída em resultante para o
              equilíbrio global, resolve as reações por ΣFy = 0 e ΣM₀ = 0 e
              então avalia V(x) e M(x) por cortes. Usa dM/dx = V, conserva os
              saltos de V nas cargas concentradas e inclui raízes de V como
              candidatas aos extremos de M.
            </p>
            <p className="mt-3">
              Comprimentos são normalizados em metros, forças em newtons, cargas
              distribuídas em newtons por metro e momentos em newton metro. A
              precisão selecionada afeta apenas a apresentação.
            </p>
            <p className="mt-3">
              Referências metodológicas: notas de vigas isostáticas do{" "}
              <a
                className="font-semibold text-brand-700 underline underline-offset-4"
                href="https://ocw.mit.edu/courses/2-080j-structural-mechanics-fall-2013/resources/mit2_080jf13_lecture5/"
              >
                MIT OpenCourseWare
              </a>{" "}
              e convenções/unidades SI do{" "}
              <a
                className="font-semibold text-brand-700 underline underline-offset-4"
                href="https://www.nist.gov/pml/special-publication-811/nist-guide-si-chapter-4-two-classes-si-units-and-si-prefixes"
              >
                NIST SP 811
              </a>
              .
            </p>
          </section>
          <section aria-labelledby="str01-scope">
            <h2 className="font-bold text-content-primary" id="str01-scope">
              Escopo e limitações
            </h2>
            <p className="mt-3">
              Esta é uma análise estática simplificada de uma viga biapoiada ou
              um balanço com uma carga vertical concentrada, uma carga uniforme
              em todo o vão ou uma carga uniforme parcial. Não dimensiona a
              estrutura, não verifica resistência e não calcula deslocamentos,
              tensões, estabilidade, combinações normativas ou vigas
              hiperestáticas.
            </p>
            <p className="mt-3 font-semibold text-content-primary">
              Use somente como verificação preliminar. A ferramenta não
              substitui projeto estrutural, aplicação de normas nem
              responsabilidade técnica de profissional habilitado.
            </p>
          </section>
          <section aria-labelledby="str01-privacy">
            <h2 className="font-bold text-content-primary" id="str01-privacy">
              Privacidade
            </h2>
            <p className="mt-3">
              O cálculo ocorre localmente, sem backend. Somente após a ação de
              compartilhar os parâmetros escalares são incluídos no link;
              resultados e diagramas não são enviados para analytics.
            </p>
          </section>
        </div>
      }
      result={
        run ? (
          <div className="space-y-7">
            <section aria-labelledby="str01-reactions-title">
              <h3
                className="font-bold text-content-primary"
                id="str01-reactions-title"
              >
                Reações de apoio
              </h3>
              <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                {run.formatted.reactions.map((reaction) => (
                  <div
                    className="rounded-lg bg-slate-50 p-4"
                    key={reaction.label}
                  >
                    <dt className="text-sm text-content-muted">
                      {reaction.label}
                    </dt>
                    <dd className="mt-1 text-lg font-bold text-content-primary">
                      {reaction.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
            <section aria-labelledby="str01-extrema-title">
              <h3
                className="font-bold text-content-primary"
                id="str01-extrema-title"
              >
                Valores críticos
              </h3>
              <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                {[
                  ["V máximo", run.formatted.extrema.maximumShear],
                  ["V mínimo", run.formatted.extrema.minimumShear],
                  ["M máximo", run.formatted.extrema.maximumMoment],
                  ["M mínimo", run.formatted.extrema.minimumMoment],
                ].map(([label, value]) => (
                  <div
                    className="rounded-lg border border-slate-200 p-4"
                    key={label}
                  >
                    <dt className="text-sm text-content-muted">{label}</dt>
                    <dd className="mt-1 font-semibold text-content-primary">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
            <section aria-labelledby="str01-equilibrium-title">
              <h3
                className="font-bold text-content-primary"
                id="str01-equilibrium-title"
              >
                Verificação interna de equilíbrio
              </h3>
              <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                <p className="font-semibold">
                  {run.formatted.equilibrium.status}
                </p>
                <p className="mt-2">
                  ΣFy residual: {run.formatted.equilibrium.forceResidual}; ΣM₀
                  residual: {run.formatted.equilibrium.momentResidual}.
                </p>
              </div>
            </section>
            <section aria-labelledby="str01-diagrams-title">
              <h3
                className="font-bold text-content-primary"
                id="str01-diagrams-title"
              >
                Diagramas V e M
              </h3>
              <div className="mt-4">
                <BeamDiagrams result={run.canonical} />
              </div>
            </section>
          </div>
        ) : undefined
      }
      state={executionState}
      title="Calcular reações e diagramas V/M"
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
            id="str01-support-type"
            label="Tipo de viga"
            onValueChange={(supportType) =>
              updateFormField("supportType", supportType)
            }
            options={str01SupportTypes.map((item) => ({
              label: item.label,
              value: item.id,
            }))}
            value={formState.supportType}
          />
          <SelectToolInput
            id="str01-load-type"
            label="Tipo de carregamento"
            onValueChange={(loadType) => updateFormField("loadType", loadType)}
            options={str01LoadTypes.map((item) => ({
              label: item.label,
              value: item.id,
            }))}
            value={formState.loadType}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberToolInput
            autoComplete="off"
            error={fieldError("span")}
            id="str01-span"
            label="Comprimento da viga L"
            onValueChange={(span) => updateFormField("span", span)}
            placeholder="Ex.: 6"
            value={formState.span}
          />
          <UnitSelectToolInput
            id="str01-length-unit"
            label="Unidade de comprimento"
            onValueChange={(lengthUnit) =>
              updateFormField("lengthUnit", lengthUnit)
            }
            options={str01LengthUnits.map((unit) => ({
              label: `${unit.label} (${unit.symbol})`,
              value: unit.id,
            }))}
            value={formState.lengthUnit}
          />
        </div>
        {formState.loadType === "point" ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberToolInput
              autoComplete="off"
              error={fieldError("pointMagnitude")}
              help="Magnitude positiva, atuando para baixo."
              id="str01-point-magnitude"
              label="Carga concentrada P"
              onValueChange={(pointMagnitude) =>
                updateFormField("pointMagnitude", pointMagnitude)
              }
              placeholder="Ex.: 10"
              value={formState.pointMagnitude}
            />
            <NumberToolInput
              autoComplete="off"
              error={fieldError("pointPosition")}
              help="Distância medida desde a extremidade esquerda."
              id="str01-point-position"
              label={`Posição x (${formState.lengthUnit})`}
              onValueChange={(pointPosition) =>
                updateFormField("pointPosition", pointPosition)
              }
              placeholder="Ex.: 3"
              value={formState.pointPosition}
            />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <NumberToolInput
                autoComplete="off"
                error={fieldError("distributedIntensity")}
                help="Intensidade positiva, atuando para baixo."
                id="str01-distributed-intensity"
                label="Carga distribuída uniforme w"
                onValueChange={(distributedIntensity) =>
                  updateFormField("distributedIntensity", distributedIntensity)
                }
                placeholder="Ex.: 5"
                value={formState.distributedIntensity}
              />
              <UnitSelectToolInput
                id="str01-distributed-unit"
                label="Unidade da carga distribuída"
                onValueChange={(distributedLoadUnit) =>
                  updateFormField("distributedLoadUnit", distributedLoadUnit)
                }
                options={str01DistributedLoadUnits.map((unit) => ({
                  label: unit.symbol,
                  value: unit.id,
                }))}
                value={formState.distributedLoadUnit}
              />
            </div>
            {formState.loadType === "uniform-partial" ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <NumberToolInput
                  autoComplete="off"
                  error={fieldError("loadStart")}
                  id="str01-load-start"
                  label={`Início do trecho a (${formState.lengthUnit})`}
                  onValueChange={(loadStart) =>
                    updateFormField("loadStart", loadStart)
                  }
                  placeholder="Ex.: 1"
                  value={formState.loadStart}
                />
                <NumberToolInput
                  autoComplete="off"
                  error={fieldError("loadEnd")}
                  id="str01-load-end"
                  label={`Fim do trecho b (${formState.lengthUnit})`}
                  onValueChange={(loadEnd) =>
                    updateFormField("loadEnd", loadEnd)
                  }
                  placeholder="Ex.: 5"
                  value={formState.loadEnd}
                />
              </div>
            ) : null}
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <UnitSelectToolInput
            id="str01-force-unit"
            label="Unidade de força e resultados"
            onValueChange={(forceUnit) =>
              updateFormField("forceUnit", forceUnit)
            }
            options={str01ForceUnits.map((unit) => ({
              label: unit.symbol,
              value: unit.id,
            }))}
            value={formState.forceUnit}
          />
          <SelectToolInput
            error={fieldError("precision")}
            id="str01-precision"
            label="Precisão de apresentação"
            onValueChange={(precision) =>
              updateFormField("precision", Number(precision))
            }
            options={precisionOptions}
            value={String(formState.precision)}
          />
        </div>
        <Button
          className="w-full sm:w-auto"
          disabled={executionState === "processing"}
          type="submit"
        >
          {executionState === "processing"
            ? "Calculando…"
            : "Calcular diagramas"}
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
