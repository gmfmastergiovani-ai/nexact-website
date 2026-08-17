const nmcApplicationOrigin =
  "https://nexact-marketing-center.giovani-mf.chatgpt.site";

export const nmcApplicationUrl = new URL("/", nmcApplicationOrigin).toString();

export const marketingCenterCtas = {
  internal: "#proposta",
  application: nmcApplicationUrl,
  contact: "/contato",
} as const;

export const commercialPreviewCapabilities = [
  {
    title: "Explore e configure",
    description:
      "Navegue por Marca, Biblioteca, conteúdo, Campaigns, Calendário e Plano e Uso com dados sintéticos.",
  },
  {
    title: "Crie e edite",
    description:
      "Salve rascunhos de conteúdo, campanhas, funis, automações, respostas e cenários dentro da organização de Preview.",
  },
  {
    title: "Simule com segurança",
    description:
      "Execute DRY_RUN, analise métricas e investigue Findings e Evidence sem provocar efeitos externos.",
  },
] as const;

export const marketingCenterCapabilities = [
  {
    title: "Criar",
    description:
      "Conteúdo, criativos e assistência de IA contextualizada pela marca.",
  },
  {
    title: "Publicar",
    description:
      "Planejamento editorial e publicação conforme as integrações disponíveis.",
  },
  {
    title: "Campanhas",
    description:
      "Campaigns, Funnels, Landing Pages, Leads e E-mail no mesmo contexto.",
  },
  {
    title: "Automatizar",
    description:
      "Triggers, Conditions, WAIT e Actions governadas e rastreáveis.",
  },
  {
    title: "Relacionar",
    description:
      "Social Inbox, Conversations, responsáveis, notas e respostas.",
  },
  {
    title: "Medir",
    description: "Analytics, KPIs e Performance com métricas consistentes.",
  },
  {
    title: "Compreender",
    description:
      "Marketing Intelligence com Evidence, Findings e contexto operacional.",
  },
  {
    title: "Decidir",
    description:
      "Strategy Assistant e Scenario Planning para apoiar decisões humanas.",
  },
] as const;

export const marketingCenterJourney = [
  "Criar",
  "Publicar",
  "Campanhas",
  "Capturar",
  "Automatizar",
  "Relacionar",
  "Medir",
  "Compreender",
  "Decidir",
] as const;

export const marketingCenterFaqs = [
  {
    question: "O NMC já está disponível?",
    answer:
      "O NEXACT Marketing Center está em Commercial Preview para demonstrações e usuários autorizados.",
  },
  {
    question: "Posso contratar agora?",
    answer:
      "Planos e condições comerciais estão em definição para o piloto. Esta página não representa uma oferta de contratação imediata.",
  },
  {
    question: "O NMC publica em todas as redes?",
    answer:
      "As capacidades dependem das integrações, permissões e APIs disponíveis em cada canal.",
  },
  {
    question: "A IA toma decisões automaticamente?",
    answer:
      "Não. As capacidades atuais priorizam assistência, governança, evidências e decisão humana.",
  },
  {
    question: "Posso testar?",
    answer:
      "O acesso à Commercial Preview é controlado nesta etapa e segue a política normal de autenticação do NMC.",
  },
] as const;

export const fragmentedTools = [
  "Conteúdo",
  "Redes sociais",
  "Calendário",
  "E-mail",
  "Campanhas",
  "Mensagens",
  "IA",
  "Analytics",
  "Automações",
] as const;

export const campaignWorkspaceItems = [
  "Conteúdo",
  "Publicações",
  "Funnel",
  "Landing Page",
  "Leads",
  "E-mail",
  "Performance",
] as const;
