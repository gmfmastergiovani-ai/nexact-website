"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";

import { Button } from "@/components/ui/Button";
import { copyText } from "@/modules/tools/framework/actions";
import type { ToolIssue } from "@/modules/tools/framework/contracts";
import { ToolActionBar } from "@/modules/tools/framework/ui/ToolActionBar";
import { ToolFrameworkShell } from "@/modules/tools/framework/ui/ToolFrameworkShell";
import { SelectToolInput } from "@/modules/tools/framework/ui/ToolInputs";

import { DEFAULT_DISPLAY_PRECISION, formatCalculatorValue } from "./formatter";
import { loadCalc01Engine, loadCalc01RpnEngine } from "./load";
import {
  addToMemory,
  appendHistory,
  createHistoryEntry,
  storeMemory,
  subtractFromMemory,
  type Calc01HistoryEntry,
} from "./memory-history";
import {
  clearCalc01State,
  DEFAULT_CALC_01_PERSISTED_STATE,
  getBrowserCalc01Storage,
  loadCalc01State,
  saveCalc01State,
} from "./persistence";
import type {
  AngleMode,
  CalculatorError,
  CalculatorMode,
  CalculatorSuccess,
  DisplayMode,
  RpnResult,
  RpnState,
} from "./types";
import { EMPTY_RPN_STATE } from "./types";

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
const primaryScientificKeys = [
  ["sin", "sin"],
  ["cos", "cos"],
  ["tan", "tan"],
  ["log₁₀", "log10"],
  ["ln", "ln"],
  ["√", "sqrt"],
  ["x²", "square"],
  ["1/x", "inverse"],
] as const;
const secondaryScientificKeys = [
  ["asin", "asin"],
  ["acos", "acos"],
  ["atan", "atan"],
  ["log₂", "log2"],
  ["∛x", "cbrt"],
  ["x³", "cube"],
  ["10ˣ", "exp10"],
  ["eˣ", "expE"],
  ["2ˣ", "exp2"],
  ["|x|", "abs"],
  ["trunc", "trunc"],
  ["floor", "floor"],
  ["ceil", "ceil"],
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
const binarySymbols = {
  "+": "+",
  "−": "-",
  "×": "*",
  "÷": "/",
  xʸ: "^",
  "y√x": "root",
  mod: "mod",
  nPr: "npr",
  nCr: "ncr",
} as const;
type RpnUnary = Parameters<
  Awaited<ReturnType<typeof loadCalc01RpnEngine>>["applyUnary"]
>[1];

function toToolIssue(error: CalculatorError, field = "expression"): ToolIssue {
  const limitCodes = new Set([
    "EXPRESSION_TOO_LONG",
    "NESTING_LIMIT",
    "TOKEN_LIMIT",
  ]);
  return {
    code: limitCodes.has(error.code) ? "LIMIT_EXCEEDED" : "INPUT_INVALID",
    field,
    message: error.message,
    severity: "error",
  };
}

function parseRpnEntry(entry: string) {
  const normalized = entry.replace(",", ".");
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/u.test(normalized)) return null;
  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}

