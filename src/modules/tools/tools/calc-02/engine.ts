import { compileGraphExpression, evaluateGraphExpression } from "./compiler";
import {
  analyzeGraphExtrema,
  analyzeGraphIntersection,
  analyzeGraphZeros,
} from "./analysis";
import { sampleGraphFunction } from "./sampler";
import { analyzeGraphDerivative, integrateGraphFunction } from "./calculus";
import { createGraphTable } from "./table";
import type { Calc02Engine } from "./types";

export const CALC_02_ENGINE_VERSION = "calc-02.1.0.0";

export const calc02Engine: Calc02Engine = {
  analyzeDerivative: analyzeGraphDerivative,
  analyzeExtrema: analyzeGraphExtrema,
  analyzeIntersection: analyzeGraphIntersection,
  analyzeZeros: analyzeGraphZeros,
  compile: compileGraphExpression,
  evaluate: evaluateGraphExpression,
  integrate: integrateGraphFunction,
  sample: sampleGraphFunction,
  table: createGraphTable,
};
