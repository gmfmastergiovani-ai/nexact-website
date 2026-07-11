export const blogPosts = [
  {
    slug: "processos-digitais-mais-simples",
    category: "Produtividade",
    title:
      "Como transformar processos complexos em rotinas digitais mais simples",
    excerpt:
      "Princípios práticos para reduzir atrito, aumentar a visibilidade e melhorar a execução operacional.",
    date: "2 de julho de 2026",
    readingTime: "6 min de leitura",
  },
  {
    slug: "checklists-que-geram-confianca",
    category: "Operações",
    title: "Checklists que geram confiança, não apenas tarefas concluídas",
    excerpt:
      "O que diferencia uma lista comum de um processo realmente rastreável e útil para decisões.",
    date: "Em breve",
    readingTime: "5 min de leitura",
  },
  {
    slug: "seguranca-desde-a-concepcao",
    category: "Tecnologia",
    title: "Segurança desde a concepção: a base invisível de bons produtos",
    excerpt:
      "Por que proteção, privacidade e clareza precisam nascer junto com cada funcionalidade.",
    date: "Em breve",
    readingTime: "7 min de leitura",
  },
] as const;

export function findBlogPost(slug: string) {
  return blogPosts.find((post) => post.slug === slug);
}
