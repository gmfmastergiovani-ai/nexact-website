import { vectorizerDownload } from "@/data/vectorizer-download";

export type DownloadProduct = {
  href?: string;
  downloadHref?: string;
  fileName?: string;
  platform?: string;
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
      fileName: "NexactCAD-Pro-Early-Access-Setup-0.4.0-build73-x64.exe",
      href: "/downloads/nexactcad/windows",
      label: "Setup EXE",
      recommended: true,
      sha256:
        "0E80F7E3D01F4647C6BD583437BE930DB8C256148D95F5C33D3EC0BC641975A1",
      size: "100,64 MiB",
    },
    {
      fileName: "NexactCAD-Pro-Early-Access-Setup-0.4.0-build73-x64.msi",
      href: "https://github.com/gmfmastergiovani-ai/nexact-releases/releases/download/nexactcad-v0.4.0-early-access-build73/NexactCAD-Pro-Early-Access-Setup-0.4.0-build73-x64.msi",
      label: "Setup MSI",
      recommended: false,
      sha256:
        "BA86CBC89245B28FC38A10597ADC73E35752596F630B9E27949289BD25DC5EC1",
      size: "113,03 MiB",
    },
    {
      fileName: "NexactCAD-Pro-Early-Access-Portable-0.4.0-build73-x64.exe",
      href: "https://github.com/gmfmastergiovani-ai/nexact-releases/releases/download/nexactcad-v0.4.0-early-access-build73/NexactCAD-Pro-Early-Access-Portable-0.4.0-build73-x64.exe",
      label: "Portable EXE",
      recommended: false,
      sha256:
        "7201CA1E8459728CE258E53667AE6DF61E456D1F04DDC9A1999C1CDC3A9D5D9A",
      size: "100,31 MiB",
    },
  ],
  betaNotice:
    "O Build 73 preserva o NexactCAD Architecture Early Access e adiciona o NexactCAD Topo v0.1.0 com infraestrutura espacial N3D. Preserve cópias de segurança dos seus arquivos e envie feedback pelo canal oficial.",
  build: "73",
  downloadHistoryHref: "/downloads/nexactcad#historico-downloads",
  downloadStats: {
    fallbackTotal: 0,
    githubOwner: "gmfmastergiovani-ai",
    githubRepo: "nexact-releases",
    installerExtensions: [".exe", ".msi"],
    tag: "nexactcad-v0.4.0-early-access-build73",
  },
  changelog: [
    {
      date: "27 de setembro de 2026",
      summary:
        "Architecture Early Access preservado e NexactCAD Topo v0.1.0 integrado com Points/COGO, Terrain/TIN, contours, análises, profiles, volumes, traverse, geometric leveling e visualização N3D.",
      version: "0.4.0 Architecture Early Access · Build 73",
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
  fileName: "NexactCAD-Pro-Early-Access-Setup-0.4.0-build73-x64.exe",
  downloadAvailable: true,
  href: officialInstallerUrl,
  minimumRequirements: [
    "Windows 10 ou Windows 11",
    "Processador e sistema operacional de 64 bits",
    "4 GB de memória RAM",
    "GPU compatível com aceleração básica de canvas",
    "500 MB livres para instalação e dados locais",
  ],
  platform: "Windows 10 e 11",
  publishedAt: "27 de setembro de 2026",
  sha256: "0E80F7E3D01F4647C6BD583437BE930DB8C256148D95F5C33D3EC0BC641975A1",
  signatureNotice:
    "Esta versão Early Access ainda não possui assinatura digital Authenticode. Faça o download exclusivamente pelo site oficial NEXACT e confira o SHA-256 publicado. O Windows pode exibir SmartScreen; a instalação permanece manual.",
  size: "100,64 MiB",
  version: "0.4.0 Architecture Early Access",
} as const;

export const downloadProducts: readonly DownloadProduct[] = [
  {
    description:
      "Software desktop de desenho técnico 2D com Free, PRO, Architecture Early Access e NexactCAD Topo integrados.",
    name: "NexactCAD",
    href: "/downloads/nexactcad",
    status: "🟣 Early Access",
    version: nexactCadDownload.version,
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
    description: "Aplicativo de agenda e compromissos do Ecossistema Fácil.",
    name: "Agenda Fácil",
    status: "Em preparação",
    version: null,
  },
  {
    description: "Organização de atividades e processos recorrentes.",
    name: "Rotina Fácil",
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
