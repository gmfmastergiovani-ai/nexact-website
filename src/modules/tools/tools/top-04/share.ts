import type { OutputConfiguration, PointDelimiter } from "./types";

const allowedFormats = new Set(["PNEZD", "PENZD", "NEZ", "ENZ"]);
const allowedDelimiters = new Set<PointDelimiter>([",", ";", "\t", " "]);

export function createTop04ShareUrl(
  baseUrl: string,
  configuration: OutputConfiguration,
) {
  const url = new URL(baseUrl);
  url.search = "";
  url.searchParams.set("nxt_v", "1");
  url.searchParams.set("out", configuration.format);
  url.searchParams.set(
    "del",
    configuration.delimiter === "\t"
      ? "tab"
      : configuration.delimiter === " "
        ? "space"
        : configuration.delimiter,
  );
  url.searchParams.set("dec", configuration.decimal);
  url.searchParams.set("head", configuration.includeHeader ? "1" : "0");
  url.searchParams.set("prec", String(configuration.precision));
  url.searchParams.set("ext", configuration.extension);
  return url.toString();
}

export function parseTop04ShareUrl(
  value: string,
): OutputConfiguration | undefined {
  const url = new URL(value);
  if (url.searchParams.get("nxt_v") !== "1") return undefined;
  const format = url.searchParams.get("out") ?? "";
  const rawDelimiter = url.searchParams.get("del");
  const delimiter =
    rawDelimiter === "tab"
      ? "\t"
      : rawDelimiter === "space"
        ? " "
        : rawDelimiter;
  const decimal = url.searchParams.get("dec");
  const precision = Number(url.searchParams.get("prec"));
  const extension = url.searchParams.get("ext");
  if (
    !allowedFormats.has(format) ||
    !allowedDelimiters.has(delimiter as PointDelimiter) ||
    (decimal !== "," && decimal !== ".") ||
    !Number.isInteger(precision) ||
    precision < 0 ||
    precision > 8 ||
    (extension !== "csv" && extension !== "txt")
  )
    return undefined;
  return {
    decimal,
    delimiter: delimiter as PointDelimiter,
    extension,
    format: format as OutputConfiguration["format"],
    includeHeader: url.searchParams.get("head") === "1",
    precision,
  };
}
