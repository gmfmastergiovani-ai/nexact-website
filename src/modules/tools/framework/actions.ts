import type { ToolStageResult } from "./contracts";
import { toolError } from "./issues";

export type ClipboardAdapter = {
  writeText: (value: string) => Promise<void>;
};

export async function copyText(
  adapter: ClipboardAdapter,
  value: string,
): Promise<ToolStageResult<true>> {
  if (!value.trim()) {
    return {
      issues: [toolError("INPUT_INVALID", "Não há conteúdo para copiar.")],
      ok: false,
    };
  }
  try {
    await adapter.writeText(value);
    return { ok: true, value: true };
  } catch {
    return {
      issues: [
        toolError("PROCESSING_FAILED", "Não foi possível copiar o conteúdo."),
      ],
      ok: false,
    };
  }
}

export function clearValues<T extends Readonly<Record<string, unknown>>>(
  values: T,
): T {
  return Object.fromEntries(
    Object.entries(values).map(([key, value]) => [
      key,
      Array.isArray(value)
        ? []
        : typeof value === "boolean"
          ? false
          : typeof value === "number"
            ? 0
            : "",
    ]),
  ) as T;
}

export function resetValues<T>(defaults: T): T {
  return structuredClone(defaults);
}
