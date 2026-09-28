import type { ToolIssue, ToolIssueCode } from "./contracts";

const publicFallbacks: Record<ToolIssueCode, string> = {
  INPUT_INVALID: "Revise os dados informados.",
  ASSUMPTION_REQUIRED: "Informe a hipótese necessária para continuar.",
  UNSUPPORTED: "Este formato ou opção ainda não é suportado.",
  LIMIT_EXCEEDED: "O limite seguro desta operação foi excedido.",
  PROCESSING_FAILED: "Não foi possível concluir o processamento.",
  RESULT_WARNING: "Resultado gerado com observações.",
};

export function toolError(
  code: Exclude<ToolIssueCode, "RESULT_WARNING">,
  message = publicFallbacks[code],
  field?: string,
): ToolIssue {
  return { code, field, message, severity: "error" };
}

export function toolWarning(
  message = publicFallbacks.RESULT_WARNING,
  field?: string,
): ToolIssue {
  return { code: "RESULT_WARNING", field, message, severity: "warning" };
}

export function processingFailure(): ToolIssue {
  return toolError("PROCESSING_FAILED");
}

export function sanitizeIssue(issue: ToolIssue): ToolIssue {
  const message = issue.message.trim();
  return {
    ...issue,
    message:
      message.length > 0 && message.length <= 240
        ? message
        : publicFallbacks[issue.code],
  };
}
