export const landingContent = {
  hero: {
    eyebrow: "NexactCAD Beta já disponível",
    title: "Projetos técnicos com a precisão que o trabalho exige.",
    description:
      "Conheça o NexactCAD, o software desktop da NEXACT para desenho técnico, agora em Beta. Baixe a versão atual, participe dos testes e ajude a construir uma ferramenta cada vez mais sólida.",
    primaryAction: {
      href: "/downloads/nexactcad",
      label: "Download do NexactCAD",
    },
    secondaryAction: { href: "#nexactcad", label: "Conhecer o NexactCAD" },
  },
  differentiators: [
    {
      icon: "shield",
      title: "Segurança por padrão",
      description:
        "Produtos desenhados com responsabilidade, previsibilidade e proteção desde a concepção.",
    },
    {
      icon: "layers",
      title: "Escala sem complexidade",
      description:
        "Uma arquitetura modular para novos aplicativos, equipes, segmentos e fluxos de trabalho.",
    },
    {
      icon: "spark",
      title: "Fácil de usar",
      description:
        "Interfaces claras, acessíveis e pensadas para adoção rápida por equipes reais.",
    },
    {
      icon: "bolt",
      title: "Mais produtividade",
      description:
        "Menos dispersão, menos retrabalho e mais tempo para decisões importantes.",
    },
    {
      icon: "message",
      title: "Suporte próximo",
      description:
        "Escuta ativa, comunicação transparente e evolução orientada pelo contexto do cliente.",
    },
    {
      icon: "refresh",
      title: "Evolução contínua",
      description:
        "Um ecossistema vivo, aprimorado com feedback, métricas e necessidades operacionais.",
    },
  ],
  products: [
    {
      accent: "blue",
      href: "#nexactcad",
      icon: "ruler",
      title: "NexactCAD",
      description:
        "Software desktop para desenho técnico, em validação pública com a comunidade NEXACT.",
      status: "BETA",
      tag: "Desktop",
    },
    {
      accent: "cyan",
      href: "/produtos",
      icon: "layers",
      title: "NexactCAD Mobile",
      description:
        "Experiência móvel complementar ao NexactCAD, atualmente em construção.",
      status: "EM DESENVOLVIMENTO",
      tag: "Mobile",
    },
    {
      accent: "blue",
      href: "/produtos/agenda-facil",
      icon: "message",
      title: "Agenda Fácil",
      description:
        "Organize compromissos, prazos e lembretes em uma agenda simples para pessoas e equipes.",
      status: "TESTE FECHADO",
      tag: "Fácil Life",
    },
    {
      accent: "cyan",
      href: "/produtos/rotina-facil",
      icon: "refresh",
      title: "Rotina Fácil",
      description:
        "Transforme atividades recorrentes em rotinas digitais claras, consistentes e acompanháveis.",
      status: "DISPONÍVEL",
      tag: "Fácil Life",
    },
    {
      accent: "green",
      href: "/produtos/checklist-facil",
      icon: "check",
      title: "Checklist Fácil",
      description:
        "Padronize verificações, reduza falhas e registre execuções críticas com rastreabilidade.",
      status: "DISPONÍVEL",
      tag: "Fácil Pro",
    },
    {
      accent: "blue",
      href: "/produtos/inventario-facil",
      icon: "layers",
      title: "Inventário Fácil",
      description:
        "Controle itens, ativos e materiais em uma base visual preparada para inventários confiáveis.",
      status: "PREVIEW",
      tag: "Fácil Pro",
    },
    {
      accent: "cyan",
      href: "/produtos/obras-facil",
      icon: "ruler",
      title: "Obras Fácil",
      description:
        "Acompanhe obras, etapas e registros de campo em uma experiência leve e objetiva.",
      status: "PLANEJADO",
      tag: "Fácil Pro",
    },
    {
      accent: "green",
      href: "/produtos/financeiro-facil",
      icon: "chart",
      title: "Financeiro Fácil",
      description:
        "Organize entradas, saídas e visão financeira básica para operações em crescimento.",
      status: "PLANEJADO",
      tag: "Fácil Pro",
    },
  ],
  steps: [
    {
      number: "01",
      title: "Conheça",
      description:
        "Entenda a proposta do NexactCAD, o estágio Beta e os recursos disponíveis nesta versão.",
    },
    {
      number: "02",
      title: "Baixe",
      description:
        "Acesse o canal oficial da NEXACT e obtenha o instalador indicado para seu computador.",
    },
    {
      number: "03",
      title: "Experimente",
      description:
        "Use o NexactCAD em seus fluxos de desenho técnico e avalie a experiência da versão Beta.",
    },
    {
      number: "04",
      title: "Colabore",
      description:
        "Envie feedback com contexto para ajudar a equipe a priorizar correções e melhorias.",
    },
  ],
  before: [
    "Ferramentas complexas para tarefas técnicas cotidianas",
    "Fluxos de desenho pouco objetivos",
    "Dificuldade para registrar sugestões durante os testes",
    "Downloads obtidos fora de um canal oficial",
  ],
  after: [
    "Experiência de desenho técnico clara e focada",
    "Versão e status apresentados com transparência",
    "Canal direto para contribuir com o Beta",
    "Distribuição centralizada no portal oficial NEXACT",
  ],
  metrics: [
    { label: "Produto em destaque", value: "NexactCAD" },
    { label: "Canal atual", value: "Beta" },
    { label: "Plataforma", value: "Windows" },
    { label: "Evolução", value: "Com feedback" },
  ],
} as const;

export type LandingIconName =
  | (typeof landingContent.differentiators)[number]["icon"]
  | (typeof landingContent.products)[number]["icon"]
  | "search";
