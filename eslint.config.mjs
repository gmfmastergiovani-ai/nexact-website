import { defineConfig, globalIgnores } from "eslint/config";
import nextConfig from "eslint-config-next/core-web-vitals";
import nextTypeScript from "eslint-config-next/typescript";

export default defineConfig([
  ...nextConfig,
  ...nextTypeScript,
  globalIgnores([
    ".next/**",
    ".next-r1/**",
    ".next-r2/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);
