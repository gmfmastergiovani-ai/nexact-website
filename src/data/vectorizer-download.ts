const releaseBase =
  "https://github.com/gmfmastergiovani-ai/nexact-releases/releases";
const tag = "nexactcad-vectorizer-v0.3.0-early-access-build64-branding1";
const assetBase = `${releaseBase}/download/${tag}`;
const fileName =
  "NexactCAD-Vectorizer-Early-Access-Setup-0.3.0-build64-branding1-x64.exe";

// Branding is copy, never a source for routes, release tags or asset identifiers.
const formalName = "NexactCAD Vectorizer";
const displayName = "NexactCAD Vec";

export const vectorizerDownload = {
  name: formalName,
  formalName,
  displayName,
  channel: "EARLY ACCESS",
  version: "0.3.0",
  build: "64",
  platform: "Windows",
  architecture: "x64",
  fileName,
  sizeBytes: 109015797,
  size: "103,97 MiB",
  sha256: "4c23d727ba04c3388408c047869a79c80c2a46569305515a111863a7d95c72de",
  href: "/downloads/nexactcad-vectorizer/windows",
  detailsHref: "/downloads/nexactcad-vectorizer",
  assetUrl: `${assetBase}/${fileName}`,
  releaseUrl: `${releaseBase}/tag/${tag}`,
  guideUrl: `${assetBase}/NEXACTCAD_VECTORIZER_EARLY_ACCESS_GUIDE.md`,
  quickStartUrl: `${assetBase}/VECTORIZE_QUICK_START.md`,
  notesUrl: `${assetBase}/RELEASE_NOTES.md`,
  feedbackHref: "/feedback-beta",
  description:
    "Transforme desenhos PDF e imagens compatíveis em geometria CAD editável, revise o resultado e escolha o que será incorporado ao desenho.",
  limitations: [
    "Imagens raster muito grandes ou complexas podem não ser processadas.",
    "Algumas regiões raster de PDFs híbridos podem ser omitidas.",
    "OCR ainda não está disponível; alguns textos e fontes podem não ser recuperados.",
    "Algumas curvas complexas podem ser excluídas.",
    "Semântica automática ainda não está disponível publicamente.",
    "Revise os resultados e as omissões antes da inserção no desenho.",
  ],
} as const;
