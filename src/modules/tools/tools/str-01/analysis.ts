import type {
  Str01BeamModel,
  Str01CanonicalResult,
  Str01DiagramPoint,
  Str01EquilibriumCheck,
  Str01Extreme,
  Str01Load,
  Str01Reactions,
} from "./types";

const SAMPLE_INTERVALS = 120;

function closeTo(a: number, b: number, span: number) {
  return Math.abs(a - b) <= Math.max(1, span) * 1e-12;
}

function clean(value: number, scale = 1) {
  return Math.abs(value) <= Math.max(1, scale) * 1e-12 ? 0 : value;
}

export function loadResultant(load: Str01Load) {
  if (load.type === "point") {
    return {
      forceNewtons: load.magnitudeNewtons,
      positionMetres: load.positionMetres,
    };
  }
  const length = load.endMetres - load.startMetres;
  return {
    forceNewtons: load.intensityNewtonsPerMetre * length,
    positionMetres: (load.startMetres + load.endMetres) / 2,
  };
}

export function solveReactions(model: Str01BeamModel): Str01Reactions {
  const resultants = model.loads.map(loadResultant);
  const totalForce = resultants.reduce(
    (sum, load) => sum + load.forceNewtons,
    0,
  );
  const totalMoment = resultants.reduce(
    (sum, load) => sum + load.forceNewtons * load.positionMetres,
    0,
  );

  if (model.supportType === "cantilever") {
    return {
      fixedMomentNewtonMetres: totalMoment,
      leftVerticalNewtons: totalForce,
      rightVerticalNewtons: null,
    };
  }

  const rightVerticalNewtons = totalMoment / model.spanMetres;
  return {
    fixedMomentNewtonMetres: null,
    leftVerticalNewtons: totalForce - rightVerticalNewtons,
    rightVerticalNewtons,
  };
}

function includedPointLoad(
  position: number,
  x: number,
  side: "left" | "right",
  span: number,
) {
  return position < x || (closeTo(position, x, span) && side === "right");
}

export function shearAt(
  model: Str01BeamModel,
  reactions: Str01Reactions,
  x: number,
  side: "left" | "right" = "right",
) {
  const atLeftEnd = closeTo(x, 0, model.spanMetres);
  let shear = atLeftEnd && side === "left" ? 0 : reactions.leftVerticalNewtons;

  for (const load of model.loads) {
    if (load.type === "point") {
      if (includedPointLoad(load.positionMetres, x, side, model.spanMetres)) {
        shear -= load.magnitudeNewtons;
      }
      continue;
    }
    const loadedLength = Math.max(
      0,
      Math.min(x, load.endMetres) - load.startMetres,
    );
    shear -= load.intensityNewtonsPerMetre * loadedLength;
  }

  if (
    model.supportType === "simply-supported" &&
    side === "right" &&
    closeTo(x, model.spanMetres, model.spanMetres)
  ) {
    shear += reactions.rightVerticalNewtons ?? 0;
  }

  return clean(shear, reactions.leftVerticalNewtons);
}

export function momentAt(
  model: Str01BeamModel,
  reactions: Str01Reactions,
  x: number,
) {
  let moment =
    reactions.leftVerticalNewtons * x -
    (reactions.fixedMomentNewtonMetres ?? 0);

  for (const load of model.loads) {
    if (load.type === "point") {
      if (x > load.positionMetres) {
        moment -= load.magnitudeNewtons * (x - load.positionMetres);
      }
      continue;
    }
    const loadedLength = Math.max(
      0,
      Math.min(x, load.endMetres) - load.startMetres,
    );
    if (loadedLength > 0) {
      const resultant = load.intensityNewtonsPerMetre * loadedLength;
      const centroid = load.startMetres + loadedLength / 2;
      moment -= resultant * (x - centroid);
    }
  }

  return clean(
    moment,
    Math.max(1, Math.abs(reactions.fixedMomentNewtonMetres ?? 0)),
  );
}

export function checkEquilibrium(
  model: Str01BeamModel,
  reactions: Str01Reactions,
): Str01EquilibriumCheck {
  const resultants = model.loads.map(loadResultant);
  const totalForce = resultants.reduce(
    (sum, load) => sum + load.forceNewtons,
    0,
  );
  const loadMoment = resultants.reduce(
    (sum, load) => sum + load.forceNewtons * load.positionMetres,
    0,
  );
  const forceResidual =
    reactions.leftVerticalNewtons +
    (reactions.rightVerticalNewtons ?? 0) -
    totalForce;
  const momentResidual =
    (reactions.fixedMomentNewtonMetres ?? 0) +
    (reactions.rightVerticalNewtons ?? 0) * model.spanMetres -
    loadMoment;
  const forceTolerance = Math.max(1e-9, Math.abs(totalForce) * 1e-10);
  const momentTolerance = Math.max(1e-9, Math.abs(loadMoment) * 1e-10);

  return {
    forceResidualNewtons: clean(forceResidual, totalForce),
    forceToleranceNewtons: forceTolerance,
    momentResidualNewtonMetres: clean(momentResidual, loadMoment),
    momentToleranceNewtonMetres: momentTolerance,
    passed:
      Math.abs(forceResidual) <= forceTolerance &&
      Math.abs(momentResidual) <= momentTolerance,
  };
}

