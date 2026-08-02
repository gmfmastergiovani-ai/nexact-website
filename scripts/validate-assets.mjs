import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const assetsRoot = path.join(root, "public", "assets");
const registryPath = path.join(assetsRoot, "asset-registry.json");
const csvPath = path.join(assetsRoot, "asset-registry.csv");
const matrixPath = path.join(assetsRoot, "asset-matrix.md");
const checklistPath = path.join(assetsRoot, "asset-checklist.md");

const allowedStatuses = new Set([
  "planned",
  "pending",
  "in-production",
  "in-review",
  "approved",
  "published",
  "deprecated",
  "archived",
]);

const allowedExtensions = new Set([
  "svg",
  "png",
  "jpg",
  "jpeg",
  "webp",
  "ico",
  "pdf",
  "json",
  "css",
  "ts",
  "webmanifest",
  "xml",
  "exe",
]);

const requiredCentralDocs = [
  "README.md",
  "ASSET_REGISTRY.md",
  "asset-registry.json",
  "asset-registry.csv",
  "asset-index.md",
  "asset-taxonomy.md",
  "asset-matrix.md",
  "asset-checklist.md",
  "asset-history.md",
  "asset-conventions.md",
  "asset-versioning.md",
  "asset-pipeline.md",
  "asset-metadata.md",
  "asset-governance.md",
  "asset-roadmap.md",
  "asset-sync-guide.md",
];

const requiredFields = [
  "asset_id",
  "display_name",
  "technical_name",
  "category",
  "subcategory",
  "description",
  "keywords",
  "tags",
  "path",
  "filename",
  "extension",
  "mime_type",
  "expected_format",
  "recommended_resolution",
  "recommended_dimensions",
  "aspect_ratio",
  "color_profile",
  "theme",
  "language",
  "status",
  "major_version",
  "minor_version",
  "patch_version",
  "version_string",
  "release_date",
  "previous_version",
  "breaking_change",
  "migration_notes",
  "created_at",
  "updated_at",
  "created_by",
  "approved_by",
  "owner",
  "review_date",
  "license",
  "copyright",
  "source_file",
  "optimized_file",
  "thumbnail",
  "checksum",
  "hash",
  "dependencies",
  "used_in_pages",
  "used_in_components",
  "used_in_apps",
  "used_in_documents",
  "seo_relevant",
  "requires_update",
  "priority",
  "obsolete",
  "deprecated",
  "replacement_asset_id",
  "notes",
];

const results = [];

function report(level, message) {
  results.push({ level, message });
}

function readText(filePath) {
  return fs.existsSync(filePath) ? fs.readFileSync(filePath, "utf8") : "";
}

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(dir, entry.name);
    return entry.isDirectory() ? [fullPath, ...walk(fullPath)] : [fullPath];
  });
}

function parseCsvRows(text) {
  return text.trim().split(/\r?\n/).filter(Boolean);
}

if (!fs.existsSync(assetsRoot)) {
  report("error", "public/assets não existe.");
} else {
  for (const doc of requiredCentralDocs) {
    const filePath = path.join(assetsRoot, doc);
    if (!fs.existsSync(filePath))
      report("error", `Documento central ausente: ${doc}`);
    else if (fs.statSync(filePath).size === 0)
      report("error", `Documento central vazio: ${doc}`);
  }
}

const registry = fs.existsSync(registryPath)
  ? JSON.parse(fs.readFileSync(registryPath, "utf8"))
  : { records: [] };
const records = registry.records ?? [];
const ids = new Set();
const filenames = new Map();

