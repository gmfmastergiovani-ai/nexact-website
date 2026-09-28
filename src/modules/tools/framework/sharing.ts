import type { ShareContract } from "./contracts";
import { toolError } from "./issues";

type ShareState = Readonly<Record<string, string | number | boolean>>;

const FORBIDDEN_FIELD =
  /(?:coordinate|file|filename|input|output|raw|result|token)/i;

function allowedFields(contract: ShareContract) {
  return new Map(contract.fields.map((field) => [field.id, field]));
}

export function createShareUrl(
  baseUrl: string,
  state: ShareState,
  contract: ShareContract,
) {
  const allowed = allowedFields(contract);
  const url = new URL(baseUrl);
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    return {
      issues: [
        toolError("UNSUPPORTED", "A URL de compartilhamento não é segura."),
      ],
      ok: false as const,
    };
  }
  url.search = "";
  url.searchParams.set("nxt_v", String(contract.version));

  for (const [key, value] of Object.entries(state)) {
    const field = allowed.get(key);
    if (!field || FORBIDDEN_FIELD.test(key) || typeof value !== field.type) {
      return {
        issues: [
          toolError(
            "UNSUPPORTED",
            "O estado contém dado não compartilhável.",
            key,
          ),
        ],
        ok: false as const,
      };
    }
    url.searchParams.set(key, String(value));
  }

  if (url.toString().length > contract.maximumUrlLength) {
    return {
      issues: [
        toolError(
          "LIMIT_EXCEEDED",
          "O link compartilhável excede o limite seguro.",
        ),
      ],
      ok: false as const,
    };
  }
  return { ok: true as const, value: url.toString() };
}

export function parseShareUrl(urlValue: string, contract: ShareContract) {
  try {
    const url = new URL(urlValue);
    if (url.protocol !== "https:" && url.protocol !== "http:") {
      throw new Error("protocol");
    }
    if (url.toString().length > contract.maximumUrlLength) {
      return {
        issues: [
          toolError(
            "LIMIT_EXCEEDED",
            "O link compartilhável excede o limite seguro.",
          ),
        ],
        ok: false as const,
      };
    }
    if (url.searchParams.get("nxt_v") !== String(contract.version)) {
      return {
        issues: [toolError("UNSUPPORTED", "Versão do link não suportada.")],
        ok: false as const,
      };
    }
    const allowed = allowedFields(contract);
    const state: Record<string, string | number | boolean> = {};
    const seen = new Set<string>();
    for (const [key, raw] of url.searchParams.entries()) {
      if (key === "nxt_v") continue;
      const field = allowed.get(key);
      if (!field || FORBIDDEN_FIELD.test(key) || seen.has(key)) {
        return {
          issues: [
            toolError("UNSUPPORTED", "O link contém campo não permitido.", key),
          ],
          ok: false as const,
        };
      }
      seen.add(key);
      if (field.type === "boolean") {
        if (raw !== "true" && raw !== "false") throw new Error("boolean");
        state[key] = raw === "true";
      } else if (field.type === "number") {
        const value = Number(raw);
        if (!Number.isFinite(value)) throw new Error("number");
        state[key] = value;
      } else {
        state[key] = raw;
      }
    }
    return { ok: true as const, value: state };
  } catch {
    return {
      issues: [toolError("INPUT_INVALID", "Link compartilhável inválido.")],
      ok: false as const,
    };
  }
}

export type ShareAdapter = {
  share?: (data: {
    text?: string;
    title?: string;
    url: string;
  }) => Promise<void>;
  writeClipboard: (value: string) => Promise<void>;
};

export async function shareOrCopy(
  adapter: ShareAdapter,
  data: { text?: string; title?: string; url: string },
) {
  if (adapter.share) {
    try {
      await adapter.share(data);
      return { method: "share" as const, ok: true as const };
    } catch {
      // Some browsers expose Web Share but reject it in the current context.
      // Clipboard remains the deterministic fallback requested by the contract.
    }
  }
  try {
    await adapter.writeClipboard(data.url);
    return { method: "clipboard" as const, ok: true as const };
  } catch {
    return {
      issues: [
        toolError("PROCESSING_FAILED", "Não foi possível compartilhar o link."),
      ],
      ok: false as const,
    };
  }
}
