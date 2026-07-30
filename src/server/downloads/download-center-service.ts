import type { User } from "@prisma/client";
import { z } from "zod";

import {
  distributionService,
  type DistributionArchitecture,
  type DistributionChannel,
  type DistributionPlatform,
  type InstallerArtifact,
  type ProductReleaseManifest,
} from "@/server/distribution";
import { isDatabaseConfigured, prisma } from "@/server/database/prisma";
import { licensingService } from "@/server/licensing";
import { serviceError, serviceOk } from "@/server/services/service-result";

export const downloadCategorySchema = z.enum([
  "installer",
  "update",
  "utility",
  "driver",
  "tool",
  "documentation",
  "manual",
  "release-notes",
]);

export const downloadAccessLevelSchema = z.enum([
  "public",
  "authenticated",
  "license",
  "admin",
]);

export const downloadCenterQuerySchema = z.object({
  access: downloadAccessLevelSchema.optional(),
  architecture: z.enum(["arm64", "universal", "x64", "x86"]).optional(),
  category: downloadCategorySchema.optional(),
  channel: z.enum(["stable", "beta", "preview", "development"]).optional(),
  includeUnavailable: z.coerce.boolean().default(true),
  order: z.enum(["asc", "desc"]).default("desc"),
  platform: z
    .enum(["android", "ios", "linux", "macos", "web", "windows"])
    .optional(),
  product: z.string().min(1).optional(),
  q: z.string().min(1).optional(),
  recommendedOnly: z.coerce.boolean().default(false),
  sort: z
    .enum(["downloads", "product", "publishedAt", "version"])
    .default("publishedAt"),
});

export type DownloadCenterQuery = Partial<
  z.infer<typeof downloadCenterQuerySchema>
>;

export type DownloadCenterItem = {
  accessLevel: z.infer<typeof downloadAccessLevelSchema>;
  architecture: DistributionArchitecture;
  available: boolean;
  buildNumber: string | null;
  category: z.infer<typeof downloadCategorySchema>;
  channel: DistributionChannel;
  checksum: string | null;
  digitalSignature: string | null;
  downloadCount: number;
  downloadUrl: string | null;
  fileName: string;
  id: string;
  lastDownloadedAt: string | null;
  latest: boolean;
  productId: string;
  productName: string;
  productSlug: string;
  publishedAt: string | null;
  recommended: boolean;
  releaseId: string;
  releaseNotes: string | null;
  releaseTitle: string;
  sizeBytes: number | null;
  status: InstallerArtifact["status"];
  storageKey: string | null;
  version: string;
  platform: DistributionPlatform;
};

const categoryLabelByPlatform: Record<
  DistributionPlatform,
  z.infer<typeof downloadCategorySchema>
> = {
  android: "installer",
  ios: "installer",
  linux: "installer",
  macos: "installer",
  web: "utility",
  windows: "installer",
};

const accessLevelForInstaller = (
  installer: InstallerArtifact,
): z.infer<typeof downloadAccessLevelSchema> =>
  installer.requiresAuthentication ? "license" : "public";

const compareSemver = (left: string, right: string) => {
  const leftParts = left.split(".").map((part) => Number(part) || 0);
  const rightParts = right.split(".").map((part) => Number(part) || 0);

  for (let index = 0; index < 3; index += 1) {
    if ((leftParts[index] ?? 0) > (rightParts[index] ?? 0)) return 1;
    if ((leftParts[index] ?? 0) < (rightParts[index] ?? 0)) return -1;
  }

  return 0;
};

const getBuildNumber = (fileName: string, version: string) => {
  const buildMatch = fileName.match(/(?:build|b)[-_]?(\d+)/i);
  return buildMatch?.[1] ?? version;
};

async function getDownloadStats(ids: string[]) {
  if (!isDatabaseConfigured() || ids.length === 0) {
    return new Map<
      string,
      { count: number; lastDownloadedAt: string | null }
    >();
  }

  const events = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    select: { createdAt: true, entityId: true },
    where: {
      action: "download.requested",
      entityId: { in: ids },
      entityType: "InstallerPackage",
    },
  });

  const stats = new Map<
    string,
    { count: number; lastDownloadedAt: string | null }
  >();
  for (const event of events) {
    if (!event.entityId) continue;
    const current = stats.get(event.entityId) ?? {
      count: 0,
      lastDownloadedAt: null,
    };
    stats.set(event.entityId, {
      count: current.count + 1,
      lastDownloadedAt:
        current.lastDownloadedAt ?? event.createdAt.toISOString(),
    });
  }

  return stats;
}

