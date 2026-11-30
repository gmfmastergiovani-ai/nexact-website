import {
  CAD01_INSPECTOR_VERSION,
  CAD01_LIMITS,
  homologatedVersions,
  insertionUnits,
  interpretedEntityTypes,
  knownVersions,
  partialEntityTypes,
} from "./constants";
import type {
  DxfBlockReport,
  DxfBounds,
  DxfDiagnostic,
  DxfEntitySupport,
  DxfEntityTypeReport,
  DxfInspectionResult,
  DxfLayerReport,
  DxfUnitsReport,
  DxfVersionReport,
} from "./types";

type DxfGroup = { code: number; line: number; value: string };
type DxfRecord = { groups: readonly DxfGroup[]; type: string };

const binarySentinel = "AutoCAD Binary DXF";

function failure(code: string, message: string): DxfInspectionResult {
  return { diagnostics: [{ code, message, severity: "error" }], ok: false };
}

function parseFinite(value: string | undefined) {
  if (
    value === undefined ||
    !/^[+\-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+\-]?\d+)?$/.test(value.trim())
  )
    return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function firstValue(record: readonly DxfGroup[], code: number) {
  return record.find((group) => group.code === code)?.value;
}

function firstNumber(record: readonly DxfGroup[], code: number) {
  return parseFinite(firstValue(record, code));
}

function records(groups: readonly DxfGroup[]) {
  const result: DxfRecord[] = [];
  let current: DxfGroup[] | undefined;
  for (const group of groups) {
    if (group.code === 0) {
      if (current?.length)
        result.push({ groups: current, type: current[0].value.toUpperCase() });
      current = [group];
    } else if (current) current.push(group);
  }
  if (current?.length)
    result.push({ groups: current, type: current[0].value.toUpperCase() });
  return result;
}

function mergeBounds(current: DxfBounds | undefined, next: DxfBounds) {
  if (!current) return { ...next };
  return {
    maxX: Math.max(current.maxX, next.maxX),
    maxY: Math.max(current.maxY, next.maxY),
    minX: Math.min(current.minX, next.minX),
    minY: Math.min(current.minY, next.minY),
  };
}

function pointBounds(x: number | undefined, y: number | undefined) {
  return x === undefined || y === undefined
    ? undefined
    : { maxX: x, maxY: y, minX: x, minY: y };
}

function angleOnArc(angle: number, start: number, end: number) {
  const normalize = (value: number) => ((value % 360) + 360) % 360;
  const normalizedAngle = normalize(angle);
  const normalizedStart = normalize(start);
  const normalizedEnd = normalize(end);
  if (normalizedStart <= normalizedEnd)
    return (
      normalizedAngle >= normalizedStart && normalizedAngle <= normalizedEnd
    );
  return normalizedAngle >= normalizedStart || normalizedAngle <= normalizedEnd;
}

function entityBounds(record: DxfRecord) {
  if (record.type === "POINT")
    return pointBounds(
      firstNumber(record.groups, 10),
      firstNumber(record.groups, 20),
    );
  if (record.type === "LINE") {
    const start = pointBounds(
      firstNumber(record.groups, 10),
      firstNumber(record.groups, 20),
    );
    const end = pointBounds(
      firstNumber(record.groups, 11),
      firstNumber(record.groups, 21),
    );
    return start && end ? mergeBounds(start, end) : undefined;
  }
  if (record.type === "CIRCLE") {
    const x = firstNumber(record.groups, 10);
    const y = firstNumber(record.groups, 20);
    const radius = firstNumber(record.groups, 40);
    return x === undefined ||
      y === undefined ||
      radius === undefined ||
      radius < 0
      ? undefined
      : {
          maxX: x + radius,
          maxY: y + radius,
          minX: x - radius,
          minY: y - radius,
        };
  }
  if (record.type === "ARC") {
    const x = firstNumber(record.groups, 10);
    const y = firstNumber(record.groups, 20);
    const radius = firstNumber(record.groups, 40);
    const start = firstNumber(record.groups, 50);
    const end = firstNumber(record.groups, 51);
    if (
      x === undefined ||
      y === undefined ||
      radius === undefined ||
      radius < 0 ||
      start === undefined ||
      end === undefined
    )
      return undefined;
    const angles = [
      start,
      end,
      ...[0, 90, 180, 270].filter((angle) => angleOnArc(angle, start, end)),
    ];
    return angles.reduce<DxfBounds | undefined>((bounds, angle) => {
      const radians = (angle * Math.PI) / 180;
      return mergeBounds(bounds, {
        maxX: x + radius * Math.cos(radians),
        maxY: y + radius * Math.sin(radians),
        minX: x + radius * Math.cos(radians),
        minY: y + radius * Math.sin(radians),
      });
    }, undefined);
  }
  if (record.type === "LWPOLYLINE") {
    let bounds: DxfBounds | undefined;
    let x: number | undefined;
    for (const group of record.groups) {
      if (group.code === 10) x = parseFinite(group.value);
      if (group.code === 20 && x !== undefined) {
        const point = pointBounds(x, parseFinite(group.value));
        if (point) bounds = mergeBounds(bounds, point);
        x = undefined;
      }
    }
    return bounds;
  }
  return undefined;
}

