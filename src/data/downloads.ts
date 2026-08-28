export type DownloadProduct = {
  description: string;
  name: string;
  status: "🟣 Early Access" | "Em preparação";
  version: string | null;
};

const officialInstallerUrl = "/downloads/nexactcad/windows";

export const nexactCadDownload = {
  architecture: "x64",
  artifacts: [
    {
      fileName: "NexactCAD-Pro-Early-Access-Setup-0.4.0-build67-x64.exe",
      href: "/downloads/nexactcad/windows",
      label: "Setup EXE",
      recommended: true,
      sha256:
        "11FD6E50B8529A07676004F80332ED442A66CBFF350CE5277D7067FB2F6B167E",
      size: "99,45 MiB",
    },
    {
      fileName: "NexactCAD-Pro-Early-Access-Setup-0.4.0-build67-x64.msi",
      href: "https://github.com/gmfmastergiovani-ai/nexact-releases/releases/download/nexactcad-v0.4.0-early-access-build67/NexactCAD-Pro-Early-Access-Setup-0.4.0-build67-x64.msi",
      label: "Setup MSI",
      recommended: false,
      sha256:
        "938C76A6803F7472CD7DD0B117A4BD8637997D91EC7E6592B0B252210B97235C",
      size: "111,84 MiB",
    },
    {
      fileName: "NexactCAD-Pro-Early-Access-Portable-0.4.0-build67-x64.exe",
      href: "https://github.com/gmfmastergiovani-ai/nexact-releases/releases/download/nexactcad-v0.4.0-early-access-build67/NexactCAD-Pro-Early-Access-Portable-0.4.0-build67-x64.exe",
      label: "Portable EXE",
      recommended: false,
      sha256:
        "39452C2A0C12E82C6E3A3082D9DAF3AF5D1718B4A175811F3AFC8EDDC80BA29E",
      size: "99,10 MiB",
    },
    {
      fileName: "NexactCAD-Pro-Early-Access-Portable-0.4.0-build67-x64.zip",
      href: "https://github.com/gmfmastergiovani-ai/nexact-releases/releases/download/nexactcad-v0.4.0-early-access-build67/NexactCAD-Pro-Early-Access-Portable-0.4.0-build67-x64.zip",
      label: "Portable ZIP",
      recommended: false,
      sha256:
        "FFCE2E92414A3DE864BEB8643E951CDEC81A790AAF1F123D00F8DDBB145D0EA1",
      size: "98,91 MiB",
    },
  ],
  betaNotice:
    "Esta é uma versão Early Access destinada a avaliação profissional. Pode conter limitações, não é uma versão final e exige cópias de segurança dos seus arquivos.",
  build: "67",
  downloadHistoryHref: "/downloads/nexactcad#historico-downloads",
  downloadStats: {
    fallbackTotal: 0,
    githubOwner: "gmfmastergiovani-ai",
    githubRepo: "nexact-releases",
    installerExtensions: [".exe", ".msi", ".zip"],
    tag: "nexactcad-v0.4.0-early-access-build67",
  },
  changelog: [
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
  fileName: "NexactCAD-Pro-Early-Access-Setup-0.4.0-build67-x64.exe",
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
  publishedAt: "27 de agosto de 2026",
  sha256: "11FD6E50B8529A07676004F80332ED442A66CBFF350CE5277D7067FB2F6B167E",
  signatureNotice:
    "Este Build 67 é distribuído sem assinatura digital conforme a política transitória do Early Access gratuito 0.4.x. O Windows pode exibir SmartScreen. Confira o SHA-256; a instalação é manual e o feed Early Access permanece desabilitado.",
  size: "99,45 MiB",
  version: "0.4.0 Pro Early Access",
} as const;

export const downloadProducts: readonly DownloadProduct[] = [
  {
    description:
      "Software desktop de desenho técnico 2D, disponível no canal oficial Early Access.",
    name: "NexactCAD",
    status: "🟣 Early Access",
    version: nexactCadDownload.version,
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
