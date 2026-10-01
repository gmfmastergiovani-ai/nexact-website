"use client";

import { useState, type KeyboardEvent } from "react";

import { Button } from "@/components/ui/Button";
import { copyText } from "@/modules/tools/framework/actions";
import type { ToolIssue } from "@/modules/tools/framework/contracts";
import { ToolActionBar } from "@/modules/tools/framework/ui/ToolActionBar";
import { ToolFrameworkShell } from "@/modules/tools/framework/ui/ToolFrameworkShell";
import { SelectToolInput } from "@/modules/tools/framework/ui/ToolInputs";

import { DEFAULT_DISPLAY_PRECISION } from "./formatter";
import { loadCalc01Engine } from "./load";
import type {
  AngleMode,
  CalculatorError,
  CalculatorSuccess,
  DisplayMode,
} from "./types";

const angleModes: readonly { label: string; value: AngleMode }[] = [
  { label: "DEG", value: "deg" },
  { label: "RAD", value: "rad" },
  { label: "GRAD", value: "grad" },
];

const displayModes: readonly { label: string; value: DisplayMode }[] = [
  { label: "Normal", value: "normal" },
  { label: "SCI", value: "sci" },
  { label: "ENG", value: "eng" },
];

const scientificKeys = [
  ["sin", "sin("],
  ["cos", "cos("],
  ["tan", "tan("],
  ["asin", "asin("],
  ["acos", "acos("],
  ["atan", "atan("],
  ["log₁₀", "log10("],
  ["ln", "ln("],
  ["√", "sqrt("],
  ["|x|", "abs("],
] as const;

const keypadRows = [
  ["7", "8", "9", "÷"],
  ["4", "5", "6", "×"],
  ["1", "2", "3", "−"],
  ["0", ",", "ANS", "+"],
] as const;

const precisionOptions = Array.from({ length: 13 }, (_, precision) => ({
  label: `${precision} ${precision === 1 ? "casa" : "casas"}`,
  value: String(precision),
}));

function toToolIssue(error: CalculatorError): ToolIssue {
  const limitCodes = new Set([
    "EXPRESSION_TOO_LONG",
    "NESTING_LIMIT",
    "TOKEN_LIMIT",
  ]);
  return {
    code: limitCodes.has(error.code) ? "LIMIT_EXCEEDED" : "INPUT_INVALID",
    field: "expression",
    message: error.message,
    severity: "error",
  };
}

