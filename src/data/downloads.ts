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
      fileName: "NexactCAD-Pro-Early-Access-Setup-0.4.0-build70-x64.exe",
      href: "/downloads/nexactcad/windows",
      label: "Setup EXE",
      recommended: true,
      sha256:
        "D660D420AB052F7DE45B9FE1D96FE3A59B01BC008C69500578107B6B46EADBA0",
      size: "99,46 MiB",
    },
    {
      fileName: "NexactCAD-Pro-Early-Access-Setup-0.4.0-build70-x64.msi",
      href: "https://github.com/gmfmastergiovani-ai/nexact-releases/releases/download/nexactcad-v0.4.0-early-access-build70/NexactCAD-Pro-Early-Access-Setup-0.4.0-build70-x64.msi",
      label: "Setup MSI",
      recommended: false,
      sha256:
        "29E90C8EAAEF19CECE52FB226AE48591748FE23CDE121AA778E14BE8E6FEFA8F",
      size: "111,87 MiB",
    },
    {
      fileName: "NexactCAD-Pro-Early-Access-Portable-0.4.0-build70-x64.exe",
      href: "https://github.com/gmfmastergiovani-ai/nexact-releases/releases/download/nexactcad-v0.4.0-early-access-build70/NexactCAD-Pro-Early-Access-Portable-0.4.0-build70-x64.exe",
      label: "Portable EXE",
      recommended: false,
      sha256:
        "F541CB627084C6AC9934792C69523D6F22478DA258F00939EB2D7EAC07FBCA8B",
      size: "99,11 MiB",
    },
    {
      fileName: "NexactCAD-Pro-Early-Access-Portable-0.4.0-build70-x64.zip",
      href: "https://github.com/gmfmastergiovani-ai/nexact-releases/releases/download/nexactcad-v0.4.0-early-access-build70/NexactCAD-Pro-Early-Access-Portable-0.4.0-build70-x64.zip",
      label: "Portable ZIP",
      recommended: false,
      sha256:
        "0B751DE3082B7047A3BB5734B4FDA40E12588A6661A92A90A8BAE4F56B4BF778",
      size: "98,92 MiB",
    },
  ],
  betaNotice:
    "Esta é uma versão Early Access destinada a avaliação profissional. Pode conter limitações, não é uma versão final e exige cópias de segurança dos seus arquivos.",
  build: "70",
  downloadHistoryHref: "/downloads/nexactcad#historico-downloads",
  downloadStats: {
    fallbackTotal: 0,
    githubOwner: "gmfmastergiovani-ai",
    githubRepo: "nexact-releases",
    installerExtensions: [".exe", ".msi", ".zip"],
    tag: "nexactcad-v0.4.0-early-access-build70",
  },
  changelog: [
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
  fileName: "NexactCAD-Pro-Early-Access-Setup-0.4.0-build70-x64.exe",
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
  publishedAt: "29 de agosto de 2026",
  sha256: "D660D420AB052F7DE45B9FE1D96FE3A59B01BC008C69500578107B6B46EADBA0",
  signatureNotice:
    "Este Build 70 é distribuído sem assinatura digital conforme a política transitória do PRO Early Access 0.4.x. O Windows pode exibir SmartScreen. Confira o SHA-256; a instalação é manual e o feed Early Access permanece desabilitado.",
  size: "99,46 MiB",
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