function flattenReleases(
  releases: readonly ProductReleaseManifest[],
  stats: Map<string, { count: number; lastDownloadedAt: string | null }>,
) {
  const latestByProduct = new Map<string, string>();

  for (const release of releases) {
    const current = latestByProduct.get(release.appSlug);
    if (!current || compareSemver(release.version, current) > 0) {
      latestByProduct.set(release.appSlug, release.version);
    }
  }

  return releases.flatMap<DownloadCenterItem>((release) =>
    release.installers.map((installer) => {
      const itemStats = stats.get(installer.id) ?? {
        count: 0,
        lastDownloadedAt: null,
      };
      const latest = latestByProduct.get(release.appSlug) === release.version;
      const recommended =
        latest &&
        release.channel === "stable" &&
        release.status === "published" &&
        installer.status === "published";

      return {
        accessLevel: accessLevelForInstaller(installer),
        architecture: installer.architecture,
        available: installer.available,
        buildNumber: getBuildNumber(installer.fileName, release.version),
        category: categoryLabelByPlatform[installer.platform],
        channel: release.channel,
        checksum: installer.checksum,
        digitalSignature: null,
        downloadCount: itemStats.count,
        downloadUrl: installer.downloadUrl,
        fileName: installer.fileName,
        id: installer.id,
        lastDownloadedAt: itemStats.lastDownloadedAt,
        latest,
        platform: installer.platform,
        productId: release.appId,
        productName: release.appName,
        productSlug: release.appSlug,
        publishedAt: release.publishedAt,
        recommended,
        releaseId: release.id,
        releaseNotes: release.releaseNotes,
        releaseTitle: release.title,
        sizeBytes: installer.sizeBytes,
        status: installer.status,
        storageKey: installer.storageKey,
        version: release.version,
      };
    }),
  );
}

function filterItems(
  items: DownloadCenterItem[],
  filters: DownloadCenterQuery,
) {
  const search = filters.q?.toLowerCase();

  return items
    .filter((item) =>
      filters.access ? item.accessLevel === filters.access : true,
    )
    .filter((item) =>
      filters.architecture ? item.architecture === filters.architecture : true,
    )
    .filter((item) =>
      filters.category ? item.category === filters.category : true,
    )
    .filter((item) =>
      filters.channel ? item.channel === filters.channel : true,
    )
    .filter((item) =>
      filters.includeUnavailable === false ? item.available : true,
    )
    .filter((item) =>
      filters.platform ? item.platform === filters.platform : true,
    )
    .filter((item) =>
      filters.product
        ? item.productSlug === filters.product ||
          item.productId === filters.product
        : true,
    )
    .filter((item) => (filters.recommendedOnly ? item.recommended : true))
    .filter((item) =>
      search
        ? [
            item.fileName,
            item.productName,
            item.releaseTitle,
            item.version,
            item.platform,
            item.channel,
          ].some((value) => value.toLowerCase().includes(search))
        : true,
    );
}

function sortItems(items: DownloadCenterItem[], filters: DownloadCenterQuery) {
  const direction = filters.order === "asc" ? 1 : -1;
  const sort = filters.sort ?? "publishedAt";

  return [...items].sort((left, right) => {
    if (sort === "downloads") {
      return (left.downloadCount - right.downloadCount) * direction;
    }

    if (sort === "product") {
      return left.productName.localeCompare(right.productName) * direction;
    }

    if (sort === "version") {
      return compareSemver(left.version, right.version) * direction;
    }

    return (
      (new Date(left.publishedAt ?? 0).getTime() -
        new Date(right.publishedAt ?? 0).getTime()) *
      direction
    );
  });
}

async function auditDownload(params: {
  item: DownloadCenterItem;
  origin?: string | null;
  user?: Pick<User, "companyId" | "id"> | null;
}) {
  if (!isDatabaseConfigured()) return;

  await prisma.auditLog.create({
    data: {
      action: "download.requested",
      actorId: params.user?.id,
      companyId: params.user?.companyId,
      entityId: params.item.id,
      entityType: "InstallerPackage",
      metadata: {
        architecture: params.item.architecture,
        channel: params.item.channel,
        origin: params.origin ?? "api",
        platform: params.item.platform,
        product: params.item.productSlug,
        version: params.item.version,
      },
    },
  });
}

