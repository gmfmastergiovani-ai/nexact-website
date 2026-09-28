"use client";

import type { DownloadAdapter } from "./exporting";
import type { ShareAdapter } from "./sharing";

export function createBrowserShareAdapter(): ShareAdapter {
  return {
    writeClipboard: (text) => navigator.clipboard.writeText(text),
    ...(navigator.share
      ? {
          share: (data: { text?: string; title?: string; url: string }) =>
            navigator.share(data),
        }
      : {}),
  };
}

export function createBrowserDownloadAdapter(): DownloadAdapter {
  return {
    download(artifact) {
      const blob = new Blob(["\uFEFF", artifact.content], {
        type: artifact.mimeType,
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.download = artifact.filename;
      anchor.href = url;
      anchor.click();
      URL.revokeObjectURL(url);
    },
  };
}