export function Calc01Tool() {
  const [expression, setExpression] = useState("");
  const [angleMode, setAngleMode] = useState<AngleMode>("deg");
  const [displayMode, setDisplayMode] = useState<DisplayMode>("normal");
  const [precision, setPrecision] = useState(DEFAULT_DISPLAY_PRECISION);
  const [ans, setAns] = useState<number | null>(null);
  const [result, setResult] = useState<CalculatorSuccess>();
  const [errors, setErrors] = useState<readonly ToolIssue[]>([]);
  const [executionState, setExecutionState] = useState<
    "error" | "idle" | "processing" | "success"
  >("idle");
  const [notice, setNotice] = useState("");

  function prepareEdit(nextExpression: string) {
    setExpression(nextExpression);
    setErrors([]);
    setNotice("");
    setExecutionState("idle");
  }

  function append(value: string) {
    prepareEdit(`${expression}${value}`);
  }

  function wrap(prefix: string) {
    prepareEdit(expression.trim() ? `${prefix}(${expression})` : `${prefix}(`);
  }

  function backspace() {
    prepareEdit(Array.from(expression).slice(0, -1).join(""));
  }

  function clear() {
    setExpression("");
    setResult(undefined);
    setErrors([]);
    setNotice("");
    setExecutionState("idle");
  }

  function reset() {
    clear();
    setAngleMode("deg");
    setDisplayMode("normal");
    setPrecision(DEFAULT_DISPLAY_PRECISION);
    setAns(null);
  }

  async function execute() {
    setExecutionState("processing");
    setErrors([]);
    setNotice("");
    const engine = await loadCalc01Engine();
    const calculation = engine({
      angleMode,
      ans,
      displayMode,
      expression,
      precision,
    });
    if (!calculation.ok) {
      setErrors([toToolIssue(calculation.error)]);
      setExecutionState("error");
      return;
    }
    setResult(calculation);
    setAns(calculation.value);
    setExecutionState("success");
  }

  async function copyResult() {
    if (!result) return;
    const copied = await copyText(
      { writeText: (value) => navigator.clipboard.writeText(value) },
      `${expression} = ${result.display}`,
    );
    setNotice(
      copied.ok ? "Expressão e resultado copiados." : copied.issues[0].message,
    );
  }

  function handleKeyboard(event: KeyboardEvent<HTMLDivElement>) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target;
    const isInput = target instanceof HTMLInputElement;
    const isButton = target instanceof HTMLButtonElement;
    const isSelect = target instanceof HTMLSelectElement;

    if (event.key === "Enter" || event.key === "=") {
      if (isButton || isSelect) return;
      event.preventDefault();
      void execute();
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      clear();
      return;
    }
    if (isInput || isButton || isSelect) return;
    if (event.key === "Backspace") {
      event.preventDefault();
      backspace();
      return;
    }
    if (event.key === "Delete") {
      event.preventDefault();
      clear();
      return;
    }
    if (/^[0-9()+\-*/^!%,.]$/u.test(event.key)) {
      event.preventDefault();
      append(event.key);
    }
  }

  const expressionError = errors.find(
    (issue) => issue.field === "expression",
  )?.message;

  return (
    <ToolFrameworkShell
      actions={
        <ToolActionBar
          disabled={executionState === "processing"}
          onClear={clear}
          onCopy={result ? copyResult : undefined}
          onReset={reset}
          showExport={false}
        />
      }
      errors={errors.filter((issue) => !issue.field)}
      help={<Calc01Help />}
      result={
        result ? (
          <div className="min-w-0 space-y-3">
            <p className="break-all font-mono text-sm text-content-secondary">
              {expression}
            </p>
            <p className="break-all font-mono text-3xl font-bold tracking-tight text-content-primary sm:text-4xl">
              {result.display}
            </p>
            <p className="text-sm text-content-secondary">
              Valor interno IEEE 754 preservado; arredondamento aplicado apenas
              à apresentação.
            </p>
          </div>
        ) : undefined
      }
      state={executionState}
      title="Calculadora científica — modo ALG"
    >
      <div
        aria-label="Calculadora científica"
        className="min-w-0 space-y-5 rounded-xl border border-slate-200 bg-slate-50 p-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 sm:p-5"
        onKeyDown={handleKeyboard}
        tabIndex={0}
      >
        <div className="rounded-lg bg-navy-950 p-4 text-right text-white shadow-inner">
          <label className="sr-only" htmlFor="calc01-expression">
            Expressão
          </label>
          <input
            aria-describedby={
              expressionError
                ? "calc01-expression-error"
                : "calc01-expression-help"
            }
            aria-invalid={Boolean(expressionError) || undefined}
            autoComplete="off"
            className="w-full min-w-0 border-0 bg-transparent text-right font-mono text-lg text-slate-200 outline-none placeholder:text-slate-500"
            id="calc01-expression"
            inputMode="text"
            maxLength={512}
            onChange={(event) => prepareEdit(event.target.value)}
            placeholder="Ex.: sin(30) + 2^3"
            spellCheck={false}
            value={expression}
          />
          <p className="mt-3 min-h-10 break-all font-mono text-2xl font-bold text-cyan-300 sm:text-3xl">
            {result?.display ?? "0"}
          </p>
          <p
            className="mt-2 text-xs text-slate-400"
            id="calc01-expression-help"
          >
            Use vírgula ou ponto decimal. Enter ou = calcula.
          </p>
          {expressionError ? (
            <p
              className="mt-2 text-sm font-medium text-red-300"
              id="calc01-expression-error"
              role="alert"
            >
              {expressionError}
            </p>
          ) : null}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="mb-2 text-sm font-semibold text-content-primary">
              Unidade angular
            </p>
            <div
              aria-label="Unidade angular"
              className="grid grid-cols-3 gap-2"
              role="group"
            >
              {angleModes.map((mode) => (
                <Button
                  aria-pressed={angleMode === mode.value}
                  key={mode.value}
                  onClick={() => setAngleMode(mode.value)}
                  size="sm"
                  variant={angleMode === mode.value ? "primary" : "outline"}
                >
                  {mode.label}
                </Button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold text-content-primary">
              Apresentação
            </p>
            <div
              aria-label="Modo de apresentação"
              className="grid grid-cols-3 gap-2"
              role="group"
            >
              {displayModes.map((mode) => (
                <Button
                  aria-pressed={displayMode === mode.value}
                  key={mode.value}
                  onClick={() => setDisplayMode(mode.value)}
                  size="sm"
                  variant={displayMode === mode.value ? "primary" : "outline"}
                >
                  {mode.label}
                </Button>
              ))}
            </div>
          </div>
        </div>

        <SelectToolInput
          id="calc01-precision"
          label="Precisão de apresentação"
          onValueChange={(value) => setPrecision(Number(value))}
          options={precisionOptions}
          value={String(precision)}
        />

        <div className="grid gap-4 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <p className="mb-2 text-sm font-semibold text-content-primary">
              Funções científicas
            </p>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {scientificKeys.map(([label, value]) => (
                <Button
                  key={label}
                  onClick={() => append(value)}
                  size="sm"
                  variant="outline"
                >
                  {label}
                </Button>
              ))}
              <Button onClick={() => append("!")} size="sm" variant="outline">
                x!
              </Button>
              <Button onClick={() => append("%")} size="sm" variant="outline">
                %
              </Button>
              <Button onClick={() => append("^")} size="sm" variant="outline">
                xʸ
              </Button>
              <Button onClick={() => wrap("1/")} size="sm" variant="outline">
                1/x
              </Button>
              <Button onClick={() => wrap("10^")} size="sm" variant="outline">
                10ˣ
              </Button>
              <Button onClick={() => wrap("e^")} size="sm" variant="outline">
                eˣ
              </Button>
              <Button onClick={() => append("π")} size="sm" variant="outline">
                π
              </Button>
              <Button onClick={() => append("e")} size="sm" variant="outline">
                e
              </Button>
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold text-content-primary">
              Teclado
            </p>
            <div className="grid grid-cols-4 gap-2">
              <Button onClick={() => append("(")} size="sm" variant="outline">
                (
              </Button>
              <Button onClick={() => append(")")} size="sm" variant="outline">
                )
              </Button>
              <Button
                onClick={backspace}
                size="sm"
                variant="outline"
                aria-label="Apagar último caractere"
              >
                ⌫
              </Button>
              <Button onClick={clear} size="sm" variant="danger">
                CE
              </Button>
              {keypadRows.flat().map((key) => (
                <Button
                  key={key}
                  onClick={() => append(key)}
                  size="sm"
                  variant={
                    ["÷", "×", "−", "+"].includes(key) ? "secondary" : "outline"
                  }
                >
                  {key}
                </Button>
              ))}
              <Button
                className="col-span-4"
                disabled={executionState === "processing"}
                onClick={() => void execute()}
              >
                {executionState === "processing" ? "Calculando…" : "="}
              </Button>
            </div>
          </div>
        </div>

        <p
          aria-live="polite"
          className="min-h-5 text-sm font-medium text-content-secondary"
        >
          {notice}
        </p>
      </div>
    </ToolFrameworkShell>
  );
}

function Calc01Help() {
  return (
    <div className="space-y-6">
      <section aria-labelledby="calc01-method">
        <h2 className="font-bold text-content-primary" id="calc01-method">
          Convenções do modo ALG
        </h2>
        <p className="mt-3">
          A ordem é: chamadas e parênteses; fatorial e percentual; potência
          associativa à direita; sinais unários; multiplicação e divisão; adição
          e subtração. Assim, 2^3^2 = 512 e −2^2 = −4. O percentual pós-fixo
          divide o operando por 100.
        </p>
      </section>
      <section aria-labelledby="calc01-modes">
        <h2 className="font-bold text-content-primary" id="calc01-modes">
          Ângulos e apresentação
        </h2>
        <p className="mt-3">
          DEG usa graus, RAD usa radianos e GRAD usa grados. Normal, SCI e ENG
          alteram somente a representação; o valor interno não é arredondado
          entre operações.
        </p>
      </section>
      <section aria-labelledby="calc01-limits">
        <h2 className="font-bold text-content-primary" id="calc01-limits">
          Limites e segurança
        </h2>
        <p className="mt-3">
          A expressão é tratada como dado por um parser próprio, nunca como
          JavaScript. O limite é 512 caracteres, 256 tokens e 48 níveis de
          avaliação. O fatorial aceita inteiros de 0 a 170. Resultados seguem
          IEEE 754 e podem conter limitações de representação binária, mas NaN e
          infinito nunca são exibidos.
        </p>
      </section>
      <section aria-labelledby="calc01-scope">
        <h2 className="font-bold text-content-primary" id="calc01-scope">
          Escopo deste marco
        </h2>
        <p className="mt-3">
          Esta fundação cobre o modo algébrico. RPN, memórias avançadas,
          histórico persistente, matrizes, números complexos, estatística,
          cálculo simbólico, solver e gráficos pertencem a marcos futuros.
        </p>
      </section>
      <section aria-labelledby="calc01-privacy">
        <h2 className="font-bold text-content-primary" id="calc01-privacy">
          Privacidade
        </h2>
        <p className="mt-3">
          Expressões, ANS e resultados permanecem na sessão da página e não são
          enviados ao backend, analytics ou armazenamento persistente.
        </p>
      </section>
    </div>
  );
}
