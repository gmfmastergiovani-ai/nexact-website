import { vectorizerDownload } from "@/data/vectorizer-download";
import { nexactPdfDownload } from "@/data/nexact-pdf";

export const nexactStorageDownload = {
  architecture: "x64",
  bytes: 112642004,
  channel: "EARLY ACCESS" as const,
  fileName: "NEXACT-Storage-0.2.0-Early-Access-Windows-x64.exe",
  href: "/downloads/nexact-storage",
  physicalDownloadUrl:
    "https://dcliika7dkcxohkq.public.blob.vercel-storage.com/releases/nexact-storage/0.2.0/NEXACT-Storage-0.2.0-Early-Access-Windows-x64.exe",
  publicDownloadUrl:
    "/downloads/nexact-storage/NEXACT-Storage-0.2.0-Early-Access-Windows-x64.exe",
  publicProductUrl: "/downloads/nexact-storage#recursos",
  publishedAt: "2 de outubro de 2026",
  releaseNotesUrl: "/downloads/nexact-storage/release-notes",
  sha256: "3218F884BDC42DA200016E1A797E049045F758AA9C0FEB3F8EB7A110BA08D9CF",
  sha256SumsUrl: "/downloads/nexact-storage/SHA256SUMS",
  size: "107,42 MiB",
  version: "0.2.0 Early Access",
} as const;

export type DownloadProduct = {
  href?: string;
  downloadHref?: string;
  fileName?: string;
  platform?: string;
  distribution?: {
    apkHref?: string;
    googlePlayHref?: string;
    packageName?: string;
  };
  description: string;
  name: string;
  status: "🟣 Early Access" | "EARLY ACCESS" | "Em preparação";
  version: string | null;
};

const officialInstallerUrl = "/downloads/nexactcad/windows";

