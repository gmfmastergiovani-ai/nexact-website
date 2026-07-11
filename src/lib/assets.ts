import registry from "../../public/assets/asset-registry.json";

export type AssetStatus =
  | "planned"
  | "pending"
  | "in-production"
  | "in-review"
  | "approved"
  | "published"
  | "deprecated"
  | "archived";

export type AssetRegistryRecord = {
  asset_id: string;
  category: string;
  deprecated: boolean;
  display_name: string;
  filename: string;
  path: string;
  status: AssetStatus;
  technical_name: string;
};

const records = registry.records as readonly AssetRegistryRecord[];

export function getAssetById(assetId: string) {
  return records.find((asset) => asset.asset_id === assetId) ?? null;
}

export function getAssetByName(technicalName: string) {
  return (
    records.find((asset) => asset.technical_name === technicalName) ?? null
  );
}

export function getAssetsByCategory(category: string) {
  return records.filter(
    (asset) => asset.category.toLowerCase() === category.toLowerCase(),
  );
}

export function isAssetUsable(asset: AssetRegistryRecord | null) {
  return Boolean(
    asset &&
    !asset.deprecated &&
    asset.status !== "archived" &&
    asset.status !== "deprecated" &&
    asset.status !== "pending" &&
    asset.status !== "planned",
  );
}

export function getRegisteredAssetPath(assetIdOrName: string | undefined) {
  if (!assetIdOrName) return null;
  if (assetIdOrName.startsWith("/")) return assetIdOrName;

  const asset = getAssetById(assetIdOrName) ?? getAssetByName(assetIdOrName);
  return asset?.path ?? null;
}

export function resolveAssetPath(assetIdOrPath: string | undefined) {
  if (!assetIdOrPath) return null;
  if (assetIdOrPath.startsWith("/")) return assetIdOrPath;

  const asset = getAssetById(assetIdOrPath) ?? getAssetByName(assetIdOrPath);
  if (!isAssetUsable(asset)) return null;

  return asset?.path ?? null;
}

export function resolveMetadataImage(assetIdOrName: string | undefined) {
  const asset = assetIdOrName
    ? (getAssetById(assetIdOrName) ?? getAssetByName(assetIdOrName))
    : null;

  if (!isAssetUsable(asset)) return undefined;

  return asset?.path;
}
