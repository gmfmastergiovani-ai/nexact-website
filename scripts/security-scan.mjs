import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { extname } from "node:path";

const textExtensions = new Set([
  ".cjs",
  ".css",
  ".csv",
  ".env",
  ".example",
  ".html",
  ".js",
  ".json",
  ".jsx",
  ".md",
  ".mjs",
  ".prisma",
  ".sql",
  ".svg",
  ".ts",
  ".tsx",
  ".txt",
  ".xml",
  ".yaml",
  ".yml",
]);

const ignoredPaths = [
  /^package-lock\.json$/,
  /^public\/assets\/asset-registry\.json$/,
  /^public\/assets\/asset-registry\.csv$/,
];

const patterns = [
  {
    name: "Private key material",
    regex: /-----BEGIN (?:RSA |EC |OPENSSH |DSA |)?PRIVATE KEY-----/,
  },
  {
    name: "GitHub token",
    regex: /\bgh[pousr]_[A-Za-z0-9_]{36,}\b/,
  },
  {
    name: "AWS access key",
    regex: /\bAKIA[0-9A-Z]{16}\b/,
  },
  {
    name: "Resend API key",
    regex: /\bre_[A-Za-z0-9]{24,}\b/,
  },
  {
    name: "Supabase JWT-like secret",
    regex: /\beyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\b/,
  },
  {
    name: "Personal Windows path",
    regex: /C:\\Users\\giova\\/i,
  },
];

const files = execFileSync("git", ["ls-files"], { encoding: "utf8" })
  .split(/\r?\n/)
  .filter(Boolean)
  .filter(
    (file) =>
      !ignoredPaths.some((pattern) => pattern.test(file.replaceAll("\\", "/"))),
  )
  .filter((file) => {
    const normalized = file.replaceAll("\\", "/");
    if (normalized.includes("/.next/") || normalized.includes("/node_modules/"))
      return false;
    const extension = extname(normalized);
    return textExtensions.has(extension) || normalized.endsWith(".env.example");
  });

const findings = [];

for (const file of files) {
  let content = "";
  try {
    content = readFileSync(file, "utf8");
  } catch {
    continue;
  }
  for (const pattern of patterns) {
    const match = pattern.regex.exec(content);
    if (match) {
      const before = content.slice(0, match.index);
      const line = before.split(/\r?\n/).length;
      findings.push({ file, line, name: pattern.name });
    }
  }
}

if (findings.length > 0) {
  console.error(
    "[security] Possíveis segredos ou caminhos sensíveis encontrados:",
  );
  for (const finding of findings) {
    console.error(`- ${finding.name}: ${finding.file}:${finding.line}`);
  }
  process.exit(1);
}

console.log(
  `[security] Nenhum segredo hardcoded encontrado em ${files.length.toString()} arquivos rastreados.`,
);