for (const record of records) {
  const isRoutedDownload =
    record.category === "Download" && record.path?.startsWith("/downloads/");

  for (const field of requiredFields) {
    if (!(field in record))
      report(
        "error",
        `${record.asset_id ?? "unknown"} sem campo obrigatório: ${field}`,
      );
  }

  if (ids.has(record.asset_id))
    report("error", `ID duplicado: ${record.asset_id}`);
  ids.add(record.asset_id);

  if (!/^NXT-[A-Z]+-\d{6}$/.test(record.asset_id))
    report("error", `ID inválido: ${record.asset_id}`);
  if (!allowedStatuses.has(record.status))
    report("error", `Status inválido em ${record.asset_id}: ${record.status}`);
  if (!allowedExtensions.has(record.extension))
    report(
      "error",
      `Formato não permitido em ${record.asset_id}: ${record.extension}`,
    );
  const validFilename = isRoutedDownload
    ? /^[A-Za-z0-9]+(?:[._-][A-Za-z0-9]+)*\.[A-Za-z0-9]+$/.test(record.filename)
    : /^[a-z0-9]+(?:-[a-z0-9]+)*\.[a-z0-9]+$/.test(record.filename);
  if (!validFilename) report("error", `Nome inválido: ${record.filename}`);
  if (!record.path?.startsWith("/assets/") && !isRoutedDownload)
    report(
      "error",
      `Caminho público inválido em ${record.asset_id}: ${record.path}`,
    );
  if (
    isRoutedDownload &&
    ["approved", "published"].includes(record.status) &&
    (record.checksum !== "SHA-256" || !/^[A-Fa-f0-9]{64}$/.test(record.hash))
  )
    report(
      "error",
      `Download publicado sem SHA-256 válido: ${record.asset_id}.`,
    );
  if (/[A-Za-z]:\\/.test(JSON.stringify(record)))
    report("error", `Caminho absoluto detectado em ${record.asset_id}.`);
  if (
    typeof record.major_version !== "number" ||
    typeof record.minor_version !== "number" ||
    typeof record.patch_version !== "number"
  )
    report("error", `Versão numérica inválida em ${record.asset_id}.`);
  if (!/^\d+\.\d+\.\d+$/.test(record.version_string))
    report("error", `version_string inválida em ${record.asset_id}.`);
  if (!record.category)
    report("error", `Asset sem categoria: ${record.asset_id}.`);
  if (!record.owner)
    report("warning", `Asset sem proprietário definido: ${record.asset_id}.`);
  if (!record.notes)
    report("warning", `Asset sem histórico/notas: ${record.asset_id}.`);

  const filePath = path.join(root, "public", record.path.replace(/^\//, ""));
  if (fs.existsSync(filePath) && fs.statSync(filePath).size === 0)
    report("error", `Arquivo vazio: ${record.path}`);
  if (
    !isRoutedDownload &&
    !fs.existsSync(filePath) &&
    ["approved", "published"].includes(record.status)
  )
    report("error", `Asset aprovado/publicado ausente: ${record.path}`);
  if (!fs.existsSync(filePath) && record.status === "pending")
    report("info", `Asset pendente ainda inexistente: ${record.path}`);

  const filenameKey = `${record.path}`;
  if (filenames.has(filenameKey))
    report("warning", `Arquivo registrado mais de uma vez: ${filenameKey}`);
  filenames.set(filenameKey, record.asset_id);
}

const allEntries = walk(assetsRoot);
const dirs = allEntries.filter((entry) => fs.statSync(entry).isDirectory());
for (const dir of [assetsRoot, ...dirs]) {
  const readme = path.join(dir, "README.md");
  if (!fs.existsSync(readme))
    report("error", `Pasta sem README.md: ${path.relative(root, dir)}`);
  else if (fs.statSync(readme).size === 0)
    report("error", `README vazio: ${path.relative(root, readme)}`);
}

const registeredPaths = new Set(
  records.map((record) =>
    path.normalize(path.join(root, "public", record.path.replace(/^\//, ""))),
  ),
);
for (const file of allEntries.filter((entry) => fs.statSync(entry).isFile())) {
  const relative = path.relative(assetsRoot, file).replace(/\\/g, "/");
  if (file.endsWith(".md") || requiredCentralDocs.includes(relative)) continue;
  if (!registeredPaths.has(path.normalize(file)))
    report("warning", `Arquivo existente não registrado: ${relative}`);
}

const csvRows = parseCsvRows(readText(csvPath));
if (csvRows.length && csvRows.length - 1 !== records.length)
  report(
    "error",
    `CSV possui ${csvRows.length - 1} registros, JSON possui ${records.length}.`,
  );

const matrix = readText(matrixPath);
const checklist = readText(checklistPath);
const registryMd = readText(path.join(assetsRoot, "ASSET_REGISTRY.md"));
for (const record of records) {
  if (!matrix.includes(record.asset_id))
    report("error", `Asset ausente da matrix: ${record.asset_id}`);
  if (!checklist.includes(record.asset_id))
    report("error", `Asset ausente do checklist: ${record.asset_id}`);
  if (!registryMd.includes(record.asset_id))
    report("error", `Asset ausente do registry markdown: ${record.asset_id}`);
}

const textFiles = allEntries.filter(
  (entry) =>
    fs.statSync(entry).isFile() &&
    /\.(md|json|csv|ts|tsx|mjs|js)$/i.test(entry),
);
for (const file of textFiles) {
  const content = readText(file);
  if (/[A-Za-z]:\\Users\\/.test(content))
    report(
      "error",
      `Caminho pessoal absoluto detectado em ${path.relative(root, file)}`,
    );
}

const summary = {
  error: results.filter((item) => item.level === "error").length,
  warning: results.filter((item) => item.level === "warning").length,
  info: results.filter((item) => item.level === "info").length,
  records: records.length,
};

for (const level of ["error", "warning", "info"]) {
  for (const item of results.filter((result) => result.level === level)) {
    console.log(`[${level}] ${item.message}`);
  }
}

console.log(
  `[summary] records=${summary.records}; errors=${summary.error}; warnings=${summary.warning}; info=${summary.info}`,
);

if (summary.error > 0) process.exit(1);
