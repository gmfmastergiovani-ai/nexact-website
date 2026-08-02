import { createHmac } from "node:crypto";

import { isDatabaseConfigured, prisma } from "@/server/database/prisma";
import { mockApps, mockDownloads } from "@/server/mock/platform-data";
import { serviceError, serviceOk } from "@/server/services/service-result";

export type DistributionChannel = "stable" | "beta" | "preview" | "development";
export type DistributionPlatform =
  "android" | "ios" | "linux" | "macos" | "web" | "windows";
export type DistributionArchitecture = "arm64" | "universal" | "x64" | "x86";

export type InstallerArtifact = {
  architecture: DistributionArchitecture;
  available: boolean;
  checksum: string | null;
  downloadUrl: string | null;
  expiresAt: string | null;
  fileName: string;
  id: string;
  minimumSupportedVersion: string | null;
  platform: DistributionPlatform;
  requiresAuthentication: boolean;
  sizeBytes: number | null;
  status: "draft" | "in-review" | "published" | "blocked" | "archived";
  storageKey: string | null;
};

export type ProductReleaseManifest = {
  appId: string;
  appName: string;
  appSlug: string;
  breakingChange: boolean;
  channel: DistributionChannel;
  changelog: string[];
  id: string;
  installers: InstallerArtifact[];
  mandatory: boolean;
  minimumClientVersion: string | null;
  publishedAt: string | null;
  releaseNotes: string | null;
  rolloutPercentage: number;
  status: "draft" | "in-review" | "published" | "paused" | "archived";
  title: string;
  version: string;
};

export type SignedUpdateManifest = {
  latest: ProductReleaseManifest | null;
  policy: {
    channel: DistributionChannel;
    mandatory: boolean;
    updateMode: "automatic" | "manual" | "none";
  };
  signature: {
    algorithm: "HMAC-SHA256";
    keyId: "platform-update-signing";
    value: string;
  };
};

type ListFilters = {
  channel?: string | null;
  platform?: string | null;
  product?: string | null;
};

const channelToPrisma = {
  beta: "BETA",
  development: "INTERNAL",
  preview: "PREVIEW",
  stable: "STABLE",
} as const;

const channelFromPrisma = {
  BETA: "beta",
  INTERNAL: "development",
  PREVIEW: "preview",
  STABLE: "stable",
} as const;

const platformToPrisma = {
  android: "ANDROID",
  ios: "IOS",
  linux: "LINUX",
  macos: "MACOS",
  web: "WEB",
  windows: "WINDOWS",
} as const;

const platformFromPrisma = {
  ANDROID: "android",
  IOS: "ios",
  LINUX: "linux",
  MACOS: "macos",
  WEB: "web",
  WINDOWS: "windows",
} as const;

