import { CalculatorEngineError } from "./errors";
import { tokenizeExpression, type Token } from "./tokens";
import type { ExpressionNode } from "./types";

export const MAX_AST_DEPTH = 48;

export type ParserOptions = {
  allowedVariables?: readonly string[];
};

class Parser {
  private cursor = 0;
  private readonly allowedVariables: ReadonlySet<string>;

  constructor(
    private readonly tokens: readonly Token[],
    options: ParserOptions,
  ) {
    this.allowedVariables = new Set(options.allowedVariables ?? []);
  }

  parse(): ExpressionNode {
    if (this.peek().type === "eof") {
      throw new CalculatorEngineError(
        "EXPRESSION_INCOMPLETE",
        "Digite uma expressão antes de calcular.",
        0,
      );
    }
    const expression = this.parseAddition(0);
    const trailing = this.peek();
    if (trailing.type !== "eof") {
      const isParenthesis = trailing.type === "right-paren";
      throw new CalculatorEngineError(
        isParenthesis ? "MISMATCHED_PARENTHESES" : "UNKNOWN_TOKEN",
        isParenthesis
          ? "Há um parêntese de fechamento sem abertura correspondente."
          : `Token inesperado “${trailing.lexeme}”.`,
        trailing.position,
      );
    }
    return expression;
  }

  private assertDepth(depth: number) {
    if (depth > MAX_AST_DEPTH) {
      throw new CalculatorEngineError(
        "NESTING_LIMIT",
        `A expressão excede o limite de ${MAX_AST_DEPTH} níveis.`,
        this.peek().position,
      );
    }
  }

  private parseAddition(depth: number): ExpressionNode {
    this.assertDepth(depth);
    let node = this.parseMultiplication(depth + 1);
    while (this.matchOperator("+") || this.matchOperator("-")) {
      const operator = this.previous().lexeme as "+" | "-";
      node = {
        left: node,
        operator,
        right: this.parseMultiplication(depth + 1),
        type: "binary",
      };
    }
    return node;
  }

  private parseMultiplication(depth: number): ExpressionNode {
    this.assertDepth(depth);
    let node = this.parseUnary(depth + 1);
    while (this.matchOperator("*") || this.matchOperator("/")) {
      const operator = this.previous().lexeme as "*" | "/";
      node = {
        left: node,
        operator,
        right: this.parseUnary(depth + 1),
        type: "binary",
      };
    }
    return node;
  }

  private parseUnary(depth: number): ExpressionNode {
    this.assertDepth(depth);
    if (this.matchOperator("+") || this.matchOperator("-")) {
      const operator = this.previous().lexeme as "+" | "-";
      return {
        operand: this.parseUnary(depth + 1),
        operator,
        type: "unary",
      };
    }
    return this.parsePower(depth + 1);
  }

  private parsePower(depth: number): ExpressionNode {
    this.assertDepth(depth);
    const base = this.parsePostfix(depth + 1);
    if (!this.matchOperator("^")) return base;
    return {
      left: base,
      operator: "^",
      right: this.parseUnary(depth + 1),
      type: "binary",
    };
  }

  private parsePostfix(depth: number): ExpressionNode {
    this.assertDepth(depth);
    let node = this.parsePrimary(depth + 1);
    while (this.matchOperator("!") || this.matchOperator("%")) {
      node = {
        operand: node,
        operator: this.previous().lexeme as "!" | "%",
        type: "postfix",
      };
    }
    return node;
  }

  private parsePrimary(depth: number): ExpressionNode {
    this.assertDepth(depth);
    const token = this.peek();
    if (token.type === "number") {
      this.advance();
      return { type: "number", value: token.value! };
    }
    if (token.type === "identifier") {
      this.advance();
      if (token.lexeme === "pi") return { name: "pi", type: "constant" };
      if (token.lexeme === "e") return { name: "e", type: "constant" };
      if (token.lexeme === "phi") return { name: "phi", type: "constant" };
      if (token.lexeme === "tau") return { name: "tau", type: "constant" };
      if (token.lexeme === "ans") return { type: "ans" };
      if (this.matchType("left-paren")) {
        const argumentsList = [this.parseAddition(depth + 1)];
        while (this.matchType("argument-separator")) {
          if (argumentsList.length >= 2) {
            throw new CalculatorEngineError(
              "ARITY_ERROR",
              "A função aceita no máximo dois argumentos.",
              this.previous().position,
            );
          }
          argumentsList.push(this.parseAddition(depth + 1));
        }
        this.consumeRightParen();
        return {
          arguments: argumentsList,
          name: token.lexeme,
          type: "function",
        };
      }
      if (this.allowedVariables.has(token.lexeme)) {
        return { name: token.lexeme, type: "variable" };
      }
      throw new CalculatorEngineError(
        "UNKNOWN_TOKEN",
        `Identificador não reconhecido: “${token.lexeme}”.`,
        token.position,
      );
    }
    if (this.matchType("left-paren")) {
      const expression = this.parseAddition(depth + 1);
      this.consumeRightParen();
      return expression;
    }
    if (token.type === "right-paren") {
      throw new CalculatorEngineError(
        "MISMATCHED_PARENTHESES",
        "Há um parêntese de fechamento sem abertura correspondente.",
        token.position,
      );
    }
    throw new CalculatorEngineError(
      "EXPRESSION_INCOMPLETE",
      "A expressão está incompleta.",
      token.position,
    );
  }

  private consumeRightParen() {
    if (this.matchType("right-paren")) return;
    throw new CalculatorEngineError(
      "MISMATCHED_PARENTHESES",
      "Feche todos os parênteses abertos.",
      this.peek().position,
    );
  }

  private matchOperator(operator: string) {
    if (this.peek().type !== "operator" || this.peek().lexeme !== operator)
      return false;
    this.advance();
    return true;
  }

  private matchType(type: Token["type"]) {
    if (this.peek().type !== type) return false;
    this.advance();
    return true;
  }

  private advance() {
    if (this.peek().type !== "eof") this.cursor += 1;
    return this.previous();
  }

  private peek() {
    return this.tokens[this.cursor];
  }

  private previous() {
    return this.tokens[Math.max(0, this.cursor - 1)];
  }
}

export function parseExpression(
  source: string,
  options: ParserOptions = {},
): ExpressionNode {
  return new Parser(tokenizeExpression(source), options).parse();
}
