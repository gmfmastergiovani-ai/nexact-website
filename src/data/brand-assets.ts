export const brandAssetIds = {
  logo: {
    primary: "NXT-LOGO-000001",
    horizontal: "NXT-LOGO-000002",
    vertical: "NXT-LOGO-000003",
    symbol: "NXT-LOGO-000004",
    dark: "NXT-LOGO-000005",
    light: "NXT-LOGO-000006",
    monochrome: "NXT-LOGO-000007",
  },
  icon: {
    brand: "NXT-ICON-000001",
    appleTouch: "NXT-ICON-000002",
    mask: "NXT-ICON-000003",
  },
  favicon: {
    ico: "NXT-FAVICON-000001",
    svg: "NXT-FAVICON-000002",
    png16: "NXT-FAVICON-000003",
    png32: "NXT-FAVICON-000004",
    png48: "NXT-FAVICON-000005",
  },
  hero: {
    homeDesktop: "NXT-HERO-000001",
    homeMobile: "NXT-HERO-000002",
    productsDesktop: "NXT-HERO-000003",
    productsMobile: "NXT-HERO-000004",
    aboutDesktop: "NXT-HERO-000005",
    aboutMobile: "NXT-HERO-000006",
    contactDesktop: "NXT-HERO-000007",
    contactMobile: "NXT-HERO-000008",
    feedbackDesktop: "NXT-HERO-000009",
    feedbackMobile: "NXT-HERO-000010",
    clientDesktop: "NXT-HERO-000011",
    clientMobile: "NXT-HERO-000012",
    adminDesktop: "NXT-HERO-000013",
    adminMobile: "NXT-HERO-000014",
  },
  openGraph: {
    default: "NXT-DOCUMENT-000008",
    home: "NXT-DOCUMENT-000008",
    products: "NXT-DOCUMENT-000008",
    about: "NXT-DOCUMENT-000008",
    feedback: "NXT-DOCUMENT-000008",
  },
  pwa: {
    icon192: "NXT-PWA-000001",
    icon512: "NXT-PWA-000002",
    maskable512: "NXT-PWA-000003",
    manifest: "NXT-PWA-000004",
  },
} as const;

export type LogoVariant = keyof typeof brandAssetIds.logo;
