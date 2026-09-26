import { vectorizerDownload } from "@/data/vectorizer-download";

export type DownloadProduct = {
  href?: string;
  downloadHref?: string;
  fileName?: string;
  platform?: string;
  displayName?: string;
  description: string;
  name: string;
  status: "🟢 Teste Beta" | "EARLY ACCESS" | "Em preparação";
  version: string | null;
};

const officialInstallerUrl = "/downloads/nexactcad/windows";

export const nexactCadDownload = {
  architecture: "x64",
  artifacts: [
    {
      fileName: "NexactCAD-Beta-Setup-0.3.0-build64-x64.exe",
      href: "/downloads/nexactcad/windows",
      label: "Setup EXE",
      recommended: true,
      sha256:
        "6B2037795B4D9BA5616EEE933DE2769A704B6DCC7EB08B38DF0B5779EA6FB3CD",
      size: "99,27 MiB",
    },
    {
      fileName: "NexactCAD-Beta-Setup-0.3.0-build64-x64.msi",
      href: "https://github.com/gmfmastergiovani-ai/nexact-releases/releases/download/nexactcad-v0.3.0-beta-build64/NexactCAD-Beta-Setup-0.3.0-build64-x64.msi",
      label: "Setup MSI",
      recommended: false,
      sha256:
        "C15985D6DB791D23A230EBDB7C91C777FE9BAF574907E363256C3FB4A91BE387",
      size: "111,70 MiB",
    },
    {
      fileName: "NexactCAD-Beta-Portable-0.3.0-build64-x64.exe",
      href: "https://github.com/gmfmastergiovani-ai/nexact-releases/releases/download/nexactcad-v0.3.0-beta-build64/NexactCAD-Beta-Portable-0.3.0-build64-x64.exe",
      label: "Portable EXE",
      recommended: false,
      sha256:
        "D53044D30436B94776DB743CF1422E2486047348E8B5EEFE57B88E180840AE38",
      size: "98,92 MiB",
    },
    {
      fileName: "NexactCAD-Beta-Portable-0.3.0-build64-x64.zip",
      href: "https://github.com/gmfmastergiovani-ai/nexact-releases/releases/download/nexactcad-v0.3.0-beta-build64/NexactCAD-Beta-Portable-0.3.0-build64-x64.zip",
      label: "Portable ZIP",
      recommended: false,
      sha256:
        "6D8CFFD8D22D072F81706005506396C0385EF9E55B52E52D9750148D7E0A4154",
      size: "98,74 MiB",
    },
  ],
  betaNotice:
    "Esta é uma versão Beta destinada a testes. Salve cópias de segurança dos seus arquivos e envie qualquer comportamento inesperado pelo canal oficial de feedback.",
  build: "64",
  downloadHistoryHref: "/downloads/nexactcad#historico-downloads",
  downloadStats: {
    fallbackTotal: 0,
    githubOwner: "gmfmastergiovani-ai",
    githubRepo: "nexact-releases",
    installerExtensions: [".exe", ".msi", ".zip"],
    tag: "nexactcad-v0.3.0-beta-build64",
  },
  changelog: [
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
  fileName: "NexactCAD-Beta-Setup-0.3.0-build64-x64.exe",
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
  sha256: "6B2037795B4D9BA5616EEE933DE2769A704B6DCC7EB08B38DF0B5779EA6FB3CD",
  signatureNotice:
    "Este Build 64 é distribuído sem assinatura digital conforme a política temporária desta Beta. O Windows pode exibir um alerta do SmartScreen. O Update Center informa a versão e abre somente este download oficial; a instalação permanece manual.",
  size: "99,27 MiB",
  version: "0.3.0 Beta",
} as const;

export const downloadProducts: readonly DownloadProduct[] = [
  {
    description:
      "Software desktop de desenho técnico 2D, disponível para testes no canal oficial Beta.",
    name: "NexactCAD",
    href: "/downloads/nexactcad",
    status: "🟢 Teste Beta",
    version: nexactCadDownload.version,
  },
  {
    name: vectorizerDownload.name,
    displayName: vectorizerDownload.displayName,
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
