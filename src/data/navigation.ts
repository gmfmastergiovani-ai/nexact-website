export type NavigationItem = {
  href: string;
  label: string;
};

export type NavigationGroup = {
  items: readonly NavigationItem[];
  label: string;
};

export const mainNavigation: readonly NavigationItem[] = [
  { href: "/", label: "Home" },
  { href: "/produtos", label: "Produtos" },
  { href: "/downloads", label: "Downloads" },
  { href: "/feedback-beta", label: "Feedback Beta" },
  { href: "/blog", label: "Blog" },
  { href: "/desenvolvedores", label: "Desenvolvedores" },
  { href: "/sobre", label: "Sobre" },
  { href: "/contato", label: "Contato" },
] as const;

export function getMainNavigation(nexactToolsEnabled: boolean) {
  if (!nexactToolsEnabled) return mainNavigation;

  const productsIndex = mainNavigation.findIndex(
    (item) => item.href === "/produtos",
  );
  return [
    ...mainNavigation.slice(0, productsIndex + 1),
    { href: "/tools", label: "Tools" },
    ...mainNavigation.slice(productsIndex + 1),
  ] satisfies readonly NavigationItem[];
}

export const footerNavigation: readonly NavigationGroup[] = [
  {
    label: "Empresa",
    items: [
      { href: "/sobre", label: "Sobre a NEXACT" },
      { href: "/sobre#filosofia", label: "Nossa filosofia" },
      { href: "/contato", label: "Contato" },
    ],
  },
  {
    label: "Produtos",
    items: [
      { href: "/produtos", label: "Todos os produtos" },
      { href: "/marketing-center", label: "Marketing Center" },
      { href: "/nexactcad", label: "NexactCAD Beta" },
      { href: "/downloads", label: "Downloads" },
      { href: "/solucoes", label: "Soluções" },
      { href: "/feedback-beta", label: "Enviar feedback" },
    ],
  },
  {
    label: "Recursos",
    items: [
      { href: "/blog", label: "Blog" },
      { href: "/desenvolvedores", label: "Desenvolvedores" },
      { href: "/desenvolvedores/api", label: "Documentação das APIs" },
      { href: "/design-system", label: "Design System" },
      { href: "/login", label: "Acessar plataforma" },
    ],
  },
  {
    label: "Suporte",
    items: [
      { href: "/contato", label: "Central de contato" },
      { href: "mailto:contato@nexact.com.br", label: "E-mail" },
      { href: "/feedback-beta", label: "Enviar feedback" },
    ],
  },
  {
    label: "Legal",
    items: [
      { href: "/privacidade", label: "Privacidade" },
      { href: "/termos", label: "Termos de uso" },
    ],
  },
] as const;
