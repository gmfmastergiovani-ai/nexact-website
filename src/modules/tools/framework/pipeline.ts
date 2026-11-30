import type {
  ToolEngine,
  ToolPipelineDefinition,
  ToolPipelineFailure,
  ToolStageResult,
} from "./contracts";
import { processingFailure, sanitizeIssue } from "./issues";

function failure(
  stage: ToolPipelineFailure["stage"],
  result: Extract<ToolStageResult<unknown>, { ok: false }>,
): ToolPipelineFailure {
  return { issues: result.issues.map(sanitizeIssue), ok: false, stage };
}

export function createToolEngine<
  TRaw,
  TParsed,
  TNormalized,
  TCanonical,
  TFormatted,
>(
  definition: ToolPipelineDefinition<
    TRaw,
    TParsed,
    TNormalized,
    TCanonical,
    TFormatted
  >,
): ToolEngine<TRaw, TCanonical, TFormatted> {
  return {
    engineVersion: definition.engineVersion,
    frameworkVersion: definition.frameworkVersion,
    async run(raw) {
      try {
        const parsed = definition.parse(raw);
        if (!parsed.ok) return failure("parse", parsed);

        const normalized = definition.normalize(parsed.value);
        if (!normalized.ok) return failure("normalize", normalized);

        const validated = definition.validate(normalized.value);
        if (!validated.ok) return failure("validate", validated);

        const processed = await definition.process(validated.value);
        if (!processed.ok) return failure("process", processed);

        const formatted = definition.format(processed.value);
        if (!formatted.ok) return failure("format", formatted);

        return {
          canonical: processed.value,
          formatted: formatted.value,
          ok: true,
          warnings: [
            ...(parsed.issues ?? []),
            ...(normalized.issues ?? []),
            ...(validated.issues ?? []),
            ...(processed.issues ?? []),
            ...(formatted.issues ?? []),
          ]
            .filter((issue) => issue.severity === "warning")
            .map(sanitizeIssue),
        };
      } catch {
        return {
          issues: [processingFailure()],
          ok: false,
          stage: "process",
        };
      }
    },
  };
}
