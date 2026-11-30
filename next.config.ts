import type { NextConfig } from "next";
import { bdBuildEnvironment } from "./src/features/beyond-discovery/deployment-config";

const bdEnvironment = bdBuildEnvironment({
  ...process.env,
  BD_PUBLIC_ORIGIN: process.env.BD_PUBLIC_ORIGIN ?? "https://nexact.com.br",
});
if (
  bdEnvironment.NEXT_PUBLIC_BD_DEPLOYMENT_MODE !== "host" ||
  bdEnvironment.NEXT_PUBLIC_BD_BASE_PATH !== "/beyonddiscovery"
)
  throw new Error(
    "Use the portable BD adapter for standalone or another mount point.",
  );
const nextConfig: NextConfig = {
  // Separate generated output: the previous OneDrive cache remains preserved.
  distDir: ".next-r2",
  env: bdEnvironment,
  poweredByHeader: false,
  outputFileTracingIncludes: {
    "/beyonddiscovery/archive/*/scene/*": [
      "./src/features/beyond-discovery/site17/assets/*.webp",
    ],
  },
  logging: { serverFunctions: false },
  reactStrictMode: true,
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
