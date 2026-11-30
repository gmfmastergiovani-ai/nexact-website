// Product-relative adapters. The host chooses the mount point.
export const bdRouteModules = {
  "page.tsx": "LandingPage",
  "account/page.tsx": "AccountPage",
  "account/[view]/page.tsx": "AccountPage",
  "archive/page.tsx": "ArchivePage",
  "archive/[expedition]/page.tsx": "ExpeditionPage",
  "archive/[expedition]/checkpoint/[checkpoint]/page.tsx": "CheckpointPage",
  "archive/[expedition]/record/[record]/page.tsx": "RecordPage",
  "[...unknown]/page.tsx": "UnknownPage",
} as const;
