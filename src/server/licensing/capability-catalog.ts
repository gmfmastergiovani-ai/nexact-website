import catalog from "../../../config/licensing/nexactcad-early-access-capabilities.json";

export const NEXACTCAD_PRODUCT_ID = "nexactcad.desktop" as const;
export const NEXACTCAD_SNAPSHOT_PRODUCT = "nexactcad" as const;
export const NEXACTCAD_ENTITLEMENT_AUDIENCE = "nexactcad-desktop" as const;
export const NEXACTCAD_EARLY_ACCESS_COHORT = "NEXACTCAD_EARLY_ACCESS" as const;
export const NEXACTCAD_EARLY_ACCESS_PLAN_SLUG = "nexactcad-early-access";

export const ARCHITECTURE_CATALOG_VERSION = "nca-15.1" as const;
export const TOPOGRAPHY_CATALOG_VERSION = "nct-14b" as const;
export const EARLY_ACCESS_CATALOG_VERSION = "nexactcad-ea-1" as const;

export const architectureCapabilities = Object.freeze(
  [...catalog.catalogs.architecture.capabilities].sort(),
);
export const topographyCapabilities = Object.freeze(
  [...catalog.catalogs.topography.capabilities].sort(),
);
export const earlyAccessCapabilities = Object.freeze(
  [...architectureCapabilities, ...topographyCapabilities].sort(),
);

export type EntitlementCatalogVersion =
  | typeof ARCHITECTURE_CATALOG_VERSION
  | typeof EARLY_ACCESS_CATALOG_VERSION
  | typeof TOPOGRAPHY_CATALOG_VERSION;

const knownCapabilities = new Set(earlyAccessCapabilities);

export const entitlementCatalogVersions = Object.freeze([
  ARCHITECTURE_CATALOG_VERSION,
  TOPOGRAPHY_CATALOG_VERSION,
  EARLY_ACCESS_CATALOG_VERSION,
] as const);

export const isKnownEntitlementCapability = (value: string) =>
  knownCapabilities.has(value);

export function capabilitiesForCatalog(version: EntitlementCatalogVersion) {
  if (version === ARCHITECTURE_CATALOG_VERSION) return architectureCapabilities;
  if (version === TOPOGRAPHY_CATALOG_VERSION) return topographyCapabilities;
  return earlyAccessCapabilities;
}