function variableMap(groups: readonly DxfGroup[]) {
  const variables = new Map<string, DxfGroup[]>();
  let name: string | undefined;
  for (const group of groups) {
    if (group.code === 9) {
      name = group.value.toUpperCase();
      variables.set(name, []);
    } else if (name) variables.get(name)?.push(group);
  }
  return variables;
}

function boundsFromVariable(groups: readonly DxfGroup[] | undefined) {
  if (!groups) return undefined;
  const x = parseFinite(groups.find((group) => group.code === 10)?.value);
  const y = parseFinite(groups.find((group) => group.code === 20)?.value);
  if (x === undefined || y === undefined) return undefined;
  return { maxX: x, maxY: y, minX: x, minY: y };
}

function pairedBounds(
  minimum: readonly DxfGroup[] | undefined,
  maximum: readonly DxfGroup[] | undefined,
) {
  const min = boundsFromVariable(minimum);
  const max = boundsFromVariable(maximum);
  if (!min || !max || min.minX > max.maxX || min.minY > max.maxY)
    return undefined;
  return { maxX: max.maxX, maxY: max.maxY, minX: min.minX, minY: min.minY };
}

function versionReport(code: string | undefined): DxfVersionReport {
  if (!code) return { status: "absent" };
  if (homologatedVersions[code])
    return { code, label: homologatedVersions[code], status: "homologated" };
  if (knownVersions[code])
    return { code, label: knownVersions[code], status: "unvalidated" };
  return { code, status: "unknown" };
}

function unitsReport(raw: string | undefined): DxfUnitsReport {
  if (raw === undefined) return { status: "absent" };
  const code = Number(raw);
  if (!Number.isInteger(code)) return { status: "unknown" };
  if (code === 0)
    return { code, label: insertionUnits[0], status: "undefined" };
  return insertionUnits[code]
    ? { code, label: insertionUnits[code], status: "defined" }
    : { code, status: "unknown" };
}

function supportFor(type: string): DxfEntitySupport {
  if (interpretedEntityTypes.has(type)) return "interpreted";
  if (partialEntityTypes.has(type)) return "partial";
  return "unknown";
}

function relevantDifference(declared: DxfBounds, calculated: DxfBounds) {
  const scale = Math.max(
    1,
    declared.maxX - declared.minX,
    declared.maxY - declared.minY,
    calculated.maxX - calculated.minX,
    calculated.maxY - calculated.minY,
  );
  const tolerance = scale * 1e-6;
  return (
    Math.abs(declared.minX - calculated.minX) > tolerance ||
    Math.abs(declared.minY - calculated.minY) > tolerance ||
    Math.abs(declared.maxX - calculated.maxX) > tolerance ||
    Math.abs(declared.maxY - calculated.maxY) > tolerance
  );
}

