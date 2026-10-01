import type { CalculatorError, CalculatorErrorCode } from "./types";

export class CalculatorEngineError extends Error {
  readonly code: CalculatorErrorCode;
  readonly position?: number;

  constructor(code: CalculatorErrorCode, message: string, position?: number) {
    super(message);
    this.name = "CalculatorEngineError";
    this.code = code;
    this.position = position;
  }

  toPublicError(): CalculatorError {
    return {
      code: this.code,
      message: this.message,
      ...(this.position === undefined ? {} : { position: this.position }),
    };
  }
}

export function asCalculatorError(error: unknown): CalculatorError {
  if (error instanceof CalculatorEngineError) return error.toPublicError();
  return {
    code: "DOMAIN_ERROR",
    message: "Não foi possível avaliar a expressão.",
  };
}
