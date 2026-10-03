import { NXT_FRAMEWORK_VERSION } from "../contracts";
import { toolError } from "../issues";
import { parsePtBrNumber } from "../parsing";
import { createToolEngine } from "../pipeline";
import { formatNumber } from "../precision";
import type {
  ScalarFixtureCanonical,
  ScalarFixtureFormatted,
  ScalarFixtureRaw,
} from "./types";

export const scalarFixtureEngine = createToolEngine<
  ScalarFixtureRaw,
  number,
  number,
  ScalarFixtureCanonical,
  ScalarFixtureFormatted
>({
  engineVersion: "fixture-scalar-1",
  format: (canonical) => ({
    ok: true,
    value: { result: formatNumber(canonical.doubledValue) },
  }),
  frameworkVersion: NXT_FRAMEWORK_VERSION,
  normalize: (parsed) => ({ ok: true, value: parsed }),
  parse: (raw) => {
    const parsed = parsePtBrNumber(raw.value, "value");
    return parsed.ok
      ? { ok: true, value: parsed.value.value }
      : { issues: parsed.issues, ok: false };
  },
  process: (value) => ({
    ok: true,
    value: { doubledValue: value * 2 },
  }),
  validate: (value) =>
    Math.abs(value) <= 1_000_000
      ? { ok: true, value }
      : {
          issues: [
            toolError(
              "LIMIT_EXCEEDED",
              "A fixture aceita valores entre -1.000.000 e 1.000.000.",
              "value",
            ),
          ],
          ok: false,
        },
});