export function inspectDxfBytes(
  bytes: Uint8Array,
  now: () => number = () => performance.now(),
): DxfInspectionResult {
  if (!bytes.length) return failure("EMPTY_FILE", "O arquivo DXF está vazio.");
  if (bytes.byteLength > CAD01_LIMITS.maxBytes)
    return failure("FILE_TOO_LARGE", "O arquivo excede o limite de 2 MiB.");
  const sentinel = String.fromCharCode(
    ...bytes.slice(0, binarySentinel.length),
  );
  if (sentinel === binarySentinel)
    return failure(
      "BINARY_UNSUPPORTED",
      "DXF Binary foi detectado e não é suportado neste marco.",
    );

  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return failure(
      "ENCODING_UNSUPPORTED",
      "O DXF ASCII não é UTF-8/ASCII válido.",
    );
  }
  if (text.includes("\0"))
    return failure(
      "BINARY_UNSUPPORTED",
      "Conteúdo binário ou NUL foi detectado; somente DXF ASCII é suportado.",
    );
  const lines = text.replace(/^\uFEFF/, "").split(/\r\n|\n|\r/);
  if (lines.at(-1) === "") lines.pop();
  const estimatedMemory = bytes.byteLength + text.length * 2 + lines.length * 8;
  if (estimatedMemory > CAD01_LIMITS.maxEstimatedMemoryBytes)
    return failure("MEMORY_LIMIT", "A estimativa de memória excede 64 MiB.");
  if (lines.length % 2 !== 0)
    return failure(
      "TRUNCATED_GROUP",
      "O arquivo termina sem valor para o último group code.",
    );
  if (lines.length / 2 > CAD01_LIMITS.maxGroups)
    return failure(
      "GROUP_LIMIT",
      `O arquivo excede ${CAD01_LIMITS.maxGroups} grupos DXF.`,
    );

  const started = now();
  const groups: DxfGroup[] = [];
  for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 2) {
    const codeLine = lines[lineIndex];
    const valueLine = lines[lineIndex + 1];
    if (
      codeLine.length > CAD01_LIMITS.maxLineLength ||
      valueLine.length > CAD01_LIMITS.maxLineLength
    )
      return failure(
        "LINE_LIMIT",
        `A linha ${lineIndex + 1} excede ${CAD01_LIMITS.maxLineLength} caracteres.`,
      );
    if (valueLine.length > CAD01_LIMITS.maxValueLength)
      return failure(
        "VALUE_LIMIT",
        `O valor na linha ${lineIndex + 2} excede ${CAD01_LIMITS.maxValueLength} caracteres.`,
      );
    if (!/^\s*-?\d+\s*$/.test(codeLine))
      return failure(
        "INVALID_GROUP_CODE",
        `Group code inválido na linha ${lineIndex + 1}.`,
      );
    const code = Number(codeLine.trim());
    if (!Number.isInteger(code) || code < -5 || code > 1071)
      return failure(
        "INVALID_GROUP_CODE",
        `Group code fora do intervalo suportado na linha ${lineIndex + 1}.`,
      );
    groups.push({ code, line: lineIndex + 1, value: valueLine.trim() });
    if (
      lineIndex % 2048 === 0 &&
      now() - started > CAD01_LIMITS.maxProcessingMs
    )
      return failure(
        "PROCESSING_LIMIT",
        `A leitura excedeu ${CAD01_LIMITS.maxProcessingMs} ms.`,
      );
  }

  const sections = new Map<string, DxfGroup[]>();
  const sectionNames: string[] = [];
  let currentSection: string | undefined;
  let sawEof = false;
  for (let index = 0; index < groups.length; index += 1) {
    const group = groups[index];
    if (group.code === 0 && group.value.toUpperCase() === "SECTION") {
      const nameGroup = groups[index + 1];
      if (currentSection || nameGroup?.code !== 2)
        return failure(
          "MALFORMED_SECTION",
          `SECTION inválida próxima à linha ${group.line}.`,
        );
      currentSection = nameGroup.value.toUpperCase();
      if (!sections.has(currentSection)) {
        sections.set(currentSection, []);
        sectionNames.push(currentSection);
      }
      index += 1;
      continue;
    }
    if (group.code === 0 && group.value.toUpperCase() === "ENDSEC") {
      if (!currentSection)
        return failure(
          "MALFORMED_SECTION",
          `ENDSEC sem SECTION na linha ${group.line}.`,
        );
      currentSection = undefined;
      continue;
    }
    if (group.code === 0 && group.value.toUpperCase() === "EOF") {
      sawEof = true;
      continue;
    }
    if (currentSection) sections.get(currentSection)?.push(group);
  }
  if (currentSection)
    return failure(
      "TRUNCATED_SECTION",
      `A seção ${currentSection} não possui ENDSEC.`,
    );
  if (!sections.size || !sawEof)
    return failure(
      "INVALID_STRUCTURE",
      "O arquivo não possui estrutura SECTION/ENDSEC/EOF completa.",
    );

  const diagnostics: DxfDiagnostic[] = [];
  const header = variableMap(sections.get("HEADER") ?? []);
  const version = versionReport(
    header.get("$ACADVER")?.find((group) => group.code === 1)?.value,
  );
  const units = unitsReport(
    header.get("$INSUNITS")?.find((group) => group.code === 70)?.value,
  );
  const declared = pairedBounds(header.get("$EXTMIN"), header.get("$EXTMAX"));
  const limits = pairedBounds(header.get("$LIMMIN"), header.get("$LIMMAX"));

  if (version.status === "absent")
    diagnostics.push({
      code: "VERSION_ABSENT",
      message: "$ACADVER não está presente.",
      severity: "warning",
    });
  else if (version.status !== "homologated")
    diagnostics.push({
      code: "VERSION_UNVALIDATED",
      message: `A versão ${version.code} não pertence ao corpus homologado.`,
      severity: "warning",
    });
  if (units.status === "absent" || units.status === "undefined")
    diagnostics.push({
      code: "UNITS_UNDEFINED",
      message: "$INSUNITS está ausente ou indefinido.",
      severity: "warning",
    });
  else if (units.status === "unknown")
    diagnostics.push({
      code: "UNITS_UNKNOWN",
      message: `O código $INSUNITS ${units.code ?? "inválido"} não é conhecido.`,
      severity: "warning",
    });
  if (!declared)
    diagnostics.push({
      code: "DECLARED_EXTENTS_ABSENT",
      message: "$EXTMIN/$EXTMAX estão ausentes ou inválidos.",
      severity: "info",
    });

  const layerMap = new Map<string, DxfLayerReport>();
  for (const record of records(sections.get("TABLES") ?? [])) {
    if (record.type !== "LAYER") continue;
    if (layerMap.size >= CAD01_LIMITS.maxLayers)
      return failure(
        "LAYER_LIMIT",
        `O arquivo excede ${CAD01_LIMITS.maxLayers} layers.`,
      );
    const name = firstValue(record.groups, 2);
    if (!name) {
      diagnostics.push({
        code: "LAYER_NAME_ABSENT",
        message: "Uma entrada LAYER não possui nome.",
        severity: "warning",
      });
      continue;
    }
    const rawAci = firstNumber(record.groups, 62);
    const flags = firstNumber(record.groups, 70);
    layerMap.set(name, {
      ...(rawAci === undefined
        ? {}
        : { aci: Math.abs(rawAci), off: rawAci < 0 }),
      entityCount: 0,
      ...(flags === undefined
        ? {}
        : { frozen: Boolean(flags & 1), locked: Boolean(flags & 4) }),
      ...(firstValue(record.groups, 6)
        ? { linetype: firstValue(record.groups, 6) }
        : {}),
      name,
    });
  }

  const blockMap = new Map<string, DxfBlockReport>();
  let currentBlock: DxfBlockReport | undefined;
  let blockDefinitionEntityCount = 0;
  for (const record of records(sections.get("BLOCKS") ?? [])) {
    if (record.type === "BLOCK") {
      if (blockMap.size >= CAD01_LIMITS.maxBlocks)
        return failure(
          "BLOCK_LIMIT",
          `O arquivo excede ${CAD01_LIMITS.maxBlocks} blocos.`,
        );
      const name = firstValue(record.groups, 2);
      if (!name) {
        diagnostics.push({
          code: "BLOCK_NAME_ABSENT",
          message: "Uma definição BLOCK não possui nome.",
          severity: "warning",
        });
        currentBlock = undefined;
      } else {
        currentBlock = { definitionEntities: 0, insertions: 0, name };
        blockMap.set(name, currentBlock);
      }
    } else if (record.type === "ENDBLK") currentBlock = undefined;
    else if (currentBlock) {
      if (blockDefinitionEntityCount >= CAD01_LIMITS.maxEntities)
        return failure(
          "ENTITY_LIMIT",
          `As definições de bloco excedem ${CAD01_LIMITS.maxEntities} entidades.`,
        );
      blockDefinitionEntityCount += 1;
      currentBlock.definitionEntities += 1;
    }
  }

  const entityCounts = new Map<string, number>();
  const layerCounts = new Map<string, number>();
  let calculated: DxfBounds | undefined;
  let partialExtents = false;
  let entityCount = 0;
  for (const record of records(sections.get("ENTITIES") ?? [])) {
    if (entityCount >= CAD01_LIMITS.maxEntities)
      return failure(
        "ENTITY_LIMIT",
        `O arquivo excede ${CAD01_LIMITS.maxEntities} entidades.`,
      );
    entityCount += 1;
    entityCounts.set(record.type, (entityCounts.get(record.type) ?? 0) + 1);
    const layer = firstValue(record.groups, 8) ?? "0";
    layerCounts.set(layer, (layerCounts.get(layer) ?? 0) + 1);
    const support = supportFor(record.type);
    if (support === "interpreted") {
      const bounds = entityBounds(record);
      if (bounds) calculated = mergeBounds(calculated, bounds);
      else {
        partialExtents = true;
        diagnostics.push({
          code: "ENTITY_GEOMETRY_INVALID",
          message: `${record.type} possui geometria ausente ou numérica inválida; extents ficaram parciais.`,
          severity: "warning",
        });
      }
    } else partialExtents = true;
    if (record.type === "INSERT") {
      const blockName = firstValue(record.groups, 2);
      if (blockName && blockMap.has(blockName))
        blockMap.get(blockName)!.insertions += 1;
      else
        diagnostics.push({
          code: "BLOCK_REFERENCE_MISSING",
          message: "Uma entidade INSERT referencia bloco ausente ou sem nome.",
          severity: "warning",
        });
    }
    if (now() - started > CAD01_LIMITS.maxProcessingMs)
      return failure(
        "PROCESSING_LIMIT",
        `A inspeção excedeu ${CAD01_LIMITS.maxProcessingMs} ms.`,
      );
  }

  for (const [layer, count] of layerCounts) {
    if (layerMap.has(layer)) layerMap.get(layer)!.entityCount = count;
    else
      diagnostics.push({
        code: "LAYER_REFERENCE_MISSING",
        message: `Há ${count} entidade(s) em um layer sem definição na tabela.`,
        severity: "warning",
      });
  }
  const entityTypes: DxfEntityTypeReport[] = [...entityCounts]
    .map(([type, count]) => ({ count, support: supportFor(type), type }))
    .sort(
      (left, right) =>
        right.count - left.count || left.type.localeCompare(right.type),
    );
  const unknownEntities = entityTypes.filter(
    (entity) => entity.support === "unknown",
  );
  if (unknownEntities.length)
    diagnostics.push({
      code: "UNSUPPORTED_ENTITIES",
      message: `${unknownEntities.reduce((sum, item) => sum + item.count, 0)} entidade(s) de tipo desconhecido/não suportado foram contabilizadas, não descartadas.`,
      severity: "warning",
    });
  if (partialExtents && calculated)
    diagnostics.push({
      code: "CALCULATED_EXTENTS_PARTIAL",
      message:
        "Os extents calculados são parciais porque há entidades sem geometria interpretada.",
      severity: "warning",
    });
  if (
    declared &&
    calculated &&
    !partialExtents &&
    relevantDifference(declared, calculated)
  )
    diagnostics.push({
      code: "EXTENTS_DIFFER",
      message:
        "Os extents declarados diferem dos extents calculados além da tolerância relativa.",
      severity: "warning",
    });
  for (const section of sectionNames) {
    if (
      ![
        "HEADER",
        "TABLES",
        "BLOCKS",
        "ENTITIES",
        "OBJECTS",
        "CLASSES",
        "THUMBNAILIMAGE",
      ].includes(section)
    )
      diagnostics.push({
        code: "UNKNOWN_SECTION",
        message: `A seção ${section} foi reconhecida estruturalmente, mas não interpretada.`,
        severity: "info",
      });
  }

  return {
    ok: true,
    report: {
      blocks: [...blockMap.values()].sort((left, right) =>
        left.name.localeCompare(right.name),
      ),
      counts: {
        blocks: blockMap.size,
        entities: entityCount,
        groups: groups.length,
        layers: layerMap.size,
        unknownEntities: unknownEntities.reduce(
          (sum, item) => sum + item.count,
          0,
        ),
      },
      diagnostics,
      entityTypes,
      extents: {
        ...(calculated ? { calculated } : {}),
        calculatedCompleteness: calculated
          ? partialExtents
            ? "partial"
            : "complete"
          : "unavailable",
        ...(declared ? { declared } : {}),
        ...(limits ? { limits } : {}),
      },
      format: "DXF ASCII",
      inspectorVersion: CAD01_INSPECTOR_VERSION,
      layers: [...layerMap.values()].sort((left, right) =>
        left.name.localeCompare(right.name),
      ),
      sections: sectionNames,
      units,
      version,
    },
  };
}

export const cad01Parser = { inspect: inspectDxfBytes };
