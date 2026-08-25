export type DownloadProduct = {
  description: string;
  name: string;
  status: "🟢 Teste Beta" | "Em preparação";
  version: string | null;
};

const officialInstallerUrl = "/downloads/nexactcad/windows";

export const nexactCadDownload = {
  architecture: "x64",
  artifacts: [
    {
      fileName: "NexactCAD-Beta-Setup-0.3.0-build62-x64.exe",
      href: "/downloads/nexactcad/windows",
      label: "Setup EXE",
      recommended: true,
      sha256:
        "B65BAEFBB3C8FE441059A946DD3D77320F6828FA6C4203C495B301652B164BA2",
      size: "99,27 MiB",
    },
    {
      fileName: "NexactCAD-Beta-Setup-0.3.0-build62-x64.msi",
      href: "https://github.com/gmfmastergiovani-ai/nexact-releases/releases/download/nexactcad-v0.3.0-beta-build62/NexactCAD-Beta-Setup-0.3.0-build62-x64.msi",
      label: "Setup MSI",
      recommended: false,
      sha256:
        "E33C91D8906E6710C304573DB4E39FB41B909745CF04912CE0C39E82116B2697",
      size: "111,71 MiB",
    },
    {
      fileName: "NexactCAD-Beta-Portable-0.3.0-build62-x64.exe",
      href: "https://github.com/gmfmastergiovani-ai/nexact-releases/releases/download/nexactcad-v0.3.0-beta-build62/NexactCAD-Beta-Portable-0.3.0-build62-x64.exe",
      label: "Portable EXE",
      recommended: false,
      sha256:
        "2993711D98898D68285A33EDCE35927A7ED836F26FD7AF0C26C93ECF45721B26",
      size: "98,92 MiB",
    },
    {
      fileName: "NexactCAD-Beta-Portable-0.3.0-build62-x64.zip",
      href: "https://github.com/gmfmastergiovani-ai/nexact-releases/releases/download/nexactcad-v0.3.0-beta-build62/NexactCAD-Beta-Portable-0.3.0-build62-x64.zip",
      label: "Portable ZIP",
      recommended: false,
      sha256:
        "4922DA233C90EF308871048CE3633C98A43A52909FAC94C02FABDD732B79688C",
      size: "98,73 MiB",
    },
  ],
  betaNotice:
    "Esta é uma versão Beta destinada a testes. Salve cópias de segurança dos seus arquivos e envie qualquer comportamento inesperado pelo canal oficial de feedback.",
  build: "62",
  downloadHistoryHref: "/downloads/nexactcad#historico-downloads",
  downloadStats: {
    fallbackTotal: 0,
    githubOwner: "gmfmastergiovani-ai",
    githubRepo: "nexact-releases",
    installerExtensions: [".exe", ".msi", ".zip"],
    tag: "nexactcad-v0.3.0-beta-build62",
  },
  changelog: [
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
  fileName: "NexactCAD-Beta-Setup-0.3.0-build62-x64.exe",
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
  publishedAt: "25 de agosto de 2026",
  sha256: "B65BAEFBB3C8FE441059A946DD3D77320F6828FA6C4203C495B301652B164BA2",
  signatureNotice:
    "Este Build 62 é distribuído sem assinatura digital conforme a política temporária desta Beta. O Windows pode exibir um alerta do SmartScreen. Baixe somente deste portal, confira o SHA-256 e prossiga apenas se aceitar essa condição. O atualizador integrado permanece desativado para pacotes sem Authenticode válido.",
  size: "99,27 MiB",
  version: "0.3.0 Beta",
} as const;

export const downloadProducts: readonly DownloadProduct[] = [
  {
    description:
      "Software desktop de desenho técnico 2D, disponível para testes no canal oficial Beta.",
    name: "NexactCAD",
    status: "🟢 Teste Beta",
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
