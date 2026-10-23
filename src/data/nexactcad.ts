export const nexactCadProduct = {
  slogan: "CAD profissional com Workspace 3D Early Access.",
  audience:
    "Profissionais, estudantes e equipes que produzem desenhos técnicos 2D e visualizam modelos espaciais compatíveis no Windows.",
  differentiators: [
    "Interface autoral focada em fluidez e leitura do desenho",
    "Comandos familiares para uma curva de aprendizado objetiva",
    "Formato DNX com salvamento automático e recuperação local",
    "Evolução transparente, orientada pelo uso no Early Access",
  ],
  philosophy:
    "Construir uma base CAD confiável em ciclos curtos: entregar o que já funciona, medir o uso real e aprimorar precisão, estabilidade e interoperabilidade com a comunidade.",
  featureGroups: [
    {
      title: "Desenho 2D",
      description:
        "Linhas, polilinhas, círculos, arcos, retângulos, elipses, polígonos, pontos, linhas infinitas, raios e cotas alinhadas.",
    },
    {
      title: "Edição e organização",
      description:
        "Mover, copiar, excluir, rotacionar, escalar, espelhar, offset, trim, extend, break, join, chamfer, fillet, stretch e camadas.",
    },
    {
      title: "Precisão",
      description:
        "OSNAP, OTRACK, modo polar, ortogonal, coordenadas absolutas, relativas e polares, seleção e grips.",
    },
    {
      title: "Arquivos e saída",
      description:
        "Formato DNX, intercâmbio DXF, abertura/exportação DWG no perfil homologado, AUDIT, PURGE e exportação PDF e raster.",
    },
    {
      title: "Architecture Early Access",
      description:
        "Walls, Doors, Windows, Rooms, Columns, Floors, Ceilings, Stairs, Ramps, Roofs, Sections, Elevations, Schedules, Styles e Templates com documentação associativa.",
    },
    {
      title: "Topography/Terrain Early Access",
      description:
        "Importação e organização de pontos, códigos, superfícies TIN, breaklines, boundaries, contornos, perfis, comparação de superfícies, traverse e nivelamento.",
    },
    {
      title: "Workspace 3D Early Access",
      description:
        "Visualização espacial de modelos compatíveis, Orbit/Pan/Zoom, vistas padrão, seleção e picking, inferências espaciais, Wireframe, Hidden Line, Shaded e Shaded + Edges.",
    },
    {
      title: "Inspeção espacial",
      description:
        "Hide, Isolate, Transparency, Section Plane e Section Box, com integração Architecture disponível conforme módulo e capability.",
    },
  ],
  gallery: [
    {
      alt: "Ambiente principal do NexactCAD com grade, comandos e painel de propriedades",
      caption: "Tela principal",
      description: "Workspace 2D com grade, linha de comando e propriedades.",
      height: 810,
      src: "/assets/apps/nexactcad/screenshots/nexactcad-workspace.png",
      width: 1427,
    },
    {
      alt: "Desenho técnico no NexactCAD com linhas, círculo, elipse, polígono e cota",
      caption: "Ambiente de desenho",
      description: "Entidades 2D, estilos de linha e cotas no canvas técnico.",
      height: 810,
      src: "/assets/apps/nexactcad/screenshots/nexactcad-drawing-tools.jpg",
      width: 1427,
    },
    {
      alt: "Janela de configuração Object Snap do NexactCAD com sete modos de precisão",
      caption: "Precisão geométrica",
      description: "Configuração visual dos modos de captura de objetos.",
      height: 1022,
      src: "/assets/apps/nexactcad/screenshots/nexactcad-object-snap.png",
      width: 1803,
    },
    {
      alt: "NexactCAD após exportar o desenho para imagem e PDF",
      caption: "Exportação",
      description: "Fluxo homologado de exportação para imagem e PDF.",
      height: 810,
      src: "/assets/apps/nexactcad/screenshots/nexactcad-export-workflow.jpg",
      width: 1427,
    },
  ],
  faqs: [
    {
      question: "O que é o NexactCAD?",
      answer:
        "É um software desktop autoral da NEXACT para criação, edição e intercâmbio de desenhos técnicos 2D, com um Workspace 3D Early Access para modelos compatíveis.",
    },
    {
      question: "Quem pode utilizar?",
      answer:
        "O Early Access é indicado a profissionais, estudantes e equipes que trabalham com desenho técnico e aceitam avaliar uma versão em evolução.",
    },
    {
      question: "O software é gratuito?",
      answer:
        "O Build 82 preserva os modos Free e PRO e reúne Architecture e Topography/Terrain no catálogo Early Access, além do Workspace 3D e da interoperabilidade DWG homologada. Os recursos protegidos dependem do entitlement correspondente.",
    },
    {
      question: "Como funciona o PRO Early Access pago?",
      answer:
        "A oferta inicial prevê mensalidade de R$ 49,90 ou anuidade de R$ 499,00, sem trial. Enquanto não há checkout automático, a solicitação e a ativação são conferidas manualmente pela NEXACT.",
    },
    {
      question: "Como enviar sugestões?",
      answer:
        "Use a Central de Feedback da NEXACT e inclua o máximo de contexto possível sobre seu fluxo, resultado esperado e comportamento observado.",
    },
    {
      question: "Como participar do Early Access?",
      answer:
        "Baixe o instalador oficial pela Central de Downloads, confira os requisitos e envie suas experiências pelo canal de feedback.",
    },
  ],
} as const;

export const nexactCadPaidEarlyAccess = {
  name: "NexCAD PRO Early Access",
  status: "published-manual-activation" as const,
  cta: {
    href: "mailto:contato@nexact.com.br?subject=Quero%20assinar%20o%20NexCAD%20PRO%20Early%20Access",
    label: "Quero assinar o PRO Early Access",
  },
  offers: [
    {
      id: "NEXCAD_PRO_EARLY_ACCESS_MONTHLY_V1",
      label: "Mensal",
      price: "R$ 49,90",
      period: "por mês",
    },
    {
      id: "NEXCAD_PRO_EARLY_ACCESS_ANNUAL_V1",
      label: "Anual",
      price: "R$ 499,00",
      period: "por ano",
    },
  ],
  capabilities: [
    "Hachuras profissionais",
    "TEXT e MTEXT",
    "Blocos e atributos",
    "Cotas e estilos de cota",
    "Leaders e multileaders",
    "Properties profissional",
    "Paper Space, layouts e viewports",
    "Plotagem profissional",
  ],
  disclosures: [
    "Early Access para Windows Desktop x64",
    "Software ainda sem assinatura digital; o Windows pode exibir SmartScreen",
    "Atualizações manuais e controladas nesta fase",
    "Cancelamento preserva o acesso até o fim do período pago; refund confirmado revoga o entitlement sem apagar o trabalho",
    "Suporte pelo canal oficial contato@nexact.com.br",
  ],
} as const;
