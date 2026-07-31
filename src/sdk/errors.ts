export type NexactSdkErrorCode =
  | "AUTHENTICATION"
  | "LICENSE"
  | "NETWORK"
  | "TIMEOUT"
  | "API"
  | "INVALID_DATA"
  | "MISUSE";

export class NexactSdkError extends Error {
  constructor(
    public readonly code: NexactSdkErrorCode,
    message: string,
    public readonly options: {
      cause?: unknown;
      details?: Record<string, unknown>;
      status?: number;
    } = {},
  ) {
    super(message, { cause: options.cause });
    this.name = "NexactSdkError";
  }
}

export function normalizeSdkError(error: unknown) {
  if (error instanceof NexactSdkError) return error;
  if (error instanceof DOMException && error.name === "AbortError")
    return new NexactSdkError(
      "TIMEOUT",
      "A Plataforma NEXACT não respondeu dentro do prazo.",
      { cause: error },
    );
  if (error instanceof TypeError)
    return new NexactSdkError(
      "NETWORK",
      "Não foi possível conectar à Plataforma NEXACT.",
      { cause: error },
    );
  return new NexactSdkError(
    "API",
    "Ocorreu uma falha inesperada na Plataforma NEXACT.",
    { cause: error },
  );
}
