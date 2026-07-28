export const landingContent = {
  hero: {
    eyebrow: "Software inteligente para operações reais",
    title: "Tecnologia inteligente para resultados reais.",
    description:
      "A NEXACT desenvolve o Ecossistema Fácil: aplicativos inteligentes para agenda, rotina, checklists, inventário, obras e gestão financeira, conectados pelo serviço Fácil One.",
    primaryAction: { href: "/produtos", label: "Conheça nossos produtos" },
    secondaryAction: { href: "/contato", label: "Entrar em contato" },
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
      icon: "message",
      title: "Agenda Fácil",
      description:
        "Organize compromissos, prazos e lembretes em uma agenda simples para pessoas e equipes.",
      tag: "Fácil Life",
    },
    {
      accent: "cyan",
      icon: "refresh",
      title: "Rotina Fácil",
      description:
        "Transforme atividades recorrentes em rotinas digitais claras, consistentes e acompanháveis.",
      tag: "Fácil Life",
    },
    {
      accent: "green",
      icon: "check",
      title: "Checklist Fácil",
      description:
        "Padronize verificações, reduza falhas e registre execuções críticas com rastreabilidade.",
      tag: "Fácil Pro",
    },
    {
      accent: "blue",
      icon: "layers",
      title: "Inventário Fácil",
      description:
        "Controle itens, ativos e materiais em uma base visual preparada para inventários confiáveis.",
      tag: "Fácil Pro",
    },
    {
      accent: "cyan",
      icon: "ruler",
      title: "Obras Fácil",
      description:
        "Acompanhe obras, etapas e registros de campo em uma experiência leve e objetiva.",
      tag: "Fácil Pro",
    },
    {
      accent: "green",
      icon: "chart",
      title: "Financeiro Fácil",
      description:
        "Organize entradas, saídas e visão financeira básica para operações em crescimento.",
      tag: "Fácil Pro",
    },
  ],
  steps: [
    {
      number: "01",
      title: "Escolha",
      description:
        "Escolha um aplicativo individual, um pacote ou um plano do Ecossistema Fácil.",
    },
    {
      number: "02",
      title: "Configure",
      description:
        "Ative sua conta NEXACT ID e prepare preferências, dados e sincronização.",
    },
    {
      number: "03",
      title: "Utilize",
      description:
        "Use Agenda, Rotina, Checklist, Inventário, Obras ou Financeiro conforme sua operação.",
    },
    {
      number: "04",
      title: "Evolua",
      description:
        "Evolua com Fácil One, nuvem, histórico, backup e inteligência compartilhada.",
    },
  ],
  before: [
    "Processos dispersos em papel e planilhas",
    "Informações difíceis de localizar",
    "Retrabalho e execução inconsistente",
    "Pouca visibilidade sobre resultados",
  ],
  after: [
    "Fluxos digitais organizados em um só lugar",
    "Histórico seguro e fácil de consultar",
    "Rotinas padronizadas e mais eficientes",
    "Decisões orientadas por dados confiáveis",
  ],
  metrics: [
    { label: "Aplicativos", value: "6" },
    { label: "Pacotes", value: "2" },
    { label: "Ecossistemas", value: "3" },
    { label: "Serviço", value: "Fácil One" },
  ],
} as const;

export type LandingIconName =
  | (typeof landingContent.differentiators)[number]["icon"]
  | (typeof landingContent.products)[number]["icon"]
  | "search";
