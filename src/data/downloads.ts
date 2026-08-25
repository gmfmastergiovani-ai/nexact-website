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
      fileName: "NexactCAD-Beta-Setup-0.3.0-build63-x64.exe",
      href: "/downloads/nexactcad/windows",
      label: "Setup EXE",
      recommended: true,
      sha256:
        "BF1463C2B08749EE48C3968024077195C28F9D07587F5A5BC1C0142E15BDA783",
      size: "99,27 MiB",
    },
    {
      fileName: "NexactCAD-Beta-Setup-0.3.0-build63-x64.msi",
      href: "https://github.com/gmfmastergiovani-ai/nexact-releases/releases/download/nexactcad-v0.3.0-beta-build63/NexactCAD-Beta-Setup-0.3.0-build63-x64.msi",
      label: "Setup MSI",
      recommended: false,
      sha256:
        "EFDE3F0D4090B55A26D62FE89F61381B1F4F0C027155427458B926895B409F44",
      size: "111,70 MiB",
    },
    {
      fileName: "NexactCAD-Beta-Portable-0.3.0-build63-x64.exe",
      href: "https://github.com/gmfmastergiovani-ai/nexact-releases/releases/download/nexactcad-v0.3.0-beta-build63/NexactCAD-Beta-Portable-0.3.0-build63-x64.exe",
      label: "Portable EXE",
      recommended: false,
      sha256:
        "0700FA3FE43CFAA2B4EDDD1343C430EECFA0F1FB4B4EEFB0269349442DA685B1",
      size: "98,92 MiB",
    },
    {
      fileName: "NexactCAD-Beta-Portable-0.3.0-build63-x64.zip",
      href: "https://github.com/gmfmastergiovani-ai/nexact-releases/releases/download/nexactcad-v0.3.0-beta-build63/NexactCAD-Beta-Portable-0.3.0-build63-x64.zip",
      label: "Portable ZIP",
      recommended: false,
      sha256:
        "5DD85F11AB48393BFDFB3915B2730A4500EB63F04913AD233F918A2E815FA10F",
      size: "98,73 MiB",
    },
  ],
  betaNotice:
    "Esta é uma versão Beta destinada a testes. Salve cópias de segurança dos seus arquivos e envie qualquer comportamento inesperado pelo canal oficial de feedback.",
  build: "63",
  downloadHistoryHref: "/downloads/nexactcad#historico-downloads",
  downloadStats: {
    fallbackTotal: 0,
    githubOwner: "gmfmastergiovani-ai",
    githubRepo: "nexact-releases",
    installerExtensions: [".exe", ".msi", ".zip"],
    tag: "nexactcad-v0.3.0-beta-build63",
  },
  changelog: [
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
  fileName: "NexactCAD-Beta-Setup-0.3.0-build63-x64.exe",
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
  sha256: "BF1463C2B08749EE48C3968024077195C28F9D07587F5A5BC1C0142E15BDA783",
  signatureNotice:
    "Este Build 63 é distribuído sem assinatura digital conforme a política temporária desta Beta. O Windows pode exibir um alerta do SmartScreen. O Update Center informa a versão e abre somente este download oficial; a instalação permanece manual.",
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
