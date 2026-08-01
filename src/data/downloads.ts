export type DownloadProduct = {
  description: string;
  name: string;
  status: "🟢 Teste Beta" | "Em preparação";
  version: string | null;
};

const configuredInstallerUrl = process.env.NEXACTCAD_DOWNLOAD_URL?.trim();
const officialInstallerUrl =
  "https://github.com/gmfmastergiovani-ai/nexact-releases/releases/download/nexactcad-v0.1.0-beta-build50/NexactCAD-Beta-Setup-0.1.0-build50-x64.exe";

export const nexactCadDownload = {
  architecture: "x64",
  betaNotice:
    "Esta é uma versão Beta destinada a testes. Salve cópias de segurança dos seus arquivos e envie qualquer comportamento inesperado pelo canal oficial de feedback.",
  build: "50",
  changelog: [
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
  fileName: "nexactcad-beta-v0-1-0-build50-windows-x64.exe",
  downloadAvailable: true,
  href: configuredInstallerUrl || officialInstallerUrl,
  minimumRequirements: [
    "Windows 10 ou Windows 11",
    "Processador e sistema operacional de 64 bits",
    "4 GB de memória RAM",
    "GPU compatível com aceleração básica de canvas",
    "500 MB livres para instalação e dados locais",
  ],
  platform: "Windows 10 e 11",
  publishedAt: "31 de julho de 2026",
  sha256: "F900C90498140C8898B948DCEFCCA0499EDAEAC1AF7CA23D4C3BECCCCB0D5A5D",
  signatureNotice:
    "O Build 50 ainda não possui assinatura digital. O Windows poderá exibir um aviso de reputação; prossiga somente quando o arquivo vier deste portal e o SHA-256 conferir.",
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