const fallbackReleases: readonly ProductReleaseManifest[] = [
  {
    appId: "app-nexactcad",
    appName: "NexactCAD",
    appSlug: "nexactcad",
    breakingChange: false,
    channel: "beta",
    changelog: [
      "Beta 0.2.0 Build 61 publicada para distribuição manual.",
      "Integridade verificável pelo checksum SHA-256 oficial.",
      "Atualização automática desativada enquanto o pacote não possuir assinatura digital.",
    ],
    id: "release-nexactcad-beta-0-2-0-build61",
    installers: [
      {
        architecture: "x64",
        available: true,
        checksum:
          "E0BC70F86B7A6F7EB3B24138174B6180DD394DC459600E2081866D2156475101",
        downloadUrl: "/downloads/nexactcad/windows",
        expiresAt: null,
        fileName: "NexactCAD-Beta-Setup-0.2.0-build61-x64.exe",
        id: "installer-nexactcad-windows-x64-0-2-0-build61",
        minimumSupportedVersion: null,
        platform: "windows",
        requiresAuthentication: false,
        sizeBytes: 103078385,
        status: "published",
        storageKey: null,
      },
    ],
    mandatory: false,
    minimumClientVersion: null,
    publishedAt: "2026-08-02T00:00:00.000Z",
    releaseNotes:
      "Beta pública sem assinatura digital nesta etapa; distribuição manual com aviso explícito e atualização automática desativada.",
    rolloutPercentage: 100,
    status: "published",
    title: "NexactCAD 0.2.0 Beta · Build 61",
    version: "0.2.0",
  },
  {
    appId: "app-checklist-facil",
    appName: "Checklist Fácil",
    appSlug: "checklist-facil",
    breakingChange: false,
    channel: "preview",
    changelog: ["Pacote web preparado para demonstração institucional."],
    id: "release-checklist-facil-preview-1-4-0",
    installers: [
      {
        architecture: "universal",
        available: true,
        checksum: null,
        downloadUrl: "/produtos/checklist-facil",
        expiresAt: null,
        fileName: "checklist-facil-web-preview",
        id: "download-checklist-web",
        minimumSupportedVersion: null,
        platform: "web",
        requiresAuthentication: false,
        sizeBytes: null,
        status: "published",
        storageKey: null,
      },
    ],
    mandatory: false,
    minimumClientVersion: null,
    publishedAt: "2026-07-10T00:00:00.000Z",
    releaseNotes: "Versão de demonstração preparada.",
    rolloutPercentage: 100,
    status: "published",
    title: "Checklist Fácil 1.4.0 Preview",
    version: "1.4.0",
  },
] as const;

const normalizeChannel = (value?: string | null): DistributionChannel =>
  value === "beta" || value === "preview" || value === "development"
    ? value
    : "stable";

const normalizePlatform = (
  value?: string | null,
): DistributionPlatform | null =>
  value === "android" ||
  value === "ios" ||
  value === "linux" ||
  value === "macos" ||
  value === "web" ||
  value === "windows"
    ? value
    : null;

const signManifest = (payload: unknown) => {
  const secret =
    process.env.UPDATE_SIGNING_SECRET ??
    process.env.LICENSE_SIGNING_SECRET ??
    "nexact-local-update-signing-secret";

  return createHmac("sha256", secret)
    .update(JSON.stringify(payload))
    .digest("hex");
};

const compareSemver = (left: string, right: string) => {
  const leftParts = left.split(".").map((part) => Number(part) || 0);
  const rightParts = right.split(".").map((part) => Number(part) || 0);

  for (let index = 0; index < 3; index += 1) {
    if ((leftParts[index] ?? 0) > (rightParts[index] ?? 0)) return 1;
    if ((leftParts[index] ?? 0) < (rightParts[index] ?? 0)) return -1;
  }

  return 0;
};

const applyFilters = (
  releases: readonly ProductReleaseManifest[],
  filters: ListFilters,
) => {
  const platform = normalizePlatform(filters.platform);
  const channel = filters.channel ? normalizeChannel(filters.channel) : null;
  const product = filters.product?.toLowerCase() ?? null;

  return releases.filter((release) => {
    const matchesProduct =
      !product ||
      release.appSlug.toLowerCase() === product ||
      release.appId.toLowerCase() === product;
    const matchesChannel = !channel || release.channel === channel;
    const matchesPlatform =
      !platform ||
      release.installers.some((installer) => installer.platform === platform);

    return matchesProduct && matchesChannel && matchesPlatform;
  });
};

