import type { ReactNode } from "react";

import { Card } from "@/components/ui/Card";

import type { ToolIssue } from "../contracts";

export type ToolExecutionState = "error" | "idle" | "processing" | "success";

export function ToolFrameworkShell({
  actions,
  children,
  errors = [],
  help,
  result,
  state,
  title,
  warnings = [],
}: {
  actions?: ReactNode;
  children?: ReactNode;
  errors?: readonly ToolIssue[];
  help?: ReactNode;
  result?: ReactNode;
  state: ToolExecutionState;
  title: string;
  warnings?: readonly ToolIssue[];
}) {
  return (
    <div aria-busy={state === "processing"} className="space-y-6">
      <Card className="p-6 sm:p-8">
        <h2 className="text-xl font-bold text-content-primary">{title}</h2>
        <div className="mt-6">{children}</div>
      </Card>

      <section aria-labelledby="nxt-result-title" aria-live="polite">
        <Card className="p-6 sm:p-8">
          <h2
            className="text-xl font-bold text-content-primary"
            id="nxt-result-title"
          >
            Resultado
          </h2>
          {state === "processing" ? (
            <p className="mt-4 text-content-secondary">Processando…</p>
          ) : null}
          {state === "idle" ? (
            <p className="mt-4 text-content-secondary">
              Preencha os campos e execute a ferramenta para obter um resultado.
            </p>
          ) : null}
          {errors.length > 0 ? (
            <div
              className="border-danger-200 mt-4 rounded-lg border bg-danger-50 p-4"
              role="alert"
            >
              <p className="font-semibold text-danger-800">
                Revise os dados informados
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-danger-800">
                {errors.map((error, index) => (
                  <li
                    key={`${error.code}-${error.field ?? "general"}-${index}`}
                  >
                    {error.message}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {state === "error" && errors.length === 0 ? (
            <p className="mt-4 text-content-secondary">
              Revise os campos destacados para continuar.
            </p>
          ) : null}
          {warnings.length > 0 ? (
            <div className="border-warning-200 mt-4 rounded-lg border bg-warning-50 p-4">
              <p className="text-warning-900 font-semibold">Atenção</p>
              <ul className="text-warning-900 mt-2 list-disc space-y-1 pl-5 text-sm">
                {warnings.map((warning, index) => (
                  <li
                    key={`${warning.code}-${warning.field ?? "general"}-${index}`}
                  >
                    {warning.message}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {state === "success" ? <div className="mt-5">{result}</div> : null}
          {actions ? (
            <div className="mt-6 border-t border-slate-200 pt-5">{actions}</div>
          ) : null}
        </Card>
      </section>

      {help ? (
        <aside aria-label="Ajuda e metodologia">
          <Card className="p-6 text-sm leading-relaxed text-content-secondary sm:p-8">
            {help}
          </Card>
        </aside>
      ) : null}
    </div>
  );
}
