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

import { getElectricalQuantity } from "../ele-01/matrix";
import { loadEle02Engine } from "./load";
import { defaultEle02State, ELE02_KNOWN_SETS, getEle02KnownSet } from "./model";
import { PowerTriangle } from "./PowerTriangle";
import { createEle02ShareUrl, parseEle02ShareUrl } from "./share";
import type {
  Ele02CanonicalResult,
  Ele02FieldId,
  Ele02FormState,
  Ele02FormattedResult,
} from "./types";

const precisionOptions = Array.from({ length: 9 }, (_, precision) => ({
  label: `${precision} ${precision === 1 ? "casa" : "casas"}`,
  value: String(precision),
}));

function freshDefaultState(): Ele02FormState {
  return {
    ...defaultEle02State,
    values: Object.fromEntries(
      Object.entries(defaultEle02State.values).map(([key, value]) => [
        key,
        { ...value },
      ]),
    ),
  };
}

export function Ele02Tool() {
  const { recordRecent } = useNxtLocalState();
  const [formState, setFormState] = useState<Ele02FormState>(freshDefaultState);
  const [executionState, setExecutionState] = useState<
    "error" | "idle" | "processing" | "success"
  >("idle");
  const [errors, setErrors] = useState<readonly ToolIssue[]>([]);
  const [result, setResult] = useState<{
    canonical: Ele02CanonicalResult;
    formatted: Ele02FormattedResult;
  }>();
  const [notice, setNotice] = useState("");
  const knownSet = getEle02KnownSet(formState.knownSet);

  const execute = useCallback(
    async (state: Ele02FormState) => {
      setExecutionState("processing");
      setErrors([]);
      setNotice("");
      const engine = await loadEle02Engine();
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
      recordRecent("potencia-corrente-monofasica-trifasica");
    },
    [recordRecent],
  );

  useEffect(() => {
    const handle = window.setTimeout(() => {
      const url = new URL(window.location.href);
      if (!url.searchParams.has("nxt_v")) return;
      const shared = parseEle02ShareUrl(url.toString());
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

  function prepareEdit(next: Ele02FormState) {
    setFormState(next);
    setResult(undefined);
    setErrors([]);
    setNotice("");
    setExecutionState("idle");
  }

  function updateValue(
    fieldId: Ele02FieldId,
    change: { unitId?: string; value?: string },
  ) {
    const current = formState.values[fieldId] ?? { value: "" };
    prepareEdit({
      ...formState,
      values: {
        ...formState.values,
        [fieldId]: { ...current, ...change },
      },
    });
  }

  function clear() {
    const values = { ...formState.values };
    for (const field of knownSet.fields) {
      values[field.id] = { ...values[field.id], value: "" };
    }
    prepareEdit({ ...formState, values });
  }

  async function copyResult() {
    if (!result) return;
    const values = result.formatted.values;
    const text = [
      values.activePower.text,
      values.apparentPower.text,
      values.reactivePower.text,
      values.powerFactor.text,
      values.phaseAngle.text,
      values.current?.text,
    ]
      .filter(Boolean)
      .join(" | ");
    const copied = await copyText(
      { writeText: (value) => navigator.clipboard.writeText(value) },
      text,
    );
    setNotice(copied.ok ? "Resultados copiados." : copied.issues[0].message);
  }

  async function share() {
    const baseUrl = `${window.location.origin}${window.location.pathname}`;
    const sharedUrl = createEle02ShareUrl(baseUrl, formState);
    if (!sharedUrl.ok) {
      setErrors(sharedUrl.issues);
      setExecutionState("error");
      return;
    }
    const shared = await shareOrCopy(createBrowserShareAdapter(), {
      text: "Cálculo de potência CA preparado no NEXACT Tools",
      title: "Potência e corrente CA monofásica/trifásica",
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

  const systemHelp =
    formState.system === "three-phase-balanced"
      ? "Modelo trifásico equilibrado: use tensão de linha (fase-fase) e corrente de linha."
      : "Modelo monofásico: use valores eficazes nos terminais da carga.";

  return (
    <ToolFrameworkShell
      actions={
        <ToolActionBar
          disabled={executionState === "processing"}
          onClear={clear}
          onCopy={result ? copyResult : undefined}
          onReset={() => prepareEdit(freshDefaultState())}
          onShare={share}
          showExport={false}
        />
      }
      errors={errors.filter((issue) => !issue.field)}
      help={<Ele02Help />}
      result={
        result ? (
          <div className="space-y-6">
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {Object.entries(result.formatted.values).map(([key, value]) =>
                value ? (
                  <div
                    className="rounded-xl border border-slate-200 bg-white p-4"
                    key={key}
                  >
                    <p className="text-sm text-content-secondary">
                      {value.label}
                    </p>
                    <p className="mt-1 break-words text-xl font-bold text-content-primary">
                      {value.text}
                    </p>
                  </div>
                ) : null,
              )}
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm">
              <p className="font-semibold text-content-primary">
                {result.formatted.model}
              </p>
              <p className="mt-1 text-content-secondary">
                {result.formatted.nature}
              </p>
              <p className="mt-2 font-mono text-content-primary">
                {result.formatted.formula}
              </p>
            </div>
            <PowerTriangle result={result.canonical} />
          </div>
        ) : undefined
      }
      state={executionState}
      title="Potência e corrente em corrente alternada"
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
            help={systemHelp}
            id="ele02-system"
            label="Sistema"
            onValueChange={(system) =>
              prepareEdit({
                ...formState,
                system: system as Ele02FormState["system"],
              })
            }
            options={[
              { label: "Monofásico", value: "single-phase" },
              {
                label: "Trifásico equilibrado",
                value: "three-phase-balanced",
              },
            ]}
            value={formState.system}
          />
          <SelectToolInput
            id="ele02-nature"
            label="Natureza da carga"
            onValueChange={(loadNature) =>
              prepareEdit({
                ...formState,
                loadNature: loadNature as Ele02FormState["loadNature"],
              })
            }
            options={[
              { label: "Indutiva — Q positivo", value: "inductive" },
              { label: "Capacitiva — Q negativo", value: "capacitive" },
            ]}
            value={formState.loadNature}
          />
        </div>
        <SelectToolInput
          id="ele02-known-set"
          label="Dados conhecidos"
          onValueChange={(value) =>
            prepareEdit({
              ...formState,
              knownSet: value as Ele02FormState["knownSet"],
            })
          }
          options={ELE02_KNOWN_SETS.map((model) => ({
            label: model.label,
            value: model.id,
          }))}
          value={formState.knownSet}
        />
        <fieldset className="grid gap-5 sm:grid-cols-2">
          <legend className="sr-only">Valores elétricos conhecidos</legend>
          {knownSet.fields.map((field) => {
            const current = formState.values[field.id] ?? { value: "" };
            const quantity =
              "quantityId" in field
                ? getElectricalQuantity(field.quantityId)
                : undefined;
            const label =
              field.id === "voltage" &&
              formState.system === "three-phase-balanced"
                ? "Tensão de linha (fase-fase)"
                : field.id === "current" &&
                    formState.system === "three-phase-balanced"
                  ? "Corrente de linha"
                  : field.label;
            return (
              <div className="space-y-4" key={field.id}>
                <TextToolInput
                  autoComplete="off"
                  error={
                    errors.find((issue) => issue.field === field.id)?.message
                  }
                  help={
                    field.id === "powerFactor"
                      ? "Informe um valor maior que zero e menor ou igual a 1."
                      : "Informe uma magnitude finita maior que zero."
                  }
                  id={`ele02-${field.id}`}
                  inputMode="decimal"
                  label={label}
                  onValueChange={(value) => updateValue(field.id, { value })}
                  placeholder={
                    field.id === "powerFactor" ? "Ex.: 0,8" : "Ex.: 220"
                  }
                  value={current.value}
                />
                {quantity ? (
                  <UnitSelectToolInput
                    id={`ele02-${field.id}-unit`}
                    label={`Unidade de ${label}`}
                    onValueChange={(unitId) =>
                      updateValue(field.id, { unitId })
                    }
                    options={quantity.units.map((unit) => ({
                      label: `${unit.name} (${unit.symbol})`,
                      value: unit.id,
                    }))}
                    value={current.unitId ?? quantity.canonicalUnitId}
                  />
                ) : null}
              </div>
            );
          })}
        </fieldset>
        <div className="grid gap-5 sm:grid-cols-2">
          <SelectToolInput
            id="ele02-power-scale"
            label="Escala das potências"
            onValueChange={(powerScale) =>
              prepareEdit({
                ...formState,
                powerScale: powerScale as Ele02FormState["powerScale"],
              })
            }
            options={[
              { label: "W / VA / var", value: "base" },
              { label: "kW / kVA / kvar", value: "kilo" },
              { label: "MW / MVA / Mvar", value: "mega" },
            ]}
            value={formState.powerScale}
          />
          <SelectToolInput
            id="ele02-precision"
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

function Ele02Help() {
  return (
    <div className="space-y-6">
      <section>
        <h2 className="font-bold text-content-primary">Modelos e convenções</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>Monofásico: S = V × I, P = S × FP e Q² = S² − P².</li>
          <li>
            Trifásico equilibrado: S = √3 × Vₗ × Iₗ, usando Tensão de linha
            (fase-fase) e Corrente de linha.
          </li>
          <li>
            FP = cos φ. Carga indutiva usa Q e φ positivos; capacitiva,
            negativos.
          </li>
          <li>
            V e I são valores eficazes (RMS); P, S e Q mantêm dimensões
            distintas.
          </li>
        </ul>
      </section>
      <section>
        <h2 className="font-bold text-content-primary">Escopo deliberado</h2>
        <p className="mt-3">
          Ligações estrela/triângulo não são inferidas: o modelo trifásico
          recebe diretamente grandezas de linha. Rendimento também não é
          aplicado, pois exige distinguir potência elétrica de entrada e
          potência útil de saída. Esses recursos ficam para uma evolução com
          entradas e testes próprios.
        </p>
      </section>
      <section>
        <h2 className="font-bold text-content-primary">Referências</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>
            <a
              className="font-semibold text-brand-700 underline"
              href="https://www.bipm.org/en/publications/si-brochure"
              rel="noreferrer"
              target="_blank"
            >
              BIPM — SI Brochure
            </a>
          </li>
          <li>
            <a
              className="font-semibold text-brand-700 underline"
              href="https://www.electrical-installation.org/enwiki/Definition_of_reactive_power"
              rel="noreferrer"
              target="_blank"
            >
              Schneider Electric — Electrical Installation Guide
            </a>
          </li>
          <li>
            <a
              className="font-semibold text-brand-700 underline"
              href="https://www.electropedia.org/iev/iev.nsf/display?openform&ievref=131-11-44"
              rel="noreferrer"
              target="_blank"
            >
              IEC Electropedia — reactive power
            </a>
          </li>
        </ul>
      </section>
      <section>
        <h2 className="font-bold text-content-primary">
          Limitações e segurança
        </h2>
        <p className="mt-3">
          Esta ferramenta realiza cálculos simplificados de potência e corrente
          em regime senoidal monofásico ou trifásico equilibrado. Não dimensiona
          condutores, proteções, transformadores, motores ou instalações; não
          verifica harmônicas, desequilíbrio, queda de tensão, curto-circuito,
          aquecimento, coordenação, seletividade, aterramento ou normas. Não
          substitui projeto, verificação normativa nem responsabilidade de
          profissional habilitado.
        </p>
      </section>
      <section>
        <h2 className="font-bold text-content-primary">Privacidade</h2>
        <p className="mt-3">
          O cálculo ocorre localmente no navegador. Entradas e resultados não
          são enviados ao backend ou analytics; o link só inclui valores
          escalares quando você aciona Compartilhar.
        </p>
      </section>
    </div>
  );
}
