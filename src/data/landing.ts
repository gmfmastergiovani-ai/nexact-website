export const landingContent = {
  hero: {
    eyebrow: "Software inteligente para operações reais",
    title: "Tecnologia inteligente para resultados reais.",
    description:
      "A NEXACT desenvolve aplicativos inteligentes para produtividade, engenharia, inspeções, gestão e automação de processos — com simplicidade, segurança e foco em resultado.",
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
      icon: "check",
      title: "Checklist",
      description:
        "Padronize execuções, reduza falhas e acompanhe cada etapa com rastreabilidade.",
      tag: "Organização",
    },
    {
      accent: "cyan",
      icon: "search",
      title: "Inspeções",
      description:
        "Registre evidências, acompanhe não conformidades e mantenha histórico confiável.",
      tag: "Rastreabilidade",
    },
    {
      accent: "green",
      icon: "bolt",
      title: "Produtividade",
      description:
        "Transforme rotinas repetitivas em fluxos mais inteligentes, rápidos e mensuráveis.",
      tag: "Eficiência",
    },
    {
      accent: "blue",
      icon: "chart",
      title: "Gestão",
      description:
        "Conecte dados, responsáveis e indicadores em uma visão operacional clara.",
      tag: "Controle",
    },
    {
      accent: "cyan",
      icon: "ruler",
      title: "Engenharia",
      description:
        "Leve precisão técnica, documentação e acompanhamento para cada projeto.",
      tag: "Precisão",
    },
  ],
  steps: [
    {
      number: "01",
      title: "Escolha",
      description:
        "Identifique o aplicativo ideal para o processo que precisa evoluir.",
    },
    {
      number: "02",
      title: "Configure",
      description: "Ajuste etapas, responsáveis e padrões de execução.",
    },
    {
      number: "03",
      title: "Utilize",
      description: "Use uma interface simples, segura e pronta para adoção.",
    },
    {
      number: "04",
      title: "Evolua",
      description:
        "Acompanhe ganhos, aprenda com dados e melhore continuamente.",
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
    { label: "Aplicativos", value: "6+" },
    { label: "Segmentos", value: "7" },
    { label: "Atualizações", value: "Contínuas" },
    { label: "Feedbacks", value: "Abertos" },
  ],
} as const;

export type LandingIconName =
  | (typeof landingContent.differentiators)[number]["icon"]
  | (typeof landingContent.products)[number]["icon"];
