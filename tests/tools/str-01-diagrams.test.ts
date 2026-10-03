import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import {
  BeamDiagrams,
  projectDiagramValueToY,
} from "@/modules/tools/tools/str-01/BeamDiagrams";
import { str01Engine } from "@/modules/tools/tools/str-01/engine";
import type { Str01RawInput } from "@/modules/tools/tools/str-01/types";

const baseInput: Str01RawInput = {
  distributedIntensity: "5",
  distributedLoadUnit: "kN/m",
  forceUnit: "kN",
  lengthUnit: "m",
  loadEnd: "4",
  loadStart: "0",
  loadType: "point",
  pointMagnitude: "10",
  pointPosition: "2",
  precision: 3,
  span: "4",
  supportType: "simply-supported",
};

describe("STR-01 convenções gráficas de V e M", () => {
  it("projeta momento positivo abaixo e negativo acima do eixo", () => {
    const positiveZeroY = projectDiagramValueToY(0, 0, 10, "down");
    const positiveY = projectDiagramValueToY(10, 0, 10, "down");
    const negativeZeroY = projectDiagramValueToY(0, -10, 0, "down");
    const negativeY = projectDiagramValueToY(-10, -10, 0, "down");

    expect(positiveY).toBeGreaterThan(positiveZeroY);
    expect(negativeY).toBeLessThan(negativeZeroY);
  });

  it("preserva no DEC a convenção de positivo acima e negativo abaixo", () => {
    const zeroY = projectDiagramValueToY(0, -10, 10, "up");

    expect(projectDiagramValueToY(10, -10, 10, "up")).toBeLessThan(zeroY);
    expect(projectDiagramValueToY(-10, -10, 10, "up")).toBeGreaterThan(zeroY);
  });

  it("mantém valores e sinais do solver e aplica a direção somente na apresentação", async () => {
    const simplySupported = await str01Engine.run(baseInput);
    const cantilever = await str01Engine.run({
      ...baseInput,
      pointPosition: "4",
      supportType: "cantilever",
    });

    expect(simplySupported.ok).toBe(true);
    expect(cantilever.ok).toBe(true);
    if (!simplySupported.ok || !cantilever.ok) return;

    expect(simplySupported.canonical.extrema.maximumMoment).toEqual({
      value: 10_000,
      xMetres: 2,
    });
    expect(cantilever.canonical.extrema.minimumMoment).toEqual({
      value: -40_000,
      xMetres: 0,
    });

    const html = renderToStaticMarkup(
      createElement(BeamDiagrams, { result: simplySupported.canonical }),
    );
    expect(html).toContain(
      'data-diagram-id="str01-shear-diagram" data-positive-direction="up"',
    );
    expect(html).toContain(
      'data-diagram-id="str01-moment-diagram" data-positive-direction="down"',
    );
    expect(html).toContain(
      "Convenção gráfica: momento positivo (+) representado abaixo do eixo.",
    );
  });
});
