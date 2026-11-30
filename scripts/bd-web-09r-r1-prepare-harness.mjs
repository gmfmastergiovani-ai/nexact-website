import {
  mkdirSync,
  readFileSync,
  writeFileSync,
  readdirSync,
  statSync,
  copyFileSync,
  symlinkSync,
  existsSync,
} from "node:fs";
import { resolve, join, dirname, relative } from "node:path";
import { tmpdir } from "node:os";
import { createHash } from "node:crypto";
import ts from "typescript";
const source = process.cwd();
const target = resolve(
  process.argv[2] || join(tmpdir(), "bd-web09r-r1-portable"),
);
const mode = process.argv[3] || "standalone",
  port = mode === "host" ? 3116 : 3117,
  base = mode === "host" ? "/beyonddiscovery" : "/";
if (!["host", "standalone"].includes(mode)) throw Error("Invalid mode");
if (target === source || !target.startsWith(resolve(tmpdir())))
  throw Error("Harness must use a temporary directory");
const domain = join(source, "src/features/beyond-discovery"),
  dest = join(target, "src/features/beyond-discovery"),
  manifest = [];
function copy(dir) {
  for (const name of readdirSync(dir)) {
    if (name === "legacy") continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) copy(p);
    else {
      const rel = relative(domain, p),
        to = join(dest, rel);
      mkdirSync(dirname(to), { recursive: true });
      copyFileSync(p, to);
      manifest.push({
        file: rel,
        sha256: createHash("sha256").update(readFileSync(p)).digest("hex"),
      });
    }
  }
}
copy(domain);
const put = (file, text) => {
  const p = join(target, file);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, text);
};
const app = "src/app" + (base === "/" ? "" : base);
const moduleRoot = "@/features/beyond-discovery/";
const sourceMap = readFileSync(join(domain, "route-map.ts"), "utf8");
const compiled = ts.transpileModule(sourceMap, {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;
const mod = { exports: {} };
new Function("exports", compiled)(mod.exports);
for (const [file, name] of Object.entries(mod.exports.bdRouteModules))
  put(
    app + "/" + file,
    `export { default${["ArchivePage", "ExpeditionPage", "CheckpointPage", "RecordPage", "AccountPage"].includes(name) ? ", metadata" : ""} } from '${moduleRoot}routes/${name}';\n`,
  );
put(
  app + "/not-found.tsx",
  `export { default } from '${moduleRoot}routes/NotFoundPage';\n`,
);
put(
  app + "/error.tsx",
  `"use client";\nexport { default } from '${moduleRoot}routes/ErrorPage';\n`,
);
put(
  app + "/archive/[expedition]/media/[record]/route.ts",
  `export { GET } from '${moduleRoot}protected-media.server';\nexport const runtime='nodejs';\nexport const dynamic='force-dynamic';\n`,
);
put(
  app + "/archive/[expedition]/scene/[scene]/route.ts",
  `export { GET } from '${moduleRoot}site17/protected-scene.server';\nexport const runtime='nodejs';\nexport const dynamic='force-dynamic';\n`,
);
const layout = `import ProductLayout from '${moduleRoot}ProductLayout';\nexport {bdMetadata as metadata, bdViewport as viewport} from '${moduleRoot}brand-metadata';\n`;
if (base === "/")
  put(
    "src/app/layout.tsx",
    layout +
      `export default function Layout({children}:{children:React.ReactNode}){return <html lang="pt-BR"><body style={{margin:0}}><ProductLayout>{children}</ProductLayout></body></html>;}\n`,
  );
else {
  put(app + "/layout.tsx", layout + `export default ProductLayout;\n`);
  put(
    "src/app/layout.tsx",
    `export default function Layout({children}:{children:React.ReactNode}){return <html lang="pt-BR"><body style={{margin:0}}>{children}</body></html>;}\n`,
  );
  put(
    "src/app/page.tsx",
    "export default function Host(){return <main>Host harness</main>;}",
  );
}
put(
  "tsconfig.json",
  JSON.stringify(
    {
      compilerOptions: {
        target: "ES2017",
        lib: ["dom", "dom.iterable", "esnext"],
        strict: true,
        noEmit: true,
        esModuleInterop: true,
        module: "esnext",
        moduleResolution: "bundler",
        resolveJsonModule: true,
        isolatedModules: true,
        jsx: "react-jsx",
        incremental: true,
        skipLibCheck: true,
        plugins: [{ name: "next" }],
        paths: { "@/*": ["./src/*"] },
      },
      include: ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
      exclude: ["node_modules"],
    },
    null,
    2,
  ),
);
put(
  "package.json",
  JSON.stringify(
    {
      name: "bd-portable-harness",
      private: true,
      scripts: { build: "next build --webpack", start: "next start" },
      dependencies: JSON.parse(
        readFileSync(join(source, "package.json"), "utf8"),
      ).dependencies,
    },
    null,
    2,
  ),
);
put(
  "next.config.ts",
  `import {bdBuildEnvironment} from './src/features/beyond-discovery/deployment-config';\nconst env=bdBuildEnvironment({BD_DEPLOYMENT_MODE:'${mode}',BD_BASE_PATH:'${base}',BD_COOKIE_PATH:'${base}',BD_PUBLIC_ORIGIN:'http://127.0.0.1:${port}',BD_ALLOW_LOCAL_HTTP:'1',NODE_ENV:'production'});\nexport default {env,poweredByHeader:false,logging:{serverFunctions:false},outputFileTracingRoot:process.cwd(),experimental:{cpus:2}};\n`,
);
for (const [from, to] of [
  [join(source, "node_modules"), join(target, "node_modules")],
  [
    join(source, "public/beyond-discovery"),
    join(target, "public/beyond-discovery"),
  ],
]) {
  mkdirSync(dirname(to), { recursive: true });
  if (!existsSync(to)) symlinkSync(from, to, "junction");
}
put(
  "source-manifest.json",
  JSON.stringify(
    { mode, port, base, source: domain, files: manifest },
    null,
    2,
  ),
);
console.log(JSON.stringify({ target, mode, port, files: manifest.length }));
