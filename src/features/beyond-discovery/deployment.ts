import { createBdUrls, parseBdDeployment } from "./deployment-config";
// Only this explicit public allowlist is embedded by the build adapter. No credentials.
export const bdDeployment = parseBdDeployment({
  BD_PUBLIC_ORIGIN: process.env.NEXT_PUBLIC_BD_PUBLIC_ORIGIN || undefined,
  BD_BASE_PATH: process.env.NEXT_PUBLIC_BD_BASE_PATH || undefined,
  BD_ASSET_BASE: process.env.NEXT_PUBLIC_BD_ASSET_BASE || undefined,
  BD_COOKIE_PATH: process.env.NEXT_PUBLIC_BD_COOKIE_PATH || undefined,
  BD_DEPLOYMENT_MODE: process.env.NEXT_PUBLIC_BD_DEPLOYMENT_MODE || undefined,
  BD_CANONICAL_HOST: process.env.NEXT_PUBLIC_BD_CANONICAL_HOST || undefined,
  BD_SUPPORT_EMAIL: process.env.NEXT_PUBLIC_BD_SUPPORT_EMAIL || undefined,
  BD_TRANSACTIONAL_FROM:
    process.env.NEXT_PUBLIC_BD_TRANSACTIONAL_FROM || undefined,
  BD_REPLY_TO: process.env.NEXT_PUBLIC_BD_REPLY_TO || undefined,
  BD_ALLOW_LOCAL_HTTP: process.env.NEXT_PUBLIC_BD_ALLOW_LOCAL_HTTP,
  NODE_ENV: process.env.NODE_ENV,
});
export const {
  href: bdHref,
  absoluteUrl: bdAbsoluteUrl,
  assetUrl: bdAssetUrl,
} = createBdUrls(bdDeployment);
