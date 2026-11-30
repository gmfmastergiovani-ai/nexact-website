import type { ToolEngine } from "../contracts";

export type ScalarFixtureRaw = { value: string };
export type ScalarFixtureCanonical = { doubledValue: number };
export type ScalarFixtureFormatted = { result: string };

export type TableFixtureRaw = { pasted: string };
export type TableFixtureCanonical = {
  accepted: readonly { label: string; value: number }[];
  rejectedRows: number;
};
export type TableFixtureFormatted = {
  rows: readonly { label: string; value: string }[];
};

export type FileFixtureRaw = {
  extension: string;
  name: string;
  size: number;
};
export type FileFixtureCanonical = {
  accepted: true;
  extension: string;
  size: number;
};
export type FileFixtureFormatted = { summary: string };

export type FixtureEngines = {
  file: ToolEngine<FileFixtureRaw, FileFixtureCanonical, FileFixtureFormatted>;
  scalar: ToolEngine<
    ScalarFixtureRaw,
    ScalarFixtureCanonical,
    ScalarFixtureFormatted
  >;
  table: ToolEngine<
    TableFixtureRaw,
    TableFixtureCanonical,
    TableFixtureFormatted
  >;
};

export type FixtureKind = keyof FixtureEngines;
