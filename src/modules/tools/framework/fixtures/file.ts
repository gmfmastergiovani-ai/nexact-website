import { NXT_FRAMEWORK_VERSION } from "../contracts";
import { toolError } from "../issues";
import { createToolEngine } from "../pipeline";
import type {
  FileFixtureCanonical,
  FileFixtureFormatted,
  FileFixtureRaw,
} from "./types";

const MAXIMUM_BYTES = 2 * 1024 * 1024;

export const fileFixtureEngine = createToolEngine<
  FileFixtureRaw,
  FileFixtureRaw,
  FileFixtureRaw,
  FileFixtureCanonical,
  FileFixtureFormatted
>({
  engineVersion: "fixture-file-1",
  format: (canonical) => ({
    ok: true,
    value: {
      summary: `Descritor .${canonical.extension}, ${canonical.size} bytes, aceito pela simulação.`,
    },
  }),
  frameworkVersion: NXT_FRAMEWORK_VERSION,
  normalize: (descriptor) => ({
    ok: true,
    value: {
      ...descriptor,
      extension: descriptor.extension.replace(/^\./, "").toLowerCase(),
      name: descriptor.name.trim(),
    },
  }),
  parse: (raw) => ({ ok: true, value: raw }),
  process: async (descriptor) => ({
    ok: true,
    value: {
      accepted: true,
      extension: descriptor.extension,
      size: descriptor.size,
    },
  }),
  validate: (descriptor) => {
    if (descriptor.extension !== "txt") {
      return {
        issues: [
          toolError("UNSUPPORTED", "A fixture aceita somente descritores TXT."),
        ],
        ok: false,
      };
    }
    if (descriptor.size < 0 || descriptor.size > MAXIMUM_BYTES) {
      return {
        issues: [
          toolError("LIMIT_EXCEEDED", "Descritor acima do limite de 2 MB."),
        ],
        ok: false,
      };
    }
    return { ok: true, value: descriptor };
  },
});