async function listReleasesFromDatabase(filters: ListFilters) {
  const channel = filters.channel ? normalizeChannel(filters.channel) : null;
  const platform = normalizePlatform(filters.platform);

  const releases = await prisma.productRelease.findMany({
    include: {
      app: true,
      installers: true,
    },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    where: {
      app: filters.product
        ? {
            OR: [{ slug: filters.product }, { id: filters.product }],
          }
        : undefined,
      channel: channel ? channelToPrisma[channel] : undefined,
      deletedAt: null,
      installers: platform
        ? { some: { platform: platformToPrisma[platform], deletedAt: null } }
        : undefined,
    },
  });

  return releases.map<ProductReleaseManifest>((release) => ({
    appId: release.appId,
    appName: release.app.name,
    appSlug: release.app.slug,
    breakingChange: release.breakingChange,
    channel: channelFromPrisma[release.channel],
    changelog: release.changelog,
    id: release.id,
    installers: release.installers.map((installer) => ({
      architecture: "x64",
      available:
        installer.status === "PUBLISHED" && Boolean(installer.storageKey),
      checksum: installer.checksum,
      downloadUrl:
        installer.status === "PUBLISHED" && installer.storageKey
          ? `/api/v1/downloads/${installer.id}`
          : null,
      expiresAt: installer.expiresAt?.toISOString() ?? null,
      fileName: installer.fileName,
      id: installer.id,
      minimumSupportedVersion: installer.minimumSupportedVersion,
      platform: platformFromPrisma[installer.platform],
      requiresAuthentication: installer.requiresLicense,
      sizeBytes: installer.sizeBytes,
      status: installer.status
        .toLowerCase()
        .replace("_", "-") as InstallerArtifact["status"],
      storageKey: installer.storageKey,
    })),
    mandatory: release.breakingChange,
    minimumClientVersion: release.minimumClientVersion,
    publishedAt: release.publishedAt?.toISOString() ?? null,
    releaseNotes: release.releaseNotes,
    rolloutPercentage: release.rolloutPercentage,
    status: release.status
      .toLowerCase()
      .replace("_", "-") as ProductReleaseManifest["status"],
    title: release.title,
    version: release.version,
  }));
}

export const distributionService = {
  async getCatalog(filters: ListFilters = {}) {
    const releases = isDatabaseConfigured()
      ? await listReleasesFromDatabase(filters)
      : applyFilters(fallbackReleases, filters);

    return serviceOk({
      channels: ["stable", "beta", "preview", "development"] as const,
      downloads: mockDownloads,
      products: isDatabaseConfigured() ? [] : mockApps,
      releases,
      supportedArchitectures: ["x64", "x86", "arm64", "universal"] as const,
      supportedPlatforms: [
        "windows",
        "macos",
        "linux",
        "android",
        "ios",
        "web",
      ] as const,
    });
  },

  async listInstallers(filters: ListFilters = {}) {
    const releases = isDatabaseConfigured()
      ? await listReleasesFromDatabase(filters)
      : applyFilters(fallbackReleases, filters);

    return serviceOk(
      releases.flatMap((release) =>
        release.installers.map((installer) => ({
          ...installer,
          appId: release.appId,
          appName: release.appName,
          appSlug: release.appSlug,
          channel: release.channel,
          releaseId: release.id,
          version: release.version,
        })),
      ),
    );
  },

  async listReleases(filters: ListFilters = {}) {
    const releases = isDatabaseConfigured()
      ? await listReleasesFromDatabase(filters)
      : applyFilters(fallbackReleases, filters);

    return serviceOk(releases);
  },

  async checkForUpdate(input: {
    channel?: string | null;
    currentVersion?: string | null;
    platform?: string | null;
    product?: string | null;
  }) {
    if (!input.product) {
      return serviceError("VALIDATION_ERROR", "Produto não informado.");
    }

    const channel = normalizeChannel(input.channel);
    const releasesResult = await this.listReleases({
      channel,
      platform: input.platform,
      product: input.product,
    });
    if (!releasesResult.ok) return releasesResult;

    const latest =
      releasesResult.data
        .filter((release) => release.status === "published")
        .sort((a, b) => compareSemver(b.version, a.version))[0] ?? null;
    const hasUpdate =
      latest && input.currentVersion
        ? compareSemver(latest.version, input.currentVersion) > 0
        : Boolean(latest);
    const manifest = {
      latest: hasUpdate ? latest : null,
      policy: {
        channel,
        mandatory: Boolean(latest?.mandatory),
        updateMode: hasUpdate ? "manual" : "none",
      },
    } satisfies Omit<SignedUpdateManifest, "signature">;

    return serviceOk<SignedUpdateManifest>({
      ...manifest,
      signature: {
        algorithm: "HMAC-SHA256",
        keyId: "platform-update-signing",
        value: signManifest(manifest),
      },
    });
  },
};
