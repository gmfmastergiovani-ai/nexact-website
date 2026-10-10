const releaseTag = "nexact-pdf-v0.9.1-beta.2";

export const nexactPdfDownload = {
  architecture: "x64",
  assetUrl: `https://github.com/gmfmastergiovani-ai/nexact-releases/releases/download/${releaseTag}/NEXACT-PDF-0.9.1-beta.2-x64.exe`,
  channel: "EARLY ACCESS",
  description:
    "Visualize e edite PDFs localmente, organize páginas e annotations, trabalhe com múltiplos documentos em abas, Comments & Review e zoom com Ctrl + Scroll — com processamento local por padrão.",
  detailsHref: "/downloads/nexact-pdf",
  feedbackHref: "/feedback-beta?product=nexact-pdf&version=0.9.1-beta.2",
  features: [
    "Múltiplos documentos em abas com restauração segura da sessão",
    "Zoom com Ctrl+roda do mouse centrado no ponteiro",
    "Visualização local com navegação, thumbnails, zoom e modos de página",
    "Abertura de PDFs protegidos por senha, sem persistir a senha",
    "Organização de páginas com reorder, rotate, delete e insert",
    "Undo/Redo para mutações e proteção contra perda de alterações",
    "Comentários e Revisão com busca, filtros, respostas e estados",
    "Annotations nativas e interoperabilidade ampliada com Adobe Acrobat e Microsoft Edge",
    "Save As com validação e preservação do arquivo original",
  ],
  fileName: "NEXACT-PDF-0.9.1-beta.2-x64.exe",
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
  publishedAt: "10 de outubro de 2026",
  releaseTag,
  releaseUrl: `https://github.com/gmfmastergiovani-ai/nexact-releases/releases/tag/${releaseTag}`,
  sha256: "DF6C94D5AB95939A559BD0DB0BA0FBA25D1262691B0816EEAA4DD6C9165BBC7B",
  size: "119,54 MiB",
  sizeBytes: 125345510,
  version: "0.9.1-beta.2",
} as const;