function sortedUnique(values: readonly number[], span: number) {
  return [...values]
    .sort((a, b) => a - b)
    .filter((value, index, sorted) => {
      return index === 0 || !closeTo(value, sorted[index - 1], span);
    });
}

function breakpoints(model: Str01BeamModel) {
  return sortedUnique(
    [
      0,
      model.spanMetres,
      ...model.loads.flatMap((load) =>
        load.type === "point"
          ? [load.positionMetres]
          : [load.startMetres, load.endMetres],
      ),
    ],
    model.spanMetres,
  );
}

function hasShearJump(model: Str01BeamModel, x: number) {
  return (
    closeTo(x, 0, model.spanMetres) ||
    (model.supportType === "simply-supported" &&
      closeTo(x, model.spanMetres, model.spanMetres)) ||
    model.loads.some(
      (load) =>
        load.type === "point" &&
        closeTo(load.positionMetres, x, model.spanMetres),
    )
  );
}

function zeroShearPositions(model: Str01BeamModel, reactions: Str01Reactions) {
  const positions: number[] = [];
  const points = breakpoints(model);
  for (let index = 0; index < points.length - 1; index += 1) {
    const start = points[index];
    const end = points[index + 1];
    if (closeTo(start, end, model.spanMetres)) continue;
    const midpoint = (start + end) / 2;
    const activeIntensity = model.loads.reduce((sum, load) => {
      return load.type === "uniform" &&
        midpoint > load.startMetres &&
        midpoint < load.endMetres
        ? sum + load.intensityNewtonsPerMetre
        : sum;
    }, 0);
    const startShear = shearAt(model, reactions, start, "right");
    if (Math.abs(startShear) <= 1e-12) positions.push(start);
    if (activeIntensity > 0) {
      const root = start + startShear / activeIntensity;
      if (root > start && root < end) positions.push(root);
    }
  }
  return sortedUnique(positions, model.spanMetres);
}

function diagramPositions(model: Str01BeamModel) {
  return sortedUnique(
    [
      ...Array.from(
        { length: SAMPLE_INTERVALS + 1 },
        (_, index) => (model.spanMetres * index) / SAMPLE_INTERVALS,
      ),
      ...breakpoints(model),
    ],
    model.spanMetres,
  );
}

function buildShearDiagram(
  model: Str01BeamModel,
  reactions: Str01Reactions,
): readonly Str01DiagramPoint[] {
  return diagramPositions(model).flatMap((x) => {
    if (!hasShearJump(model, x)) {
      return [{ value: shearAt(model, reactions, x), xMetres: x }];
    }
    return [
      {
        side: "left" as const,
        value: shearAt(model, reactions, x, "left"),
        xMetres: x,
      },
      {
        side: "right" as const,
        value: shearAt(model, reactions, x, "right"),
        xMetres: x,
      },
    ];
  });
}

function buildMomentDiagram(
  model: Str01BeamModel,
  reactions: Str01Reactions,
): readonly Str01DiagramPoint[] {
  return sortedUnique(
    [...diagramPositions(model), ...zeroShearPositions(model, reactions)],
    model.spanMetres,
  ).map((xMetres) => ({
    value: momentAt(model, reactions, xMetres),
    xMetres,
  }));
}

function internalShearPoints(
  model: Str01BeamModel,
  points: readonly Str01DiagramPoint[],
) {
  return points.filter((point) => {
    const outsideLeft =
      point.side === "left" && closeTo(point.xMetres, 0, model.spanMetres);
    const outsideRight =
      point.side === "right" &&
      closeTo(point.xMetres, model.spanMetres, model.spanMetres);
    return !outsideLeft && !outsideRight;
  });
}

function extreme(
  points: readonly Str01DiagramPoint[],
  compare: (candidate: number, current: number) => boolean,
): Str01Extreme {
  return points.reduce<Str01Extreme>(
    (current, point) =>
      compare(point.value, current.value)
        ? { value: point.value, xMetres: point.xMetres }
        : current,
    { value: points[0]?.value ?? 0, xMetres: points[0]?.xMetres ?? 0 },
  );
}

export function analyzeBeam(
  model: Str01BeamModel,
): Pick<
  Str01CanonicalResult,
  "diagram" | "equilibrium" | "extrema" | "reactions"
> {
  const reactions = solveReactions(model);
  const equilibrium = checkEquilibrium(model, reactions);
  const shear = buildShearDiagram(model, reactions);
  const moment = buildMomentDiagram(model, reactions);
  const internalShear = internalShearPoints(model, shear);
  return {
    diagram: { moment, shear },
    equilibrium,
    extrema: {
      maximumMoment: extreme(
        moment,
        (candidate, current) => candidate > current,
      ),
      maximumShear: extreme(
        internalShear,
        (candidate, current) => candidate > current,
      ),
      minimumMoment: extreme(
        moment,
        (candidate, current) => candidate < current,
      ),
      minimumShear: extreme(
        internalShear,
        (candidate, current) => candidate < current,
      ),
    },
    reactions,
  };
}
