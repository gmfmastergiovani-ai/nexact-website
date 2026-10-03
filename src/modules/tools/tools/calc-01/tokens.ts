import { CalculatorEngineError } from "./errors";

export const MAX_EXPRESSION_LENGTH = 512;
export const MAX_TOKEN_COUNT = 256;

export type TokenType =
  | "number"
  | "identifier"
  | "operator"
  | "argument-separator"
  | "left-paren"
  | "right-paren"
  | "eof";

export type Token = {
  lexeme: string;
  position: number;
  type: TokenType;
  value?: number;
};

const operatorMap: Readonly<Record<string, string>> = {
  "−": "-",
  "×": "*",
  "÷": "/",
};

function isDigit(character: string | undefined) {
  return character !== undefined && character >= "0" && character <= "9";
}

function isIdentifierStart(character: string | undefined) {
  return (
    character !== undefined &&
    ((character >= "A" && character <= "Z") ||
      (character >= "a" && character <= "z") ||
      character === "_")
  );
}

function readNumber(source: string, start: number) {
  let cursor = start;
  let decimalSeparator: "," | "." | null = null;

  while (isDigit(source[cursor])) cursor += 1;
  if (source[cursor] === "," || source[cursor] === ".") {
    decimalSeparator = source[cursor] as "," | ".";
    cursor += 1;
    if (!isDigit(source[cursor])) {
      throw new CalculatorEngineError(
        "UNKNOWN_TOKEN",
        "O separador decimal deve ser seguido por um algarismo.",
        cursor - 1,
      );
    }
    while (isDigit(source[cursor])) cursor += 1;
  }

  if (source[cursor] === "e" || source[cursor] === "E") {
    const exponentStart = cursor;
    cursor += 1;
    if (source[cursor] === "+" || source[cursor] === "-") cursor += 1;
    if (!isDigit(source[cursor])) {
      throw new CalculatorEngineError(
        "UNKNOWN_TOKEN",
        "O expoente deve conter pelo menos um algarismo.",
        exponentStart,
      );
    }
    while (isDigit(source[cursor])) cursor += 1;
  }

  const lexeme = source.slice(start, cursor);
  const canonical =
    decimalSeparator === "," ? lexeme.replace(",", ".") : lexeme;
  const value = Number(canonical);
  if (!Number.isFinite(value)) {
    throw new CalculatorEngineError(
      "NON_FINITE_RESULT",
      "O número informado está fora da faixa suportada.",
      start,
    );
  }
  return { cursor, lexeme, value };
}

export function tokenizeExpression(source: string): readonly Token[] {
  if (source.length > MAX_EXPRESSION_LENGTH) {
    throw new CalculatorEngineError(
      "EXPRESSION_TOO_LONG",
      `A expressão deve ter no máximo ${MAX_EXPRESSION_LENGTH} caracteres.`,
    );
  }

  const tokens: Token[] = [];
  let cursor = 0;
  const push = (token: Token) => {
    tokens.push(token);
    if (tokens.length > MAX_TOKEN_COUNT) {
      throw new CalculatorEngineError(
        "TOKEN_LIMIT",
        `A expressão deve ter no máximo ${MAX_TOKEN_COUNT} tokens.`,
        token.position,
      );
    }
  };

  while (cursor < source.length) {
    const character = source[cursor];
    if (/\s/u.test(character)) {
      cursor += 1;
      continue;
    }
    if (
      isDigit(character) ||
      ((character === "." || character === ",") && isDigit(source[cursor + 1]))
    ) {
      const number = readNumber(source, cursor);
      push({
        lexeme: number.lexeme,
        position: cursor,
        type: "number",
        value: number.value,
      });
      cursor = number.cursor;
      continue;
    }
    if (character === "π") {
      push({ lexeme: "pi", position: cursor, type: "identifier" });
      cursor += 1;
      continue;
    }
    if (isIdentifierStart(character)) {
      const start = cursor;
      cursor += 1;
      while (isIdentifierStart(source[cursor]) || isDigit(source[cursor]))
        cursor += 1;
      push({
        lexeme: source.slice(start, cursor).toLowerCase(),
        position: start,
        type: "identifier",
      });
      continue;
    }
    const normalizedOperator = operatorMap[character] ?? character;
    if (["+", "-", "*", "/", "^", "!", "%"].includes(normalizedOperator)) {
      push({
        lexeme: normalizedOperator,
        position: cursor,
        type: "operator",
      });
      cursor += 1;
      continue;
    }
    if (character === "(") {
      push({ lexeme: character, position: cursor, type: "left-paren" });
      cursor += 1;
      continue;
    }
    if (character === ")") {
      push({ lexeme: character, position: cursor, type: "right-paren" });
      cursor += 1;
      continue;
    }
    if (character === ";") {
      push({ lexeme: character, position: cursor, type: "argument-separator" });
      cursor += 1;
      continue;
    }
    throw new CalculatorEngineError(
      "UNKNOWN_TOKEN",
      `Token não reconhecido na posição ${cursor + 1}.`,
      cursor,
    );
  }

  tokens.push({ lexeme: "", position: source.length, type: "eof" });
  return tokens;
}
