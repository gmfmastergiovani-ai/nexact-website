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
      fileName: "NexactCAD-Pro-Early-Access-Setup-0.4.0-build71-x64.exe",
      href: "/downloads/nexactcad/windows",
      label: "Setup EXE",
      recommended: true,
      sha256:
        "1A28ABB871099D6A70FF73DCDA6C3F1FD54E9C6D57D89A53CFC1DCD8EA9042B5",
      size: "99,63 MiB",
    },
    {
      fileName: "NexactCAD-Pro-Early-Access-Setup-0.4.0-build71-x64.msi",
      href: "https://github.com/gmfmastergiovani-ai/nexact-releases/releases/download/nexactcad-v0.4.0-early-access-build71/NexactCAD-Pro-Early-Access-Setup-0.4.0-build71-x64.msi",
      label: "Setup MSI",
      recommended: false,
      sha256:
        "2D95AF16AA7927BA5FF6BAE5039665B21F158A7CD69329E28737EC9CF9699F93",
      size: "111,94 MiB",
    },
    {
      fileName: "NexactCAD-Pro-Early-Access-Portable-0.4.0-build71-x64.exe",
      href: "https://github.com/gmfmastergiovani-ai/nexact-releases/releases/download/nexactcad-v0.4.0-early-access-build71/NexactCAD-Pro-Early-Access-Portable-0.4.0-build71-x64.exe",
      label: "Portable EXE",
      recommended: false,
      sha256:
        "D5A51619E7CF1CA7A9E3C618480D93EAB20E2FE9E6FF830B19F6C14713120104",
      size: "99,29 MiB",
    },
    {
      fileName: "NexactCAD-Pro-Early-Access-Portable-0.4.0-build71-x64.zip",
      href: "https://github.com/gmfmastergiovani-ai/nexact-releases/releases/download/nexactcad-v0.4.0-early-access-build71/NexactCAD-Pro-Early-Access-Portable-0.4.0-build71-x64.zip",
      label: "Portable ZIP",
      recommended: false,
      sha256:
        "CF5B01372C6645912A7E6CE502B4C7D33C7D601094053DE056304C93D34802F7",
      size: "99,10 MiB",
    },
  ],
  betaNotice:
    "Esta é uma versão Early Access destinada a avaliação profissional. Pode conter limitações, não é uma versão final e exige cópias de segurança dos seus arquivos.",
  build: "71",
  downloadHistoryHref: "/downloads/nexactcad#historico-downloads",
  downloadStats: {
    fallbackTotal: 0,
    githubOwner: "gmfmastergiovani-ai",
    githubRepo: "nexact-releases",
    installerExtensions: [".exe", ".msi", ".zip"],
    tag: "nexactcad-v0.4.0-early-access-build71",
  },
  changelog: [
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
  fileName: "NexactCAD-Pro-Early-Access-Setup-0.4.0-build71-x64.exe",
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
  publishedAt: "31 de agosto de 2026",
  sha256: "1A28ABB871099D6A70FF73DCDA6C3F1FD54E9C6D57D89A53CFC1DCD8EA9042B5",
  signatureNotice:
    "Este Build 71 é distribuído sem assinatura digital conforme a política transitória do PRO Early Access 0.4.x. O Windows pode exibir SmartScreen. Confira o SHA-256; a instalação é manual e o feed Early Access permanece desabilitado.",
  size: "99,63 MiB",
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
