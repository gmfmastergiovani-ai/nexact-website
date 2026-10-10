import { afterEach, describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import Page, { metadata } from "@/app/downloads/nexact-pdf/page";
import { GET } from "@/app/downloads/nexact-pdf/windows/route";
import { DownloadProductCard } from "@/components/downloads/DownloadProductCard";
import { downloadProducts } from "@/data/downloads";
import { nexactPdfDownload as release } from "@/data/nexact-pdf";
import sitemap from "@/app/sitemap";

afterEach(() => vi.unstubAllGlobals());

describe("NEXACT PDF Early Access — superfície oficial", () => {
  it("publica somente a candidata homologada", () => {
    expect(release.version).toBe("0.9.1-beta.2");
    expect(release.fileName).toBe("NEXACT-PDF-0.9.1-beta.2-x64.exe");
    expect(release.sizeBytes).toBe(125345510);
    expect(release.sha256).toBe(
      "DF6C94D5AB95939A559BD0DB0BA0FBA25D1262691B0816EEAA4DD6C9165BBC7B",
    );
    expect(release.assetUrl).toContain(release.releaseTag);
  });

  it("expõe o produto na Central de Downloads", () => {
    const product = downloadProducts.find(
      (item) => item.name === release.name,
    )!;
    const html = renderToStaticMarkup(
      createElement(DownloadProductCard, { product }),
    );
    for (const text of [
      release.name,
      "EARLY ACCESS",
      release.version,
      "Windows x64",
      "Baixar",
      "Saiba mais",
    ]) {
      expect(html).toContain(text);
    }
  });

  it("apresenta escopo, privacidade, limitações e integridade", async () => {
    const html = renderToStaticMarkup(
      await Page({ searchParams: Promise.resolve({}) }),
    );
    for (const text of [
      "Múltiplos documentos",
      "Ctrl+roda",
      "thumbnails",
      "PDFs protegidos",
      "reorder",
      "Undo/Redo",
      "Comentários e Revisão",
      "Annotations",
      "Adobe Acrobat",
      "Microsoft Edge",
      "Save As",
      "processado localmente",
      "SmartScreen",
      "Authenticode",
      release.sha256,
      "/feedback-beta",
      "/privacidade",
      "/termos",
    ]) {
      expect(html).toContain(text);
    }
    expect(metadata.alternates?.canonical).toBe(release.detailsHref);
    expect(
      sitemap().some(
        (item) => item.url === "https://nexact.com.br" + release.detailsHref,
      ),
    ).toBe(true);
  });

  it("redireciona para o asset versionado quando está disponível", async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValue(new Response(null, { status: 200 }));
    vi.stubGlobal("fetch", fetcher);
    const response = await GET(
      new Request("https://nexact.com.br" + release.href),
    );
    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe(release.assetUrl);
    expect(response.headers.get("cache-control")).toBe("no-store");
  });

  it.each(["404", "timeout"])(
    "degrada falha %s para orientação utilizável",
    async (failure) => {
      vi.stubGlobal(
        "fetch",
        failure === "404"
          ? vi.fn().mockResolvedValue(new Response(null, { status: 404 }))
          : vi.fn().mockRejectedValue(new Error("timeout")),
      );
      const response = await GET(
        new Request("https://nexact.com.br" + release.href),
      );
      expect(response.headers.get("location")).toBe(
        "https://nexact.com.br" + release.detailsHref + "?download=unavailable",
      );
      const html = renderToStaticMarkup(
        await Page({
          searchParams: Promise.resolve({ download: "unavailable" }),
        }),
      );
      expect(html).toContain('role="alert"');
      expect(html).toContain(release.releaseUrl);
    },
  );
});
