import { compileGraphExpression, evaluateGraphExpression } from "./compiler";
import {
  analyzeGraphExtrema,
  analyzeGraphIntersection,
  analyzeGraphZeros,
} from "./analysis";
import { sampleGraphFunction } from "./sampler";
import { createGraphTable } from "./table";
import type { Calc02Engine } from "./types";

export const CALC_02_ENGINE_VERSION = "calc-02.0.2.0";

export const calc02Engine: Calc02Engine = {
  analyzeExtrema: analyzeGraphExtrema,
  analyzeIntersection: analyzeGraphIntersection,
  analyzeZeros: analyzeGraphZeros,
  compile: compileGraphExpression,
  evaluate: evaluateGraphExpression,
  sample: sampleGraphFunction,
  table: createGraphTable,
};
