import type { ToolStageResult } from "../../framework/contracts";
import { toolError } from "../../framework/issues";
import { parsePtBrNumber } from "../../framework/parsing";
import { formatNumber, roundForPresentation } from "../../framework/precision";

export function normalizeAzimuth(value: number) {
  const normalized = ((value % 360) + 360) % 360;
  return Object.is(normalized, -0) || normalized === 360 ? 0 : normalized;
}

export function parseDmsAzimuth(
  raw: string,
  field = "azimuth",
): ToolStageResult<number> {
  const input = raw.trim();
  if (!input) {
    return {
      issues: [toolError("INPUT_INVALID", "Informe o azimute em DMS.", field)],
      ok: false,
    };
  }
  const negative = input.startsWith("-");
  const unsigned = input.replace(/^[+-]/, "");
  const tokens = unsigned
    .replace(/[°º′']/g, " ")
    .replace(/[″"]/g, " ")
    .replace(/:/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (tokens.length < 1 || tokens.length > 3) {
    return {
      issues: [
        toolError(
          "INPUT_INVALID",
          "Use DMS como 123° 45′ 30,5″ ou 123 45 30,5.",
          field,
        ),
      ],
      ok: false,
    };
  }
  const parsed = tokens.map((token) => parsePtBrNumber(token, field));
  if (parsed.some((part) => !part.ok)) {
    return {
      issues: parsed.flatMap((part) => (part.ok ? [] : part.issues)),
      ok: false,
    };
  }
  const [degrees, minutes = 0, seconds = 0] = parsed.map((part) =>
    part.ok ? part.value.value : 0,
  );
  if (
    degrees < 0 ||
    minutes < 0 ||
    minutes >= 60 ||
    seconds < 0 ||
    seconds >= 60 ||
    (tokens.length > 1 && !Number.isInteger(degrees))
  ) {
    return {
      issues: [
        toolError(
          "INPUT_INVALID",
          "Em DMS, graus devem ser inteiros e minutos/segundos devem ficar entre 0 e 60.",
          field,
        ),
      ],
      ok: false,
    };
  }
  const decimal = degrees + minutes / 60 + seconds / 3_600;
  return {
    ok: true,
    value: normalizeAzimuth(negative ? -decimal : decimal),
  };
}

export function formatAzimuthDms(value: number, precision: number) {
  const normalized = normalizeAzimuth(value);
  const roundedTotalSeconds = roundForPresentation(
    normalized * 3_600,
    precision,
  );
  const wrappedSeconds =
    roundedTotalSeconds >= 360 * 3_600 ? 0 : roundedTotalSeconds;
  const degrees = Math.floor(wrappedSeconds / 3_600);
  const minutes = Math.floor((wrappedSeconds - degrees * 3_600) / 60);
  const seconds = wrappedSeconds - degrees * 3_600 - minutes * 60;
  const secondsText = formatNumber(seconds, { precision }).padStart(
    precision > 0 ? precision + 3 : 2,
    "0",
  );
  return `${String(degrees).padStart(3, "0")}° ${String(minutes).padStart(2, "0")}′ ${secondsText}″`;
}

export function formatQuadrantBearing(value: number, precision: number) {
  const azimuth = normalizeAzimuth(value);
  if (azimuth === 0) return "N";
  if (azimuth === 90) return "L";
  if (azimuth === 180) return "S";
  if (azimuth === 270) return "O";
  if (azimuth < 90) return `N ${formatAzimuthDms(azimuth, precision)} L`;
  if (azimuth < 180) return `S ${formatAzimuthDms(180 - azimuth, precision)} L`;
  if (azimuth < 270) return `S ${formatAzimuthDms(azimuth - 180, precision)} O`;
  return `N ${formatAzimuthDms(360 - azimuth, precision)} O`;
}