export const downloadCenterService = {
  async getCatalog(filters: DownloadCenterQuery = {}) {
    const parsed = downloadCenterQuerySchema.partial().safeParse(filters);
    if (!parsed.success) {
      return serviceError(
        "VALIDATION_ERROR",
        "Filtros de downloads inválidos.",
        {
          issues: parsed.error.issues,
        },
      );
    }

    const releases = await distributionService.listReleases({
      channel: parsed.data.channel,
      platform: parsed.data.platform,
      product: parsed.data.product,
    });
    if (!releases.ok) return releases;

    const ids = releases.data.flatMap((release) =>
      release.installers.map((installer) => installer.id),
    );
    const stats = await getDownloadStats(ids);
    const data = sortItems(
      filterItems(flattenReleases(releases.data, stats), parsed.data),
      parsed.data,
    );

    return serviceOk({
      data,
      facets: {
        accessLevels: ["public", "authenticated", "license", "admin"] as const,
        architectures: ["x64", "x86", "arm64", "universal"] as const,
        categories: downloadCategorySchema.options,
        channels: ["stable", "beta", "preview", "development"] as const,
        platforms: [
          "windows",
          "macos",
          "linux",
          "android",
          "ios",
          "web",
        ] as const,
      },
      recommended: data.filter((item) => item.recommended),
      total: data.length,
    });
  },

  async getHistory(product?: string | null) {
    const catalog = await this.getCatalog({
      includeUnavailable: true,
      product: product ?? undefined,
      sort: "version",
    });
    if (!catalog.ok) return catalog;

    const grouped = new Map<string, DownloadCenterItem[]>();
    for (const item of catalog.data.data) {
      const items = grouped.get(item.productSlug) ?? [];
      items.push(item);
      grouped.set(item.productSlug, items);
    }

    return serviceOk(
      Array.from(grouped.entries()).map(([productSlug, items]) => ({
        productName: items[0]?.productName ?? productSlug,
        productSlug,
        versions: items,
      })),
    );
  },

  async getLatest(filters: DownloadCenterQuery = {}) {
    const catalog = await this.getCatalog({
      ...filters,
      includeUnavailable: false,
      recommendedOnly: true,
    });
    if (!catalog.ok) return catalog;

    return serviceOk(catalog.data.recommended[0] ?? null);
  },

  async requestDownload(
    id: string,
    options: {
      deviceFingerprint?: string | null;
      origin?: string | null;
      user?: Pick<User, "companyId" | "id" | "role"> | null;
    } = {},
  ) {
    const catalog = await this.getCatalog({ includeUnavailable: true });
    if (!catalog.ok) return catalog;

    const item = catalog.data.data.find((download) => download.id === id);
    if (!item) {
      return serviceError("NOT_FOUND", "Download não encontrado.");
    }

    if (item.accessLevel === "admin" && options.user?.role !== "ADMIN") {
      return serviceError("FORBIDDEN", "Download restrito a administradores.");
    }

    if (
      (item.accessLevel === "authenticated" ||
        item.accessLevel === "license") &&
      !options.user
    ) {
      return serviceError(
        "UNAUTHORIZED",
        "Autenticação necessária para este download.",
      );
    }

    if (item.accessLevel === "license" && options.user) {
      const decision = await licensingService.validateAccess(
        {
          appId: item.productId,
          deviceFingerprint: options.deviceFingerprint ?? undefined,
        },
        options.user,
      );
      if (!decision.ok) return decision;
      if (!decision.data.allowed) {
        return serviceError(
          "FORBIDDEN",
          "Licença não autoriza este download.",
          {
            decision: decision.data,
          },
        );
      }
    }

    if (!item.available || !item.downloadUrl) {
      return serviceOk({
        allowed: true,
        download: item,
        reason: "FILE_PENDING_PUBLICATION",
        url: null,
      });
    }

    await auditDownload({
      item,
      origin: options.origin,
      user: options.user,
    });

    return serviceOk({
      allowed: true,
      download: item,
      reason: "READY",
      url: item.downloadUrl,
    });
  },
};
