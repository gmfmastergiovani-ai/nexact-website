import { afterEach, describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { vectorizerDownload as release } from "@/data/vectorizer-download";
import { downloadProducts, nexactCadDownload } from "@/data/downloads";
import { DownloadProductCard } from "@/components/downloads/DownloadProductCard";
import Page, { metadata } from "@/app/downloads/nexactcad-vectorizer/page";
import { GET } from "@/app/downloads/nexactcad-vectorizer/windows/route";
import sitemap from "@/app/sitemap";

afterEach(() => vi.unstubAllGlobals());

describe("Vectorizer Early Access — superfície oficial", () => {
  it("mantém identidade e bytes homologados sem substituir o Desktop", () => {
    expect(release.version).toBe("0.3.0");
    expect(release.formalName).toBe("NexactCAD Vectorizer");
    expect(release.name).toBe(release.formalName);
    expect(release.displayName).toBe("NexactCAD Vec");
    expect(metadata.title).toBe(`${release.formalName} — Early Access`);
    expect(release.build).toBe("64");
    expect(release.channel).toBe("EARLY ACCESS");
    expect(release.sizeBytes).toBe(109015797);
    expect(release.sha256).toBe(
      "4c23d727ba04c3388408c047869a79c80c2a46569305515a111863a7d95c72de",
    );
    expect(release.assetUrl).toBe(
      "https://github.com/gmfmastergiovani-ai/nexact-releases/releases/download/nexactcad-vectorizer-v0.3.0-early-access-build64-branding1/NexactCAD-Vectorizer-Early-Access-Setup-0.3.0-build64-branding1-x64.exe",
    );
    expect(nexactCadDownload.build).toBe("64");
    expect(nexactCadDownload.href).not.toBe(release.href);
  });

  it("expõe card acessível com badge, versão, plataforma e CTAs", () => {
    const product = downloadProducts.find(
      (item) => item.name === release.name,
    )!;
    const html = renderToStaticMarkup(
      createElement(DownloadProductCard, { product }),
    );
    for (const text of [
      release.displayName,
      "EARLY ACCESS",
      "0.3.0 · Build 64",
      "Windows x64",
      "Baixar",
      "Saiba mais",
      release.href,
      release.detailsHref,
    ]) {
      expect(html).toContain(text);
    }
    expect(html).toContain('download="' + release.fileName + '"');
    expect(html).not.toContain(release.formalName);
  });

  it("apresenta escopo, limitações, documentação e integridade sem detalhes internos", async () => {
    const html = renderToStaticMarkup(
      await Page({ searchParams: Promise.resolve({}) }),
    );
    for (const text of [
      "PDF vetorial",
      "PDF híbrido",
      "PNG",
      "JPEG",
      "OCR",
      "Semântica automática",
      "SmartScreen",
      "Authenticode",
      "localmente",
      "Undo/Redo",
      "DNX",
      release.sha256,
      release.guideUrl,
      release.notesUrl,
      release.quickStartUrl,
      release.feedbackHref,
    ]) {
      expect(html).toContain(text);
    }
    expect(html).toContain("<summary");
    expect(html).toMatch(/<h1\b[^>]*>NexactCAD Vec<\/h1>/);
    expect(html).toContain(release.formalName);
    expect(html).not.toMatch(/PWV|DIAGNOSTIC|utilityProcess|NDR/);
    expect(metadata.alternates?.canonical).toBe(release.detailsHref);
    expect(
      sitemap().some(
        (item) => item.url === "https://nexact.com.br" + release.detailsHref,
      ),
    ).toBe(true);
  });

  it("redireciona somente ao asset canônico sem proxy do binário", async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValue(new Response(null, { status: 200 }));
    vi.stubGlobal("fetch", fetcher);
    const response = await GET(
      new Request(
        "https://nexact.com.br" + release.href + "?url=https://example.org",
      ),
    );
    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe(release.assetUrl);
    expect(fetcher).toHaveBeenCalledWith(
      release.assetUrl,
      expect.objectContaining({ method: "HEAD", cache: "no-store" }),
    );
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
      expect(html).toContain("Tentar novamente");
      expect(html).toContain(release.releaseUrl);
    },
  );
});
