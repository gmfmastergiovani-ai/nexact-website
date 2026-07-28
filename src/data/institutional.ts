import type { LandingIconName } from "@/data/landing";

export const companyProfile = {
  name: "NEXACT",
  version: "Site v0.4.0",
  email: "contato@nexact.com.br",
  phone: "Atendimento digital · telefone em breve",
  location: "Brasil · operação remota e atendimento nacional",
  description:
    "Empresa de tecnologia especializada em aplicativos inteligentes para produtividade, engenharia, inspeções, gestão e automação de processos.",
  positioning:
    "Criamos produtos digitais que organizam rotinas, reduzem falhas e transformam processos operacionais em fluxos claros, seguros e mensuráveis.",
} as const;

export const socialLinks = [
  { href: "#", label: "LinkedIn", status: "em breve" },
  { href: "#", label: "Instagram", status: "em breve" },
  { href: "#", label: "YouTube", status: "em breve" },
] as const;

export const aboutCommitments = [
  {
    icon: "spark",
    title: "Inovação aplicável",
    description:
      "A NEXACT não busca tecnologia pela tecnologia. Cada recurso nasce para resolver uma fricção concreta, acelerar decisões e tornar o trabalho mais inteligente.",
  },
  {
    icon: "shield",
    title: "Segurança como fundamento",
    description:
      "Privacidade, responsabilidade e previsibilidade fazem parte da arquitetura desde o início, para que o produto inspire confiança em ambientes reais.",
  },
  {
    icon: "refresh",
    title: "Evolução contínua",
    description:
      "Produtos vivos precisam aprender com uso, feedback e evidências. Por isso, a plataforma é preparada para ciclos consistentes de melhoria.",
  },
] satisfies Array<{
  description: string;
  icon: LandingIconName;
  title: string;
}>;

export const solutionSegments = [
  {
    icon: "bolt",
    title: "Produtividade",
    description:
      "Aplicativos para organizar prioridades, reduzir tarefas repetitivas e dar ritmo a equipes que precisam executar melhor todos os dias.",
    benefits: [
      "Priorização mais clara",
      "Menos retrabalho operacional",
      "Rotinas acompanháveis",
    ],
    examples: [
      "Gestão de tarefas recorrentes",
      "Planejamento de atividades",
      "Acompanhamento de pendências",
    ],
  },
  {
    icon: "check",
    title: "Checklists",
    description:
      "Padronização digital para processos que exigem consistência, qualidade e evidência de execução.",
    benefits: [
      "Execução mais uniforme",
      "Redução de falhas",
      "Histórico organizado",
    ],
    examples: [
      "Rotinas de qualidade",
      "Listas de verificação técnica",
      "Protocolos operacionais",
    ],
  },
  {
    icon: "search",
    title: "Inspeções",
    description:
      "Fluxos para registrar informações, evidências e não conformidades com rastreabilidade e clareza.",
    benefits: [
      "Coleta estruturada",
      "Evidências centralizadas",
      "Visibilidade de campo",
    ],
    examples: [
      "Inspeções prediais",
      "Auditorias operacionais",
      "Vistorias com registro digital",
    ],
  },
  {
    icon: "ruler",
    title: "Engenharia",
    description:
      "Ferramentas para apoiar documentação, acompanhamento técnico e controle de etapas em projetos complexos.",
    benefits: [
      "Precisão documental",
      "Acompanhamento por etapa",
      "Menos perda de informação",
    ],
    examples: [
      "Relatórios técnicos",
      "Controle de projetos",
      "Registros de obra e campo",
    ],
  },
  {
    icon: "chart",
    title: "Gestão",
    description:
      "Visões organizadas para conectar responsáveis, prazos, indicadores e decisões em uma operação mais transparente.",
    benefits: [
      "Responsabilidades claras",
      "Dados acionáveis",
      "Melhor governança operacional",
    ],
    examples: [
      "Painéis de acompanhamento",
      "Gestão de processos",
      "Controle de execução",
    ],
  },
  {
    icon: "refresh",
    title: "Automação",
    description:
      "Automatização gradual de etapas manuais para liberar tempo, reduzir riscos e tornar fluxos mais previsíveis.",
    benefits: [
      "Menos tarefas manuais",
      "Processos mais rápidos",
      "Escalabilidade com controle",
    ],
    examples: [
      "Lembretes inteligentes",
      "Fluxos de aprovação",
      "Padronização de rotinas",
    ],
  },
  {
    icon: "layers",
    title: "Inteligência Artificial",
    description:
      "Base preparada para recursos inteligentes que ajudem equipes a interpretar informações, sugerir caminhos e acelerar análises.",
    benefits: [
      "Apoio à decisão",
      "Leitura de padrões",
      "Experiências mais assistivas",
    ],
    examples: [
      "Sugestões contextuais",
      "Classificação de registros",
      "Resumo de informações operacionais",
    ],
  },
] satisfies Array<{
  benefits: readonly string[];
  description: string;
  examples: readonly string[];
  icon: LandingIconName;
  title: string;
}>;

export const contactFaqs = [
  {
    question: "A NEXACT já possui produtos disponíveis?",
    answer:
      "O catálogo público apresenta a base dos aplicativos e o estágio de cada produto. Alguns módulos estão disponíveis, outros seguem em beta ou preparação.",
  },
  {
    question: "O formulário envia dados nesta versão?",
    answer:
      "Ainda não. A interface está pronta para integração futura, mas nesta etapa nenhum dado é transmitido.",
  },
  {
    question: "Posso sugerir uma necessidade para a plataforma?",
    answer:
      "Sim. A NEXACT foi pensada para evoluir com feedback real de empresas e profissionais.",
  },
] as const;
