const releaseTag = "nexact-pdf-v0.9.0-beta.1";

export const nexactPdfDownload = {
  architecture: "x64",
  assetUrl: `https://github.com/gmfmastergiovani-ai/nexact-releases/releases/download/${releaseTag}/NEXACT-PDF-0.9.0-beta.1-x64.exe`,
  channel: "EARLY ACCESS",
  description:
    "Visualize, organize e anote PDFs localmente em uma experiência desktop rápida e profissional para Windows.",
  detailsHref: "/downloads/nexact-pdf",
  feedbackHref: "/feedback-beta?product=nexact-pdf&version=0.9.0-beta.1",
  features: [
    "Visualização local com navegação, thumbnails, zoom e modos de página",
    "Abertura de PDFs protegidos por senha, sem persistir a senha",
    "Organização de páginas com reorder, rotate, delete e insert",
    "Undo/Redo para mutações e proteção contra perda de alterações",
    "Annotations nativas e interoperabilidade validada com Adobe Acrobat e Microsoft Edge",
    "Save As com validação e preservação do arquivo original",
  ],
  fileName: "NEXACT-PDF-0.9.0-beta.1-x64.exe",
  href: "/downloads/nexact-pdf/windows",
  limitations: [
    "Early Access: mantenha cópias de segurança de documentos importantes.",
    "PDF/A, assinaturas digitais, tags, anexos e alguns formulários ou destinos avançados podem não ser preservados após edições.",
    "O instalador ainda não possui assinatura digital Authenticode; o Windows pode exibir um aviso do SmartScreen.",
  ],
  minimumRequirements: [
    "Windows 10 ou Windows 11 de 64 bits",
    "4 GB de memória RAM",
    "400 MB livres para instalação e dados locais",
  ],
  name: "NEXACT PDF",
  platform: "Windows 10 e 11",
  publishedAt: "2 de outubro de 2026",
  releaseTag,
  releaseUrl: `https://github.com/gmfmastergiovani-ai/nexact-releases/releases/tag/${releaseTag}`,
  sha256: "38C0626CAF482FB476FAAA8F5BEBE72A288DADF0BC76E95E480275CB0449955E",
  size: "119,51 MiB",
  sizeBytes: 125319481,
  version: "0.9.0-beta.1",
} as const;
