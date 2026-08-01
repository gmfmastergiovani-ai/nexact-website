export type DownloadProduct = {
  description: string;
  name: string;
  status: "🟢 Teste Beta" | "Em preparação";
  version: string | null;
};

const officialInstallerUrl =
  "/downloads/nexactcad/windows";

export const nexactCadDownload = {
  architecture: "x64",
  betaNotice:
    "Esta é uma versão Beta destinada a testes. Salve cópias de segurança dos seus arquivos e envie qualquer comportamento inesperado pelo canal oficial de feedback.",
  build: "54",
  downloadHistoryHref: "/downloads/nexactcad#historico-downloads",
  downloadStats: {
    fallbackTotal: 0,
    githubOwner: "gmfmastergiovani-ai",
    githubRepo: "nexact-releases",
    installerExtensions: [".exe", ".msi"],
    tag: "nexactcad-v0.1.0-beta-build54",
  },
  changelog: [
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
  fileName: "NexactCAD-Beta-Setup-0.1.0-build54-x64.exe",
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
  publishedAt: "1 de agosto de 2026",
  sha256: "53904CFB82AF4E431D0D591328F6827090A99EE932F0BA32562CEF62B583789F",
  signatureNotice:
    "O Build 54 ainda pode exibir aviso de reputação do Windows dependendo do ambiente. Prossiga somente quando o arquivo vier deste portal e o SHA-256 conferir.",
  size: "99,24 MiB",
  version: "0.1.0 Beta",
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
