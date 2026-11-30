import { readFileSync, readdirSync, statSync } from "node:fs";
import { resolve, relative, dirname, sep } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
export function audit(root) {
  const findings = [];
  const files = [];
  function walk(dir) {
    for (const name of readdirSync(dir)) {
      const p = resolve(dir, name);
      if (statSync(p).isDirectory()) {
        if (name !== "legacy") walk(p);
      } else if (/\.(tsx?|css)$/.test(name)) files.push(p);
    }
  }
  walk(root);
  for (const file of files) {
    const source = readFileSync(file, "utf8"),
      name = relative(root, file).replaceAll(sep, "/");
    const fail = (rule, detail) => findings.push({ file: name, rule, detail });
    if (/\bnexact(?:cad)?\b/i.test(source))
      fail("host-string", "Host-specific identity or URL in runtime");
    if (/https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])/i.test(source))
      fail("local-url", "Literal loopback URL in runtime");
    // One compatibility default is configuration, not a runtime route concatenation.
    if (
      source.includes("/beyonddiscovery") &&
      !(
        name === "deployment-config.ts" &&
        source.split("/beyonddiscovery").length === 2 &&
        source.includes(
          '(deploymentMode === "standalone" ? "/" : "/beyonddiscovery")',
        )
      )
    )
      fail(
        "literal-base",
        "Route prefix must come from deployment configuration",
      );
    if (/\bdomain\s*:/i.test(source))
      fail("cookie-domain", "Host-only cookies required");
    if (/url\(\s*["']?(?:https?:|\/)/i.test(source))
      fail(
        "css-asset",
        "CSS assets must use product configuration or embedded data",
      );
    if (!/\.tsx?$/.test(file)) continue;
    const ast = ts.createSourceFile(
      file,
      source,
      ts.ScriptTarget.Latest,
      true,
      file.endsWith("tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
    );
    function imported(value) {
      if (typeof value !== "string") {
        fail("dynamic-import", "Unverifiable dynamic dependency");
        return;
      }
      if (value.startsWith(".")) {
        const target = resolve(dirname(file), value);
        if (
          !(target === root || target.startsWith(root + sep)) ||
          /(?:^|[\\/])legacy(?:[\\/]|$)/.test(target)
        )
          fail("import-boundary", value);
      } else if (
        !/^(?:three(?:\/addons\/(?:controls\/OrbitControls|geometries\/RoundedBoxGeometry|utils\/BufferGeometryUtils)\.js)?|react(?:\/.*)?|next(?:\/.*)?|server-only|node:[\w/]+|@prisma\/(?:client|adapter-pg))$/.test(
          value,
        )
      )
        fail("import-boundary", value);
    }
    function visit(n) {
      if (
        ts.isJsxAttribute(n) &&
        ["href", "src"].includes(n.name.getText(ast)) &&
        n.initializer &&
        ts.isStringLiteral(n.initializer) &&
        /^(?:\/|https?:)/.test(n.initializer.text)
      )
        fail("literal-resource", n.initializer.text);
      if (
        (ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) &&
        n.moduleSpecifier
      )
        imported(
          ts.isStringLiteral(n.moduleSpecifier)
            ? n.moduleSpecifier.text
            : undefined,
        );
      if (
        ts.isCallExpression(n) &&
        (n.expression.kind === ts.SyntaxKind.ImportKeyword ||
          (ts.isIdentifier(n.expression) && n.expression.text === "require"))
      )
        imported(
          n.arguments[0] && ts.isStringLiteral(n.arguments[0])
            ? n.arguments[0].text
            : undefined,
        );
      ts.forEachChild(n, visit);
    }
    visit(ast);
  }
  return {
    status: findings.length ? "FAIL" : "PASS",
    files: files.length,
    exclusions: [
      {
        path: "legacy/",
        class: "E",
        reason: "Archived fixtures; runtime imports forbidden",
      },
    ],
    allowlist: [
      {
        path: "deployment-config.ts",
        class: "B",
        reason: "Single host compatibility default; overridable at build",
      },
    ],
    findings,
  };
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const result = audit(
    resolve(process.argv[2] || "src/features/beyond-discovery"),
  );
  console.log(JSON.stringify(result, null, 2));
  if (result.findings.length) process.exitCode = 1;
}
