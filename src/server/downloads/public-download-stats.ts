import { nexactCadDownload } from "@/data/downloads";

export type PublicDownloadAssetStats = {
  downloadCount: number;
  fileName: string;
  sizeBytes: number | null;
};

export type PublicDownloadVersionStats = {
  assets: readonly PublicDownloadAssetStats[];
  build: string;
  source: "fallback" | "github";
  tag: string;
  totalDownloads: number;
  version: string;
};

type GitHubReleaseAsset = {
  download_count?: unknown;
  name?: unknown;
  size?: unknown;
};

type GitHubReleaseResponse = {
  assets?: unknown;
};

const isInstallerAsset = (name: string) =>
  nexactCadDownload.downloadStats.installerExtensions.some((extension) =>
    name.toLowerCase().endsWith(extension),
  );

const fallbackStats = (): PublicDownloadVersionStats => ({
  assets: [],
  build: nexactCadDownload.build,
  source: "fallback",
  tag: nexactCadDownload.downloadStats.tag,
  totalDownloads: nexactCadDownload.downloadStats.fallbackTotal,
  version: nexactCadDownload.version,
});

export const formatDownloadCount = (value: number) =>
  new Intl.NumberFormat("pt-BR").format(value);

export async function getNexactCadPublicDownloadStats(): Promise<PublicDownloadVersionStats> {
  const { githubOwner, githubRepo, tag } = nexactCadDownload.downloadStats;

  try {
    const response = await fetch(
      `https://api.github.com/repos/${githubOwner}/${githubRepo}/releases/tags/${tag}`,
      {
        headers: {
          Accept: "application/vnd.github+json",
          "User-Agent": "nexact-platform-download-stats",
        },
        next: { revalidate: 300 },
      },
    );

    if (!response.ok) return fallbackStats();

    const release = (await response.json()) as GitHubReleaseResponse;
    const assets = Array.isArray(release.assets) ? release.assets : [];
    const installerAssets = assets
      .map((asset): PublicDownloadAssetStats | null => {
        const candidate = asset as GitHubReleaseAsset;
        const fileName =
          typeof candidate.name === "string" ? candidate.name : "";
        if (!fileName || !isInstallerAsset(fileName)) return null;

        return {
          downloadCount:
            typeof candidate.download_count === "number"
              ? candidate.download_count
              : 0,
          fileName,
          sizeBytes: typeof candidate.size === "number" ? candidate.size : null,
        };
      })
      .filter((asset): asset is PublicDownloadAssetStats => Boolean(asset));

    return {
      assets: installerAssets,
      build: nexactCadDownload.build,
      source: "github",
      tag,
      totalDownloads: installerAssets.reduce(
        (total, asset) => total + asset.downloadCount,
        0,
      ),
      version: nexactCadDownload.version,
    };
  } catch {
    return fallbackStats();
  }
}