export function Calc01Tool() {
  const [mode, setMode] = useState<CalculatorMode>("alg");
  const [secondLayer, setSecondLayer] = useState(false);
  const [expression, setExpression] = useState("");
  const [angleMode, setAngleMode] = useState<AngleMode>("deg");
  const [displayMode, setDisplayMode] = useState<DisplayMode>("normal");
  const [precision, setPrecision] = useState(DEFAULT_DISPLAY_PRECISION);
  const [ans, setAns] = useState<number | null>(null);
  const [result, setResult] = useState<CalculatorSuccess>();
  const [rpnState, setRpnState] = useState<RpnState>(EMPTY_RPN_STATE);
  const [rpnEntry, setRpnEntry] = useState("");
  const [memory, setMemory] = useState<number | null>(null);
  const [history, setHistory] = useState<readonly Calc01HistoryEntry[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const skipNextPersistence = useRef(true);
  const historySequence = useRef(0);
  const [errors, setErrors] = useState<readonly ToolIssue[]>([]);
  const [executionState, setExecutionState] = useState<
    "error" | "idle" | "processing" | "success"
  >("idle");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const persisted = loadCalc01State(getBrowserCalc01Storage());
      setMode(persisted.mode);
      setAngleMode(persisted.angleMode);
      setDisplayMode(persisted.displayMode);
      setPrecision(persisted.precision);
      setMemory(persisted.memory);
      setHistory(persisted.history);
      skipNextPersistence.current = true;
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (skipNextPersistence.current) {
      skipNextPersistence.current = false;
      return;
    }
    saveCalc01State(getBrowserCalc01Storage(), {
      angleMode,
      displayMode,
      history,
      memory,
      mode,
      precision,
      version: 1,
    });
  }, [angleMode, displayMode, history, hydrated, memory, mode, precision]);

  function recordHistory(
    historyMode: CalculatorMode,
    summary: string,
    value: number,
  ) {
    historySequence.current += 1;
    setHistory((current) =>
      appendHistory(
        current,
        createHistoryEntry(
          historyMode,
          summary,
          value,
          `calc01-${Date.now()}-${historySequence.current}`,
        ),
      ),
    );
  }
  function prepareEdit(nextExpression: string) {
    setExpression(nextExpression);
    setErrors([]);
    setNotice("");
    setExecutionState("idle");
  }
  function append(value: string) {
    prepareEdit(`${expression}${value}`);
  }
  function applyAlgFunction(name: string) {
    prepareEdit(expression.trim() ? `${name}(${expression})` : `${name}(`);
  }
  function startAlgBinaryFunction(name: string) {
    prepareEdit(expression.trim() ? `${name}(${expression};` : `${name}(`);
  }
  function backspace() {
    prepareEdit(Array.from(expression).slice(0, -1).join(""));
  }
  function clearCalculation() {
    setErrors([]);
    setNotice("");
    setExecutionState("idle");
    if (mode === "alg") {
      setExpression("");
      setResult(undefined);
    } else {
      setRpnEntry("");
      setRpnState(EMPTY_RPN_STATE);
    }
  }
  function reset() {
    clearCalculation();
    setAngleMode("deg");
    setDisplayMode("normal");
    setPrecision(DEFAULT_DISPLAY_PRECISION);
    setAns(null);
  }
  function clearLocalData() {
    clearCalc01State(getBrowserCalc01Storage());
    skipNextPersistence.current = true;
    setMode(DEFAULT_CALC_01_PERSISTED_STATE.mode);
    setAngleMode(DEFAULT_CALC_01_PERSISTED_STATE.angleMode);
    setDisplayMode(DEFAULT_CALC_01_PERSISTED_STATE.displayMode);
    setPrecision(DEFAULT_CALC_01_PERSISTED_STATE.precision);
    setMemory(null);
    setHistory([]);
    setNotice("Preferências, memória e histórico locais foram removidos.");
  }

  async function executeAlg() {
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
    recordHistory("alg", expression, calculation.value);
    setExecutionState("success");
  }

  async function committedRpnState() {
    const engine = await loadCalc01RpnEngine();
    if (!rpnEntry) return { engine, state: rpnState };
    const value = parseRpnEntry(rpnEntry);
    if (value === null) {
      setErrors([
        toToolIssue(
          { code: "UNKNOWN_TOKEN", message: "Entrada numérica RPN inválida." },
          "rpn",
        ),
      ]);
      setExecutionState("error");
      return null;
    }
    return { engine, state: engine.pushValue(rpnState, value) };
  }
  function acceptRpn(resultRpn: RpnResult, summary?: string) {
    if (!resultRpn.ok) {
      setErrors([toToolIssue(resultRpn.error, "rpn")]);
      setExecutionState("error");
      return false;
    }
    setRpnState(resultRpn.state);
    setRpnEntry("");
    if (resultRpn.value !== null) setAns(resultRpn.value);
    setErrors([]);
    setExecutionState("success");
    if (summary && resultRpn.value !== null)
      recordHistory("rpn", summary, resultRpn.value);
    return true;
  }
  async function rpnEnter() {
    const committed = await committedRpnState();
    if (!committed) return;
    acceptRpn(committed.engine.enter(committed.state));
  }
  async function rpnBinary(symbol: keyof typeof binarySymbols) {
    const committed = await committedRpnState();
    if (!committed) return;
    const [x, y] = committed.state.stack;
    acceptRpn(
      committed.engine.applyBinary(committed.state, binarySymbols[symbol]),
      y !== null && x !== null ? `${y} ${symbol} ${x}` : symbol,
    );
  }
  async function rpnUnary(operation: RpnUnary, label: string) {
    const committed = await committedRpnState();
    if (!committed) return;
    const x = committed.state.stack[0];
    acceptRpn(
      committed.engine.applyUnary(committed.state, operation, angleMode),
      x === null ? label : `${label}(${x})`,
    );
  }
  async function rpnStackAction(action: "drop" | "rollDown" | "swap") {
    const committed = await committedRpnState();
    if (!committed) return;
    acceptRpn(committed.engine[action](committed.state));
  }
  async function pushRpnConstant(value: number) {
    const engine = await loadCalc01RpnEngine();
    let state = rpnState;
    if (rpnEntry) {
      const entryValue = parseRpnEntry(rpnEntry);
      if (entryValue === null) {
        setErrors([
          toToolIssue(
            {
              code: "UNKNOWN_TOKEN",
              message: "Entrada numérica RPN inválida.",
            },
            "rpn",
          ),
        ]);
        return;
      }
      const entered = engine.enter(engine.pushValue(state, entryValue));
      if (!entered.ok) {
        acceptRpn(entered);
        return;
      }
      state = entered.state;
    }
    setRpnState(engine.pushValue(state, value));
    setRpnEntry("");
    setErrors([]);
    setExecutionState("idle");
  }
  function editRpnEntry(value: string) {
    setRpnEntry((current) => {
      if ((value === "," || value === ".") && /[,.]/u.test(current))
        return current;
      return `${current}${value === "." ? "," : value}`;
    });
    setErrors([]);
    setExecutionState("idle");
  }

  function currentValue() {
    if (mode === "alg") return result?.value ?? null;
    if (rpnEntry) return parseRpnEntry(rpnEntry);
    return rpnState.stack[0];
  }
  function memoryAction(
    action: "add" | "clear" | "recall" | "store" | "subtract",
  ) {
    if (action === "clear") {
      setMemory(null);
      setNotice("Memória M limpa.");
      return;
    }
    if (action === "recall") {
      if (memory === null) {
        setNotice("A memória M está vazia.");
        return;
      }
      if (mode === "alg") append(String(memory));
      else void pushRpnConstant(memory);
      return;
    }
    const value = currentValue();
    if (value === null) {
      setNotice("Calcule ou informe um valor antes de usar a memória.");
      return;
    }
    setMemory((current) =>
      action === "store"
        ? storeMemory(value)
        : action === "add"
          ? addToMemory(current, value)
          : subtractFromMemory(current, value),
    );
    setNotice(
      action === "store" ? "Valor armazenado em M." : "Memória M atualizada.",
    );
  }
  function reuseHistory(entry: Calc01HistoryEntry) {
    if (mode === "alg") {
      prepareEdit(String(entry.result));
      setResult(undefined);
    } else void pushRpnConstant(entry.result);
    setNotice("Resultado reutilizado.");
  }
  async function copyResult() {
    const value = currentValue();
    if (value === null) return;
    const display = formatCalculatorValue(value, displayMode, precision);
    const copied = await copyText(
      { writeText: (text) => navigator.clipboard.writeText(text) },
      mode === "alg" ? `${expression} = ${display}` : display,
    );
    setNotice(copied.ok ? "Resultado copiado." : copied.issues[0].message);
  }

  function handleKeyboard(event: KeyboardEvent<HTMLDivElement>) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target;
    const isInput = target instanceof HTMLInputElement;
    const isButton = target instanceof HTMLButtonElement;
    const isSelect = target instanceof HTMLSelectElement;
    if (isButton || isSelect) return;
    if (mode === "alg") {
      if (event.key === "Enter" || event.key === "=") {
        event.preventDefault();
        void executeAlg();
      } else if (event.key === "Escape") {
        event.preventDefault();
        clearCalculation();
      } else if (!isInput && event.key === "Backspace") {
        event.preventDefault();
        backspace();
      } else if (!isInput && event.key === "Delete") {
        event.preventDefault();
        clearCalculation();
      } else if (!isInput && /^[0-9()+\-*/^!%,.;]$/u.test(event.key)) {
        event.preventDefault();
        append(event.key);
      }
      return;
    }
    if (isInput) return;
    if (event.key === "Enter") {
      event.preventDefault();
      void rpnEnter();
    } else if (event.key === "Backspace") {
      event.preventDefault();
      setRpnEntry((current) => Array.from(current).slice(0, -1).join(""));
    } else if (event.key === "Escape") {
      event.preventDefault();
      setRpnEntry("");
      setErrors([]);
    } else if (/^[0-9,.]$/u.test(event.key)) {
      event.preventDefault();
      editRpnEntry(event.key);
    } else if (["+", "-", "*", "/", "^"].includes(event.key)) {
      event.preventDefault();
      const symbol =
        event.key === "-"
          ? "−"
          : event.key === "*"
            ? "×"
            : event.key === "/"
              ? "÷"
              : event.key === "^"
                ? "xʸ"
                : "+";
      void rpnBinary(symbol);
    } else if (event.key.toLowerCase() === "s") {
      event.preventDefault();
      void rpnStackAction("swap");
    } else if (event.key.toLowerCase() === "r") {
      event.preventDefault();
      void rpnStackAction("rollDown");
    } else if (event.key.toLowerCase() === "d") {
      event.preventDefault();
      void rpnStackAction("drop");
    }
  }

  const expressionError = errors.find(
    (issue) => issue.field === "expression",
  )?.message;
  const rpnError = errors.find((issue) => issue.field === "rpn")?.message;
  const rpnX =
    rpnEntry || formatStackValue(rpnState.stack[0], displayMode, precision);
  const shownValue = currentValue();

  return (
    <ToolFrameworkShell
      actions={
        <ToolActionBar
          disabled={executionState === "processing"}
          onClear={clearCalculation}
          onCopy={shownValue !== null ? copyResult : undefined}
          onReset={reset}
          showExport={false}
        />
      }
      errors={errors.filter((issue) => !issue.field)}
      help={<Calc01Help />}
      result={
        shownValue !== null ? (
          <div className="min-w-0 space-y-3">
            <p className="font-mono text-sm text-content-secondary">
              {mode === "alg" ? expression : "Registrador X"}
            </p>
            <p className="break-all font-mono text-3xl font-bold tracking-tight text-content-primary sm:text-4xl">
              {formatCalculatorValue(shownValue, displayMode, precision)}
            </p>
            <p className="text-sm text-content-secondary">
              Valor interno IEEE 754 preservado; arredondamento apenas na
              apresentação.
            </p>
          </div>
        ) : undefined
      }
      state={executionState}
      title={`Calculadora científica — modo ${mode.toUpperCase()}`}
    >
      <div
        aria-label="Calculadora científica"
        className="min-w-0 space-y-5 rounded-xl border border-slate-200 bg-slate-50 p-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 sm:p-5"
        onKeyDown={handleKeyboard}
        role="group"
        tabIndex={0}
      >
        <div
          aria-label="Modo de cálculo"
          className="grid grid-cols-2 gap-2"
          role="group"
        >
          {(["alg", "rpn"] as const).map((value) => (
            <Button
              aria-pressed={mode === value}
              key={value}
              onClick={() => {
                setMode(value);
                setErrors([]);
                setNotice("");
              }}
              variant={mode === value ? "primary" : "outline"}
            >
              {value.toUpperCase()}
            </Button>
          ))}
        </div>
        {mode === "alg" ? (
          <AlgDisplay
            error={expressionError}
            expression={expression}
            onChange={prepareEdit}
            result={result}
          />
        ) : (
          <RpnDisplay
            displayMode={displayMode}
            error={rpnError}
            precision={precision}
            state={rpnState}
            x={rpnX}
          />
        )}
        <Settings
          angleMode={angleMode}
          displayMode={displayMode}
          onAngleMode={setAngleMode}
          onDisplayMode={setDisplayMode}
          onPrecision={setPrecision}
          precision={precision}
        />
        <MemoryControls memory={memory} onAction={memoryAction} />
        <div className="grid gap-4 lg:grid-cols-[1.15fr_1fr]">
          <ScientificPad
            mode={mode}
            onSecondLayer={() => setSecondLayer((current) => !current)}
            onAlg={(label, value) => {
              if (
                [
                  "sin",
                  "cos",
                  "tan",
                  "asin",
                  "acos",
                  "atan",
                  "log10",
                  "ln",
                  "sqrt",
                  "abs",
                  "square",
                  "cube",
                  "cbrt",
                  "log2",
                  "trunc",
                  "floor",
                  "ceil",
                  "exp10",
                  "expE",
                  "exp2",
                  "inverse",
                  "negate",
                ].includes(value)
              )
                applyAlgFunction(value === "expE" ? "exp" : value);
              else if (["root", "mod", "npr", "ncr"].includes(value))
                startAlgBinaryFunction(value);
              else append(value);
            }}
            onConstant={(value) => void pushRpnConstant(value)}
            onRpn={(operation, label) => void rpnUnary(operation, label)}
            onRpnBinary={(symbol) => void rpnBinary(symbol)}
            secondLayer={secondLayer}
          />
          {mode === "alg" ? (
            <AlgKeypad
              append={append}
              backspace={backspace}
              clear={clearCalculation}
              execute={() => void executeAlg()}
              processing={executionState === "processing"}
            />
          ) : (
            <RpnKeypad
              backspace={() =>
                setRpnEntry((current) =>
                  Array.from(current).slice(0, -1).join(""),
                )
              }
              binary={(symbol) => void rpnBinary(symbol)}
              clear={() => setRpnEntry("")}
              digit={editRpnEntry}
              enter={() => void rpnEnter()}
              stackAction={(action) => void rpnStackAction(action)}
            />
          )}
        </div>
        <HistoryPanel
          entries={history}
          onClear={() => setHistory([])}
          onReuse={reuseHistory}
          precision={precision}
        />
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
          <p className="text-xs text-content-secondary">
            Preferências, M e histórico ficam somente neste navegador.
          </p>
          <Button onClick={clearLocalData} size="sm" variant="outline">
            Limpar dados locais
          </Button>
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

function formatStackValue(
  value: number | null,
  mode: DisplayMode,
  precision: number,
) {
  return value === null ? "—" : formatCalculatorValue(value, mode, precision);
}

function AlgDisplay({
  error,
  expression,
  onChange,
  result,
}: {
  error?: string;
  expression: string;
  onChange: (value: string) => void;
  result?: CalculatorSuccess;
}) {
  return (
    <div className="rounded-lg bg-navy-950 p-4 text-right text-white shadow-inner">
      <label className="sr-only" htmlFor="calc01-expression">
        Expressão
      </label>
      <input
        aria-describedby={
          error ? "calc01-expression-error" : "calc01-expression-help"
        }
        aria-invalid={Boolean(error) || undefined}
        autoComplete="off"
        className="w-full min-w-0 border-0 bg-transparent text-right font-mono text-lg text-slate-200 outline-none placeholder:text-slate-500"
        id="calc01-expression"
        inputMode="text"
        maxLength={512}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Ex.: sin(30) + 2^3"
        spellCheck={false}
        value={expression}
      />
      <p className="mt-3 min-h-10 break-all font-mono text-2xl font-bold text-cyan-300 sm:text-3xl">
        {result?.display ?? "0"}
      </p>
      <p className="mt-2 text-xs text-slate-400" id="calc01-expression-help">
        Use vírgula ou ponto decimal. Enter ou = calcula.
      </p>
      {error ? (
        <p
          className="mt-2 text-sm font-medium text-red-300"
          id="calc01-expression-error"
          role="alert"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}

function RpnDisplay({
  displayMode,
  error,
  precision,
  state,
  x,
}: {
  displayMode: DisplayMode;
  error?: string;
  precision: number;
  state: RpnState;
  x: string;
}) {
  const rows = (["T", "Z", "Y"] as const).map((label, index) => ({
    label,
    value: state.stack[3 - index],
  }));
  return (
    <div className="rounded-lg bg-navy-950 p-4 text-white shadow-inner">
      <div aria-label="Pilha RPN" className="space-y-1 font-mono" role="group">
        {rows.map((row) => (
          <div
            className="grid grid-cols-[2rem_1fr] gap-2 text-sm text-slate-400"
            key={row.label}
          >
            <span>{row.label}</span>
            <span className="min-w-0 break-all text-right">
              {formatStackValue(row.value, displayMode, precision)}
            </span>
          </div>
        ))}
        <div className="mt-2 grid grid-cols-[2rem_1fr] gap-2 border-t border-slate-700 pt-2 text-xl font-bold text-cyan-300">
          <span>X</span>
          <span className="min-w-0 break-all text-right">{x}</span>
        </div>
      </div>
      <p className="mt-2 text-xs text-slate-400">
        Digite X, pressione ENTER para elevar a pilha e aplique Y op X.
      </p>
      {error ? (
        <p className="mt-2 text-sm font-medium text-red-300" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function Settings({
  angleMode,
  displayMode,
  onAngleMode,
  onDisplayMode,
  onPrecision,
  precision,
}: {
  angleMode: AngleMode;
  displayMode: DisplayMode;
  onAngleMode: (value: AngleMode) => void;
  onDisplayMode: (value: DisplayMode) => void;
  onPrecision: (value: number) => void;
  precision: number;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr]">
      <ModeButtons
        label="Unidade angular"
        options={angleModes}
        value={angleMode}
        onChange={onAngleMode}
      />
      <ModeButtons
        label="Modo de apresentação"
        options={displayModes}
        value={displayMode}
        onChange={onDisplayMode}
      />
      <SelectToolInput
        id="calc01-precision"
        label="Precisão de apresentação"
        onValueChange={(value) => onPrecision(Number(value))}
        options={precisionOptions}
        value={String(precision)}
      />
    </div>
  );
}

function ModeButtons<T extends string>({
  label,
  onChange,
  options,
  value,
}: {
  label: string;
  onChange: (value: T) => void;
  options: readonly { label: string; value: T }[];
  value: T;
}) {
  return (
    <div>
      <p className="mb-2 text-sm font-semibold text-content-primary">{label}</p>
      <div aria-label={label} className="grid grid-cols-3 gap-2" role="group">
        {options.map((option) => (
          <Button
            aria-pressed={value === option.value}
            key={option.value}
            onClick={() => onChange(option.value)}
            size="sm"
            variant={value === option.value ? "primary" : "outline"}
          >
            {option.label}
          </Button>
        ))}
      </div>
    </div>
  );
}

type MemoryAction = "add" | "clear" | "recall" | "store" | "subtract";
function MemoryControls({
  memory,
  onAction,
}: {
  memory: number | null;
  onAction: (action: MemoryAction) => void;
}) {
  const actions: readonly [string, MemoryAction][] = [
    ["STO", "store"],
    ["RCL", "recall"],
    ["M+", "add"],
    ["M−", "subtract"],
    ["MC", "clear"],
  ];
  return (
    <section aria-labelledby="calc01-memory">
      <div className="mb-2 flex items-center justify-between gap-3">
        <h2
          className="text-sm font-semibold text-content-primary"
          id="calc01-memory"
        >
          Memória M
        </h2>
        <span className="font-mono text-xs text-content-secondary">
          {memory === null ? "vazia" : memory}
        </span>
      </div>
      <div className="grid grid-cols-5 gap-2">
        {actions.map(([label, action]) => (
          <Button
            key={label}
            onClick={() => onAction(action)}
            size="sm"
            variant="outline"
          >
            {label}
          </Button>
        ))}
      </div>
    </section>
  );
}

function ScientificPad({
  mode,
  onAlg,
  onConstant,
  onRpn,
  onRpnBinary,
  onSecondLayer,
  secondLayer,
}: {
  mode: CalculatorMode;
  onAlg: (label: string, value: string) => void;
  onConstant: (value: number) => void;
  onRpn: (operation: RpnUnary, label: string) => void;
  onRpnBinary: (symbol: keyof typeof binarySymbols) => void;
  onSecondLayer: () => void;
  secondLayer: boolean;
}) {
  const primaryExtra = [
    ["x!", "factorial", "!"],
    ["%", "percent", "%"],
    ["±", "negate", "negate"],
  ] as const;
  const secondaryBinary = [
    ["y√x", "root"],
    ["mod", "mod"],
    ["nPr", "npr"],
    ["nCr", "ncr"],
  ] as const;
  const keys = secondLayer ? secondaryScientificKeys : primaryScientificKeys;
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-content-primary">
          Funções científicas
        </p>
        <Button
          aria-pressed={secondLayer}
          onClick={onSecondLayer}
          size="sm"
          variant={secondLayer ? "primary" : "outline"}
        >
          2nd
        </Button>
      </div>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {keys.map(([label, value]) => (
          <Button
            key={label}
            onClick={() =>
              mode === "alg" ? onAlg(label, value) : onRpn(value, label)
            }
            size="sm"
            variant="outline"
          >
            {label}
          </Button>
        ))}
        {!secondLayer
          ? primaryExtra.map(([label, operation, alg]) => (
              <Button
                key={label}
                onClick={() =>
                  mode === "alg" ? onAlg(label, alg) : onRpn(operation, label)
                }
                size="sm"
                variant="outline"
              >
                {label}
              </Button>
            ))
          : secondaryBinary.map(([label, operation]) => (
              <Button
                key={label}
                onClick={() =>
                  mode === "alg" ? onAlg(label, operation) : onRpnBinary(label)
                }
                size="sm"
                variant="outline"
              >
                {label}
              </Button>
            ))}
        <Button
          onClick={() =>
            mode === "alg" ? onAlg("π", "π") : onConstant(Math.PI)
          }
          size="sm"
          variant="outline"
        >
          π
        </Button>
        <Button
          onClick={() =>
            mode === "alg" ? onAlg("e", "e") : onConstant(Math.E)
          }
          size="sm"
          variant="outline"
        >
          e
        </Button>
        {secondLayer ? (
          <>
            <Button
              onClick={() =>
                mode === "alg"
                  ? onAlg("φ", "phi")
                  : onConstant((1 + Math.sqrt(5)) / 2)
              }
              size="sm"
              variant="outline"
            >
              φ
            </Button>
            <Button
              onClick={() =>
                mode === "alg" ? onAlg("τ", "tau") : onConstant(2 * Math.PI)
              }
              size="sm"
              variant="outline"
            >
              τ
            </Button>
            {mode === "alg" ? (
              <Button
                aria-label="Separador de argumentos"
                onClick={() => onAlg(";", ";")}
                size="sm"
                variant="outline"
              >
                ;
              </Button>
            ) : null}
          </>
        ) : null}
        {mode === "alg" ? (
          <Button onClick={() => onAlg("xʸ", "^")} size="sm" variant="outline">
            xʸ
          </Button>
        ) : null}
      </div>
    </div>
  );
}

function AlgKeypad({
  append,
  backspace,
  clear,
  execute,
  processing,
}: {
  append: (value: string) => void;
  backspace: () => void;
  clear: () => void;
  execute: () => void;
  processing: boolean;
}) {
  return (
    <div>
      <p className="mb-2 text-sm font-semibold text-content-primary">Teclado</p>
      <div className="grid grid-cols-4 gap-2">
        <Button onClick={() => append("(")} size="sm" variant="outline">
          (
        </Button>
        <Button onClick={() => append(")")} size="sm" variant="outline">
          )
        </Button>
        <Button
          aria-label="Apagar último caractere"
          onClick={backspace}
          size="sm"
          variant="outline"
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
        <Button className="col-span-4" disabled={processing} onClick={execute}>
          {processing ? "Calculando…" : "="}
        </Button>
      </div>
    </div>
  );
}

function RpnKeypad({
  backspace,
  binary,
  clear,
  digit,
  enter,
  stackAction,
}: {
  backspace: () => void;
  binary: (symbol: keyof typeof binarySymbols) => void;
  clear: () => void;
  digit: (value: string) => void;
  enter: () => void;
  stackAction: (action: "drop" | "rollDown" | "swap") => void;
}) {
  const keys = [
    ["7", "8", "9", "÷"],
    ["4", "5", "6", "×"],
    ["1", "2", "3", "−"],
    ["0", ",", "CE", "+"],
  ].flat();
  return (
    <div>
      <p className="mb-2 text-sm font-semibold text-content-primary">
        Teclado RPN
      </p>
      <div className="grid grid-cols-4 gap-2">
        <Button onClick={() => stackAction("swap")} size="sm" variant="outline">
          X↔Y
        </Button>
        <Button
          onClick={() => stackAction("rollDown")}
          size="sm"
          variant="outline"
        >
          R↓
        </Button>
        <Button onClick={() => stackAction("drop")} size="sm" variant="outline">
          DROP
        </Button>
        <Button
          aria-label="Apagar entrada X"
          onClick={backspace}
          size="sm"
          variant="outline"
        >
          ⌫
        </Button>
        {keys.map((key) =>
          key === "CE" ? (
            <Button key={key} onClick={clear} size="sm" variant="danger">
              CE
            </Button>
          ) : (
            <Button
              key={key}
              onClick={() =>
                key in binarySymbols
                  ? binary(key as keyof typeof binarySymbols)
                  : digit(key)
              }
              size="sm"
              variant={key in binarySymbols ? "secondary" : "outline"}
            >
              {key}
            </Button>
          ),
        )}
        <Button onClick={() => binary("xʸ")} size="sm" variant="secondary">
          yˣ
        </Button>
        <Button className="col-span-3" onClick={enter}>
          ENTER
        </Button>
      </div>
      <p className="mt-2 text-xs text-content-secondary">
        Atalhos: Enter, operadores, S (X↔Y), R (R↓) e D (DROP).
      </p>
    </div>
  );
}

function HistoryPanel({
  entries,
  onClear,
  onReuse,
  precision,
}: {
  entries: readonly Calc01HistoryEntry[];
  onClear: () => void;
  onReuse: (entry: Calc01HistoryEntry) => void;
  precision: number;
}) {
  return (
    <section
      aria-labelledby="calc01-history"
      className="space-y-3 border-t border-slate-200 pt-4"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-semibold text-content-primary" id="calc01-history">
          Histórico local
        </h2>
        <Button
          disabled={entries.length === 0}
          onClick={onClear}
          size="sm"
          variant="outline"
        >
          Limpar histórico
        </Button>
      </div>
      {entries.length === 0 ? (
        <p className="text-sm text-content-secondary">
          Nenhum cálculo registrado.
        </p>
      ) : (
        <ol className="max-h-64 space-y-2 overflow-y-auto pr-1">
          {entries.map((entry) => (
            <li
              className="flex min-w-0 items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3"
              key={entry.id}
            >
              <div className="min-w-0">
                <p className="truncate font-mono text-xs uppercase text-content-secondary">
                  {entry.mode} · {entry.summary}
                </p>
                <p className="break-all font-mono font-semibold text-content-primary">
                  {formatCalculatorValue(entry.result, "normal", precision)}
                </p>
              </div>
              <Button
                onClick={() => onReuse(entry)}
                size="sm"
                variant="outline"
              >
                Usar
              </Button>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

function Calc01Help() {
  return (
    <div className="space-y-6">
      <section aria-labelledby="calc01-method">
        <h2 className="font-bold text-content-primary" id="calc01-method">
          Convenções ALG e RPN
        </h2>
        <p className="mt-3">
          ALG preserva a precedência documentada. Em RPN, a pilha é T, Z, Y, X:
          ENTER duplica X em Y; funções unárias substituem X; operações binárias
          calculam Y op X, descartam os operandos e colocam o resultado em X. T
          é duplicado ao descer uma pilha cheia. Erros não alteram a pilha.
        </p>
      </section>
      <section aria-labelledby="calc01-modes">
        <h2 className="font-bold text-content-primary" id="calc01-modes">
          Troca de modo, ângulos e apresentação
        </h2>
        <p className="mt-3">
          Alternar ALG/RPN mantém ANS, ângulo e apresentação, mas não converte
          implicitamente expressão e pilha. DEG, RAD e GRAD afetam as funções
          trigonométricas; Normal, SCI e ENG alteram somente a representação.
          Use 2nd para acessar funções inversas, x³, ∛x, log₂, exponenciais,
          arredondamentos, módulo e combinatória.
        </p>
      </section>
      <section aria-labelledby="calc01-examples">
        <h2 className="font-bold text-content-primary" id="calc01-examples">
          Sintaxe e exemplos
        </h2>
        <p className="mt-3">
          No modo ALG, funções de dois argumentos usam ponto e vírgula: por
          exemplo, root(3;27), mod(10;3), nPr(5;2) e nCr(5;2). O separador evita
          ambiguidade com a vírgula decimal brasileira. No modo RPN, essas
          funções usam Y como primeiro argumento e X como segundo. As constantes
          disponíveis são π, e, φ e τ.
        </p>
      </section>
      <section aria-labelledby="calc01-state">
        <h2 className="font-bold text-content-primary" id="calc01-state">
          Memória, histórico e dados locais
        </h2>
        <p className="mt-3">
          M é um único registrador com STO, RCL, M+, M− e MC. O histórico mantém
          no máximo 50 resultados reutilizáveis. Modo, preferências, M e
          histórico usam uma chave local versionada e independente do Workspace;
          “Limpar dados locais” remove essa chave. A calculadora continua
          funcional se o armazenamento estiver indisponível.
        </p>
      </section>
      <section aria-labelledby="calc01-limits">
        <h2 className="font-bold text-content-primary" id="calc01-limits">
          Limites e segurança
        </h2>
        <p className="mt-3">
          Expressões são dados processados por parser próprio, nunca como
          JavaScript. Permanecem os limites de 512 caracteres, 256 tokens e 48
          níveis. Os valores internos seguem IEEE 754; NaN e infinito não são
          exibidos. Fatorial, nPr e nCr aceitam somente inteiros não negativos
          dentro dos limites documentados; raízes pares de números negativos e
          divisão ou módulo por zero são recusados. RPN reutiliza exatamente as
          mesmas operações e validações do engine ALG.
        </p>
      </section>
      <section aria-labelledby="calc01-privacy">
        <h2 className="font-bold text-content-primary" id="calc01-privacy">
          Privacidade
        </h2>
        <p className="mt-3">
          Cálculos são locais. Expressões, pilha, resultados e memória não são
          enviados ao backend, analytics, URL ou logs. Somente a allowlist
          descrita acima é persistida no navegador.
        </p>
      </section>
    </div>
  );
}