export const nexactCadDownload = {
  architecture: "x64",
  artifacts: [
    {
      fileName: "NexactCAD-Setup-0.4.0-Build82-x64.exe",
      href: "/downloads/nexactcad/windows",
      label: "Setup EXE",
      recommended: true,
      sha256:
        "CE05ECBBE8247C4F71DFE24358755E71195B6E668E1F5EC8CD3827A7A54EECE0",
      size: "136,48 MiB",
    },
    {
      fileName: "NexactCAD-Setup-0.4.0-Build82-x64.msi",
      href: "https://github.com/gmfmastergiovani-ai/nexact-releases/releases/download/nexactcad-v0.4.0-maintenance-build82/NexactCAD-Setup-0.4.0-Build82-x64.msi",
      label: "Setup MSI",
      recommended: false,
      sha256:
        "BA87A1D840DAF3EA0265ABEEC1727DEC4CB8FE3B91B872364511D2859F1A4882",
      size: "136,92 MiB",
    },
    {
      fileName: "NexactCAD-Portable-0.4.0-Build82-x64.exe",
      href: "https://github.com/gmfmastergiovani-ai/nexact-releases/releases/download/nexactcad-v0.4.0-maintenance-build82/NexactCAD-Portable-0.4.0-Build82-x64.exe",
      label: "Portable EXE",
      recommended: false,
      sha256:
        "1834B12FFDC81E1D9C5A5D43D796F0AE3A0AE4C1712D18E9D1AE8E74A4BD48BC",
      size: "136,15 MiB",
    },
  ],
  betaNotice:
    "O Build 82 é uma manutenção do aplicativo integrado. Ele recupera linhas degeneradas com rastreabilidade, corrige o salvamento DNX após importação DWG e melhora a exportação AC1032. A importação direta de DWG AC1014 ainda não está disponível; preserve cópias de segurança e consulte os diagnósticos de adaptação.",
  build: "82",
  downloadHistoryHref: "/downloads/nexactcad#historico-downloads",
  downloadStats: {
    fallbackTotal: 0,
    githubOwner: "gmfmastergiovani-ai",
    githubRepo: "nexact-releases",
    installerExtensions: [".exe", ".msi"],
    tag: "nexactcad-v0.4.0-maintenance-build82",
  },
  changelog: [
    {
      date: "23 de outubro de 2026",
      summary:
        "Maintenance Release com recuperação rastreável de linhas degeneradas, correção do salvamento DNX após importação DWG, preservação documental na reabertura, melhorias na exportação AC1032 e diagnósticos explícitos de adaptações. DWG AC1014 permanece sem importação direta.",
      version: "0.4.0 Maintenance Release · Build 82",
    },
    {
      date: "2 de outubro de 2026",
      summary:
        "Release integrada com CAD 2D/PRO, 3D Early Access, Architecture Early Access, Topography/Terrain Early Access e abertura/exportação DWG no perfil homologado.",
      version: "0.4.0 Integrated Early Access · Build 81",
    },
    {
      date: "28 de setembro de 2026",
      summary:
        "Integração Architecture + Workspace 3D homologada com representação volumétrica de Rooms e Roofs, seleção compartilhada 2D/3D, recompute paramétrico e preservação semântica DNX.",
      version: "0.4.0 Architecture 3D Early Access · Build 74",
    },
    {
      date: "28 de setembro de 2026",
      summary:
        "Novo Workspace 3D Early Access com Orbit/Pan/Zoom, vistas padrão, seleção e picking, inferências espaciais, quatro Visual Styles, Hide/Isolate/Transparency, Section Plane/Section Box e integração Architecture conforme módulo e capability. O fluxo CAD 2D permanece disponível.",
      version: "0.4.0 3D Early Access · Build 73",
    },
    {
      date: "27 de setembro de 2026",
      summary:
        "Distribuição anterior do Build 73 com Architecture Early Access e NexactCAD Topo v0.1.0, preservada para rollback e histórico.",
      version: "0.4.0 Architecture + Topo Early Access · Build 73",
    },
    {
      date: "7 de setembro de 2026",
      summary:
        "NexactCAD Architecture integrado ao Desktop em Early Access, com modelagem paramétrica, documentação associativa, preservação DNX e interoperabilidade DXF/PDF.",
      version: "0.4.0 Architecture Early Access · Build 72",
    },
    {
      date: "31 de agosto de 2026",
      summary:
        "Fase 04 Pro Expansion: render e Viewports estabilizados, edição avançada, polilinhas, arrays, consultas, XREF, Tables, Fields, produtividade e interoperabilidade ampliada.",
      version: "0.4.0 Pro Early Access · Build 71",
    },
    {
      date: "29 de agosto de 2026",
      summary:
        "Publicação paga controlada do PRO Early Access com oferta mensal/anual, ativação assistida e os dez sistemas profissionais PRO-01 a PRO-10.",
      version: "0.4.0 Pro Early Access · Build 70",
    },
    {
      date: "27 de agosto de 2026",
      summary:
        "Early Access 0.4 com dez sistemas profissionais da Fase 03, Build 67 homologado e correção Grip → STRETCH de LEADER/MLEADER.",
      version: "0.4.0 Pro Early Access · Build 67",
    },
    {
      date: "25 de agosto de 2026",
      summary:
        "HOTFIX 0.3.0-H01: relatório DXF responsivo, rolável e consolidado, com cabeçalho e rodapé fixos, fechamento acessível e restauração do foco.",
      version: "0.3.0 Beta · Build 64",
    },
    {
      date: "25 de agosto de 2026",
      summary:
        "Corretivo da associação DNX e política transitória segura de atualização manual para a Beta sem Authenticode.",
      version: "0.3.0 Beta · Build 63",
    },
    {
      date: "25 de agosto de 2026",
      summary:
        "Beta 0.3.0 com compatibilidade DXF profissional certificada, Nexact Converter, Compatibility Bridge DWG assistido e melhorias de desempenho e estabilidade.",
      version: "0.3.0 Beta · Build 62",
    },
    {
      date: "2 de agosto de 2026",
      summary:
        "Beta 0.2.0 consolidada após as Sprints de estabilidade, desempenho, UX, responsividade, compatibilidade e auditoria. Distribuição manual sem assinatura digital nesta etapa.",
      version: "0.2.0 Beta · Build 61",
    },
    {
      date: "1 de agosto de 2026",
      summary:
        "Pacote Beta oficial para Windows x64 com correções de rolagem da tela inicial, painel lateral de Propriedades/Layers e seções recolhíveis no inspetor.",
      version: "0.1.0 Beta · Build 54",
    },
    {
      date: "31 de julho de 2026",
      summary:
        "Pacote Beta oficial para Windows x64, com desenho CAD 2D, precisão, DNX, importação/exportação DXF e exportação PDF/imagem.",
      version: "0.1.0 Beta · Build 50",
    },
    {
      date: "27 de julho de 2026",
      summary:
        "Preview consolidada com instalador assistido, associação DNX e validações de empacotamento para a transição ao canal Beta.",
      version: "0.1.0 Preview · Build 49",
    },
  ],
  fileName: "NexactCAD-Setup-0.4.0-Build82-x64.exe",
  downloadAvailable: true,
  href: officialInstallerUrl,
  minimumRequirements: [
    "Windows 10 ou Windows 11",
    "Processador e sistema operacional de 64 bits",
    "4 GB de memória RAM",
    "GPU compatível com WebGL2; para a melhor experiência 3D, use drivers gráficos atualizados",
    "500 MB livres para instalação e dados locais",
  ],
  platform: "Windows 10 e 11",
  publishedAt: "23 de outubro de 2026",
  sha256: "CE05ECBBE8247C4F71DFE24358755E71195B6E668E1F5EC8CD3827A7A54EECE0",
  signatureNotice:
    "Esta versão Early Access ainda não possui assinatura digital Authenticode. Faça o download exclusivamente pelo site oficial NEXACT e confira o SHA-256 publicado. O Windows pode exibir SmartScreen; a instalação permanece manual.",
  size: "136,48 MiB",
  version: "0.4.0 Maintenance Release",
} as const;

