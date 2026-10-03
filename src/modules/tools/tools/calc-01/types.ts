export type AngleMode = "deg" | "rad" | "grad";
export type DisplayMode = "normal" | "sci" | "eng";
export type CalculatorMode = "alg" | "rpn";

export type CalculatorErrorCode =
  | "ARITY_ERROR"
  | "ANS_UNAVAILABLE"
  | "DIVISION_BY_ZERO"
  | "DOMAIN_ERROR"
  | "EXPRESSION_INCOMPLETE"
  | "EXPRESSION_TOO_LONG"
  | "FACTORIAL_INVALID"
  | "MISMATCHED_PARENTHESES"
  | "NESTING_LIMIT"
  | "NON_FINITE_RESULT"
  | "TOKEN_LIMIT"
  | "UNKNOWN_FUNCTION"
  | "UNKNOWN_TOKEN";

export type CalculatorError = {
  code: CalculatorErrorCode;
  message: string;
  position?: number;
};

export type CalculatorInput = {
  angleMode: AngleMode;
  ans: number | null;
  displayMode: DisplayMode;
  expression: string;
  precision: number;
};

export type CalculatorSuccess = {
  ast: ExpressionNode;
  display: string;
  normalizedExpression: string;
  ok: true;
  value: number;
};

export type CalculatorFailure = {
  error: CalculatorError;
  ok: false;
};

export type CalculatorResult = CalculatorSuccess | CalculatorFailure;

export type RpnStack = readonly [
  x: number | null,
  y: number | null,
  z: number | null,
  t: number | null,
];

export type RpnState = {
  depth: 0 | 1 | 2 | 3 | 4;
  liftOnNextEntry: boolean;
  stack: RpnStack;
};

export const EMPTY_RPN_STATE: RpnState = {
  depth: 0,
  liftOnNextEntry: false,
  stack: [null, null, null, null],
};

export type RpnSuccess = {
  ok: true;
  state: RpnState;
  value: number | null;
};

export type RpnFailure = {
  error: CalculatorError;
  ok: false;
  state: RpnState;
};

export type RpnResult = RpnSuccess | RpnFailure;

export type NumberNode = { type: "number"; value: number };
export type ConstantNode = {
  name: "e" | "phi" | "pi" | "tau";
  type: "constant";
};
export type AnsNode = { type: "ans" };
export type VariableNode = { name: string; type: "variable" };
export type UnaryNode = {
  operand: ExpressionNode;
  operator: "+" | "-";
  type: "unary";
};
export type BinaryNode = {
  left: ExpressionNode;
  operator: "+" | "-" | "*" | "/" | "^";
  right: ExpressionNode;
  type: "binary";
};
export type FunctionNode = {
  arguments: readonly ExpressionNode[];
  name: string;
  type: "function";
};
export type PostfixNode = {
  operand: ExpressionNode;
  operator: "!" | "%";
  type: "postfix";
};

export type ExpressionNode =
  | NumberNode
  | ConstantNode
  | AnsNode
  | VariableNode
  | UnaryNode
  | BinaryNode
  | FunctionNode
  | PostfixNode;

export type EvaluationContext = {
  angleMode: AngleMode;
  ans: number | null;
  variables?: Readonly<Record<string, number>>;
};
