import fs from "node:fs/promises";
import path from "node:path";

const assetsRoot = path.join(process.cwd(), "public", "assets");
const registry = JSON.parse(
  await fs.readFile(path.join(assetsRoot, "asset-registry.json"), "utf8"),
);
const records = registry.records ?? [];
const fields = Object.keys(records[0] ?? {});

const csvValue = (value) => {
  const normalized = Array.isArray(value)
    ? JSON.stringify(value)
    : value === null || value === undefined
      ? ""
      : String(value);
  return `"${normalized.replaceAll('"', '""')}"`;
};

await Promise.all([
  fs.writeFile(
    path.join(assetsRoot, "asset-registry.csv"),
    `${fields.join(",")}\n${records
      .map((record) => fields.map((field) => csvValue(record[field])).join(","))
      .join("\n")}\n`,
  ),
  fs.writeFile(
    path.join(assetsRoot, "ASSET_REGISTRY.md"),
    [
      "# Asset Registry",
      "",
      "Fonte local: `/public/assets/asset-registry.json`.",
      "",
      "| asset_id | arquivo | categoria | status | caminho |",
      "| --- | --- | --- | --- | --- |",
      ...records.map(
        (record) =>
          `| ${record.asset_id} | ${record.filename} | ${record.category} | ${record.status} | ${record.path} |`,
      ),
      "",
    ].join("\n"),
  ),
  fs.writeFile(
    path.join(assetsRoot, "asset-matrix.md"),
    [
      "# Asset Matrix",
      "",
      "| asset_id | arquivo | página | componente | aplicativo | documento | rede social | apresentação | landing page | área do cliente | painel administrativo |",
      "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |",
      ...records.map((record) => {
        const pages = (record.used_in_pages ?? []).join("<br>");
        const components = (record.used_in_components ?? []).join("<br>");
        const apps = (record.used_in_apps ?? []).join("<br>");
        const docs = (record.used_in_documents ?? []).join("<br>");
        const social = record.seo_relevant ? "Open Graph / Twitter" : "";
        const landing = pages.includes("/") ? "Landing / páginas públicas" : "";
        const client = pages.includes("/cliente") ? "Portal do Cliente" : "";
        const admin = pages.includes("/admin") ? "Painel Administrativo" : "";
        return `| ${record.asset_id} | ${record.filename} | ${pages} | ${components} | ${apps} | ${docs} | ${social} | ${landing} | ${client} | ${admin} |`;
      }),
      "",
    ].join("\n"),
  ),
  fs.writeFile(
    path.join(assetsRoot, "asset-checklist.md"),
    Array.from(Map.groupBy(records, (record) => record.category))
      .flatMap(([category, categoryRecords]) => [
        `## ${category}`,
        "",
        ...categoryRecords.map(
          (record) =>
            `- [${record.status === "published" ? "x" : " "}] ${record.asset_id} — ${record.filename}`,
        ),
        "",
      ])
      .toSpliced(0, 0, "# Asset Checklist", "")
      .join("\n"),
  ),
]);

console.log(`Asset Registry sincronizado: ${records.length} registros.`);
