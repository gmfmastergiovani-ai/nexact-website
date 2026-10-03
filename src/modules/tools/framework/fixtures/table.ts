import { NXT_FRAMEWORK_VERSION } from "../contracts";
import { toolError, toolWarning } from "../issues";
import { parseDelimitedRows, parsePtBrNumber } from "../parsing";
import { createToolEngine } from "../pipeline";
import { formatNumber } from "../precision";
import type {
  TableFixtureCanonical,
  TableFixtureFormatted,
  TableFixtureRaw,
} from "./types";

type ParsedRow = readonly [string, string];

export const tableFixtureEngine = createToolEngine<
  TableFixtureRaw,
  readonly (readonly string[])[],
  readonly ParsedRow[],
  TableFixtureCanonical,
  TableFixtureFormatted
>({
  engineVersion: "fixture-table-1",
  format: (canonical) => ({
    ok: true,
    value: {
      rows: canonical.accepted.map((row) => ({
        label: row.label,
        value: formatNumber(row.value),
      })),
    },
  }),
  frameworkVersion: NXT_FRAMEWORK_VERSION,
  normalize: (rows) => ({
    ok: true,
    value: rows.map((row) => [row[0]?.trim() ?? "", row[1]?.trim() ?? ""]),
  }),
  parse: (raw) => parseDelimitedRows(raw.pasted, { maximumRows: 100 }),
  process: (rows) => {
    const accepted: { label: string; value: number }[] = [];
    let rejectedRows = 0;
    for (const [label, rawValue] of rows) {
      const parsed = parsePtBrNumber(rawValue);
      if (!label || !parsed.ok) {
        rejectedRows += 1;
        continue;
      }
      accepted.push({ label, value: parsed.value.value });
    }
    return {
      issues:
        rejectedRows > 0
          ? [
              toolWarning(
                `${rejectedRows} linha(s) inválida(s) foram ignoradas na fixture.`,
              ),
            ]
          : undefined,
      ok: true,
      value: { accepted, rejectedRows },
    };
  },
  validate: (rows) =>
    rows.length > 0
      ? { ok: true, value: rows }
      : {
          issues: [
            toolError(
              "INPUT_INVALID",
              "Cole ao menos uma linha com duas colunas.",
            ),
          ],
          ok: false,
        },
});
