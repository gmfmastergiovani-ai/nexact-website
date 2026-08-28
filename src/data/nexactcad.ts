export const nexactCadProduct = {
  slogan: "CAD 2D profissional, direto ao ponto.",
  audience:
    "Profissionais, estudantes e equipes que produzem ou revisam desenhos técnicos 2D no Windows.",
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
        "Formato DNX, Nexact Converter DNX ⇄ DXF, Compatibility Bridge DWG assistido, AUDIT, PURGE e exportação PDF e raster.",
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
        "É um software desktop autoral da NEXACT para criação, edição e intercâmbio de desenhos técnicos 2D.",
    },
    {
      question: "Quem pode utilizar?",
      answer:
        "O Early Access é indicado a profissionais, estudantes e equipes que trabalham com desenho técnico e aceitam avaliar uma versão em evolução.",
    },
    {
      question: "O software é gratuito?",
      answer:
        "O Early Access 0.4 pode ser baixado sem custo para avaliação. Condições comerciais futuras serão comunicadas oficialmente pela NEXACT.",
    },
    {
      question: "Existe versão Premium?",
      answer:
        "Ainda não há um plano Premium anunciado. A prioridade atual é validar a experiência e a estabilidade do Early Access.",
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
