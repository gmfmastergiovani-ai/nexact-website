import type { LandingIconName } from "@/data/landing";

export const companyProfile = {
  name: "NEXACT",
  version: "Site v0.4.0",
  email: "contato@nexact.com.br",
  phone: "Atendimento digital · telefone em breve",
  location: "Brasil · operação remota e atendimento nacional",
  description:
    "Empresa de tecnologia especializada no Ecossistema Fácil: aplicativos inteligentes para agenda, rotina, checklists, inventário, obras, gestão financeira e serviços conectados.",
  positioning:
    "Criamos produtos digitais que organizam rotinas, reduzem falhas e conectam aplicativos individuais, pacotes e serviços em uma experiência simples, segura e mensurável.",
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
    title: "Agenda e rotina",
    description:
      "Agenda Fácil e Rotina Fácil formam o pacote Fácil Life para organizar compromissos, hábitos, recorrências e execução diária.",
    benefits: [
      "Compromissos mais claros",
      "Rotinas recorrentes acompanháveis",
      "Menos esquecimentos no dia a dia",
    ],
    examples: [
      "Planejamento pessoal e profissional",
      "Rotinas administrativas",
      "Acompanhamento de prazos e lembretes",
    ],
  },
  {
    icon: "check",
    title: "Checklists",
    description:
      "Checklist Fácil padroniza verificações, protocolos e etapas críticas para aumentar qualidade e rastreabilidade.",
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
    title: "Inventário",
    description:
      "Inventário Fácil prepara empresas para controlar itens, ativos e materiais em uma base digital simples.",
    benefits: [
      "Itens e ativos organizados",
      "Conferências mais confiáveis",
      "Histórico preparado para evolução",
    ],
    examples: [
      "Controle de equipamentos",
      "Inventário de materiais",
      "Conferência operacional",
    ],
  },
  {
    icon: "ruler",
    title: "Obras",
    description:
      "Obras Fácil organiza etapas, ocorrências e registros de campo para operações de construção civil.",
    benefits: [
      "Acompanhamento por etapa",
      "Menos perda de informação em campo",
      "Base para relatórios futuros",
    ],
    examples: [
      "Frentes de serviço",
      "Registros de obra",
      "Pendências técnicas",
    ],
  },
  {
    icon: "chart",
    title: "Financeiro",
    description:
      "Financeiro Fácil organiza entradas, saídas e visão básica de controle para profissionais e pequenas empresas.",
    benefits: [
      "Movimentações centralizadas",
      "Categorias financeiras claras",
      "Mais previsibilidade para decisões",
    ],
    examples: [
      "Controle de caixa",
      "Registro de despesas",
      "Resumo financeiro operacional",
    ],
  },
  {
    icon: "refresh",
    title: "Fácil One",
    description:
      "Serviço central do ecossistema, responsável por NEXACT ID, sincronização em nuvem, backup, compartilhamento e licenciamento.",
    benefits: [
      "Conta única para o ecossistema",
      "Sincronização e backup preparados",
      "Preferências e histórico conectados",
    ],
    examples: [
      "NEXACT ID",
      "Licenciamento e preferências",
      "Compartilhamento e histórico",
    ],
  },
  {
    icon: "layers",
    title: "IA compartilhada",
    description:
      "Camada planejada para ampliar o Fácil One com recursos inteligentes compartilhados entre aplicativos.",
    benefits: [
      "Apoio inteligente entre aplicativos",
      "Experiências mais assistivas",
      "Base preparada para automações futuras",
    ],
    examples: [
      "Sugestões contextuais",
      "Resumo de dados do ecossistema",
      "Preferências inteligentes",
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
      "O catálogo público apresenta os seis aplicativos oficiais do Ecossistema Fácil e o estágio de cada produto: Disponível, Beta, Em breve, Preview ou Planejado.",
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