export const downloadProducts: readonly DownloadProduct[] = [
  {
    description: nexactPdfDownload.description,
    name: nexactPdfDownload.name,
    status: nexactPdfDownload.channel,
    version: nexactPdfDownload.version,
    platform: "Windows x64",
    href: nexactPdfDownload.detailsHref,
    downloadHref: nexactPdfDownload.href,
    fileName: nexactPdfDownload.fileName,
  },
  {
    description:
      "Aplicativo CAD desktop integrado com CAD 2D/PRO, Architecture, Topography/Terrain, Workspace 3D Early Access e interoperabilidade DWG.",
    name: "NexactCAD",
    href: "/downloads/nexactcad",
    status: "🟣 Early Access",
    version: nexactCadDownload.version,
  },
  {
    description:
      "Entenda o que ocupa espaço, inspecione itens e receba orientação local antes de decidir o que remover.",
    name: "NEXACT Storage",
    href: nexactStorageDownload.href,
    downloadHref: nexactStorageDownload.publicDownloadUrl,
    platform: "Windows x64 · processamento local",
    status: nexactStorageDownload.channel,
    version: nexactStorageDownload.version,
  },
  {
    name: vectorizerDownload.name,
    description: `Integrado ao NexactCAD Desktop, em um instalador específico de avaliação. ${vectorizerDownload.description}`,
    status: vectorizerDownload.channel,
    version: `${vectorizerDownload.version} · Build ${vectorizerDownload.build}`,
    platform: `${vectorizerDownload.platform} ${vectorizerDownload.architecture}`,
    href: vectorizerDownload.detailsHref,
    downloadHref: vectorizerDownload.href,
    fileName: vectorizerDownload.fileName,
  },
  {
    description:
      "Aplicativo Android da linha Fácil que reúne agenda, organização de rotinas, produtividade, relatórios e Assistente Fácil em uma única experiência.",
    name: "Agenda Fácil",
    platform: "Android · com.nexact.facilapps",
    distribution: {
      packageName: "com.nexact.facilapps",
    },
    status: "Em preparação",
    version: null,
  },
  {
    description: "Listas de verificação e padronização operacional.",
    name: "Checklist Fácil",
    status: "Em preparação",
    version: null,
  },
  {
    description: "Controle simples de itens, materiais e ativos.",
    name: "Inventário Fácil",
    status: "Em preparação",
    version: null,
  },
  {
    description: "Acompanhamento de obras, etapas e registros de campo.",
    name: "Obras Fácil",
    status: "Em preparação",
    version: null,
  },
  {
    description: "Organização de movimentações financeiras essenciais.",
    name: "Financeiro Fácil",
    status: "Em preparação",
    version: null,
  },
  {
    description: "Experiência móvel complementar ao NexactCAD.",
    name: "NexactCAD Mobile",
    status: "Em preparação",
    version: null,
  },
] as const;
