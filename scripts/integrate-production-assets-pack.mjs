import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const packRoot = path.join(root, "NEXACT_Production_Assets_v1.1");
const assetsRoot = path.join(root, "public", "assets");
const registryPath = path.join(assetsRoot, "asset-registry.json");

const copyPlan = [
  [
    "01_Logos/logo-horizontal.svg",
    "brand/logos/svg/logo-primary.svg",
    "NXT-LOGO-000001",
  ],
  [
    "01_Logos/logo-horizontal.svg",
    "brand/logos/svg/logo-horizontal.svg",
    "NXT-LOGO-000002",
  ],
  [
    "01_Logos/logo-vertical.svg",
    "brand/logos/svg/logo-vertical.svg",
    "NXT-LOGO-000003",
  ],
  [
    "02_Symbol/symbol.svg",
    "brand/logos/svg/logo-symbol.svg",
    "NXT-LOGO-000004",
  ],
  [
    "01_Logos/logo-white.svg",
    "brand/logos/svg/logo-dark.svg",
    "NXT-LOGO-000005",
  ],
  [
    "01_Logos/logo-horizontal.svg",
    "brand/logos/svg/logo-light.svg",
    "NXT-LOGO-000006",
  ],
  [
    "01_Logos/logo-monochrome.svg",
    "brand/logos/svg/logo-monochrome.svg",
    "NXT-LOGO-000007",
  ],
  ["02_Symbol/symbol.svg", "brand/icons/svg/brand-icon.svg", "NXT-ICON-000001"],
  [
    "03_Favicons/apple-touch-icon.png",
    "brand/icons/ios/apple-touch-icon.png",
    "NXT-ICON-000002",
  ],
  [
    "02_Symbol/symbol-monochrome.svg",
    "brand/icons/svg/mask-icon.svg",
    "NXT-ICON-000003",
  ],
  [
    "03_Favicons/favicon.ico",
    "brand/favicons/favicon.ico",
    "NXT-FAVICON-000001",
  ],
  [
    "03_Favicons/favicon.svg",
    "brand/favicons/favicon.svg",
    "NXT-FAVICON-000002",
  ],
  [
    "03_Favicons/favicon-16.png",
    "brand/favicons/favicon-16x16.png",
    "NXT-FAVICON-000003",
  ],
  [
    "03_Favicons/favicon-32.png",
    "brand/favicons/favicon-32x32.png",
    "NXT-FAVICON-000004",
  ],
  [
    "03_Favicons/favicon-48.png",
    "brand/favicons/favicon-48x48.png",
    "NXT-FAVICON-000005",
  ],
  [
    "03_Favicons/android-chrome-192.png",
    "pwa/pwa-icon-192x192.png",
    "NXT-PWA-000001",
  ],
  [
    "03_Favicons/android-chrome-512.png",
    "pwa/pwa-icon-512x512.png",
    "NXT-PWA-000002",
  ],
  [
    "04_App_Icons/pwa-icon.png",
    "pwa/pwa-maskable-icon-512x512.png",
    "NXT-PWA-000003",
  ],
  [
    "06_Banners/hero-banner.webp",
    "hero/home/hero-home-desktop.webp",
    "NXT-HERO-000001",
  ],
  [
    "06_Banners/hero-banner.webp",
    "hero/home/hero-home-mobile.webp",
    "NXT-HERO-000002",
  ],
  [
    "06_Banners/banner-plataforma-nexact.webp",
    "hero/products/hero-products-desktop.webp",
    "NXT-HERO-000003",
  ],
  [
    "06_Banners/banner-plataforma-nexact.webp",
    "hero/products/hero-products-mobile.webp",
    "NXT-HERO-000004",
  ],
  [
    "06_Banners/banner-institucional.webp",
    "hero/about/hero-about-desktop.webp",
    "NXT-HERO-000005",
  ],
  [
    "06_Banners/banner-institucional.webp",
    "hero/about/hero-about-mobile.webp",
    "NXT-HERO-000006",
  ],
  [
    "06_Banners/header-site.webp",
    "hero/contact/hero-contact-desktop.webp",
    "NXT-HERO-000007",
  ],
  [
    "06_Banners/header-site.webp",
    "hero/contact/hero-contact-mobile.webp",
    "NXT-HERO-000008",
  ],
  [
    "06_Banners/banner-ecossistema-facil.webp",
    "hero/feedback/hero-feedback-desktop.webp",
    "NXT-HERO-000009",
  ],
  [
    "06_Banners/banner-ecossistema-facil.webp",
    "hero/feedback/hero-feedback-mobile.webp",
    "NXT-HERO-000010",
  ],
  [
    "06_Banners/banner-plataforma-nexact.webp",
    "hero/client/hero-client-desktop.webp",
    "NXT-HERO-000011",
  ],
  [
    "06_Banners/banner-plataforma-nexact.webp",
    "hero/client/hero-client-mobile.webp",
    "NXT-HERO-000012",
  ],
  [
    "06_Banners/banner-desenvolvedor.webp",
    "hero/admin/hero-admin-desktop.webp",
    "NXT-HERO-000013",
  ],
  [
    "06_Banners/banner-desenvolvedor.webp",
    "hero/admin/hero-admin-mobile.webp",
    "NXT-HERO-000014",
  ],
  [
    "06_Banners/banner-institucional.webp",
    "banners/institutional/banner-institutional.webp",
    "NXT-BANNER-000001",
  ],
  [
    "06_Banners/banner-plataforma-nexact.webp",
    "banners/products/banner-products.webp",
    "NXT-BANNER-000002",
  ],
  [
    "06_Banners/banner-ecossistema-facil.webp",
    "banners/campaigns/banner-feedback-beta.webp",
    "NXT-BANNER-000003",
  ],
  [
    "06_Banners/hero-banner.webp",
    "banners/campaigns/banner-final-cta.webp",
    "NXT-BANNER-000004",
  ],
  [
    "06_Banners/header-site.webp",
    "banners/campaigns/banner-newsletter.webp",
    "NXT-BANNER-000005",
  ],
  [
    "04_App_Icons/app-icon-512.png",
    "apps/agenda-facil/icons/agenda-facil-icon.png",
    "NXT-APP-000001",
  ],
  [
    "06_Banners/banner-ecossistema-facil.webp",
    "apps/agenda-facil/mockups/agenda-facil-cover.webp",
    "NXT-APP-000002",
  ],
  [
    "07_UI_Assets/splash-screen.webp",
    "apps/agenda-facil/screenshots/agenda-facil-screenshot-01.webp",
    "NXT-SCREENSHOT-000001",
  ],
  [
    "04_App_Icons/pwa-icon.png",
    "apps/rotina-facil/icons/rotina-facil-icon.png",
    "NXT-APP-000003",
  ],
  [
    "06_Banners/banner-plataforma-nexact.webp",
    "apps/rotina-facil/mockups/rotina-facil-cover.webp",
    "NXT-APP-000004",
  ],
  [
    "07_UI_Assets/empty-state.png",
    "apps/rotina-facil/screenshots/rotina-facil-screenshot-01.webp",
    "NXT-SCREENSHOT-000002",
  ],
  [
    "04_App_Icons/play-store-icon.png",
    "apps/checklist-facil/icons/checklist-facil-icon.png",
    "NXT-APP-000005",
  ],
  [
    "06_Banners/banner-institucional.webp",
    "apps/checklist-facil/mockups/checklist-facil-cover.webp",
    "NXT-APP-000006",
  ],
  [
    "07_UI_Assets/placeholder.png",
    "apps/checklist-facil/screenshots/checklist-facil-screenshot-01.webp",
    "NXT-SCREENSHOT-000003",
  ],
];

const jpegPlan = [
  [
    "05_Open_Graph/open-graph-official.png",
    "social/opengraph/og-default.jpg",
    "NXT-SOCIAL-000001",
  ],
  [
    "05_Open_Graph/open-graph-official.png",
    "social/opengraph/og-home.jpg",
    "NXT-SOCIAL-000002",
  ],
  [
    "05_Open_Graph/linkedin-preview.png",
    "social/opengraph/og-products.jpg",
    "NXT-SOCIAL-000003",
  ],
  [
    "05_Open_Graph/github-social-preview.png",
    "social/opengraph/og-about.jpg",
    "NXT-SOCIAL-000004",
  ],
  [
    "05_Open_Graph/twitter-card.png",
    "social/opengraph/og-feedback.jpg",
    "NXT-SOCIAL-000005",
  ],
  [
    "05_Open_Graph/linkedin-preview.png",
    "social/linkedin/linkedin-banner.jpg",
    "NXT-SOCIAL-000006",
  ],
  [
    "05_Open_Graph/youtube-banner.png",
    "social/youtube/youtube-banner.jpg",
    "NXT-SOCIAL-000007",
  ],
  [
    "05_Open_Graph/open-graph-official.png",
    "social/facebook/facebook-cover.jpg",
    "NXT-SOCIAL-000008",
  ],
];

const pngPlan = [
  [
    "04_App_Icons/app-icon-512.png",
    "social/github/github-avatar.png",
    "NXT-SOCIAL-000009",
  ],
  [
    "07_UI_Assets/avatar-institucional.png",
    "social/instagram/social-profile-avatar.png",
    "NXT-SOCIAL-000010",
  ],
];

async function copyFile(sourceRelative, targetRelative) {
  const source = path.join(packRoot, sourceRelative);
  const target = path.join(assetsRoot, targetRelative);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.copyFile(source, target);
}

async function convertToJpeg(sourceRelative, targetRelative) {
  const source = path.join(packRoot, sourceRelative);
  const target = path.join(assetsRoot, targetRelative);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await sharp(source).jpeg({ mozjpeg: true, quality: 88 }).toFile(target);
}

async function convertToWebp(sourceRelative, targetRelative) {
  const source = path.join(packRoot, sourceRelative);
  const target = path.join(assetsRoot, targetRelative);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await sharp(source).webp({ quality: 88 }).toFile(target);
}

function publishRecord(record, sourceFile) {
  record.status = "published";
  record.major_version = 1;
  record.minor_version = 1;
  record.patch_version = 0;
  record.version_string = "1.1.0";
  record.source_file = `NEXACT_Production_Assets_v1.1/${sourceFile}`;
  record.owner = "NEXACT";
  record.requires_update = false;
  record.notes =
    "Asset oficial integrado a partir do NEXACT Production Assets Pack v1.1.";
}

function syncDocs(records) {
  const fields = [
    "asset_id",
    "display_name",
    "technical_name",
    "category",
    "subcategory",
    "description",
    "keywords",
    "tags",
    "path",
    "filename",
    "extension",
    "mime_type",
    "expected_format",
    "recommended_resolution",
    "recommended_dimensions",
    "aspect_ratio",
    "color_profile",
    "theme",
    "language",
    "status",
    "major_version",
    "minor_version",
    "patch_version",
    "version_string",
    "release_date",
    "previous_version",
    "breaking_change",
    "migration_notes",
    "created_at",
    "updated_at",
    "created_by",
    "approved_by",
    "owner",
    "review_date",
    "license",
    "copyright",
    "source_file",
    "optimized_file",
    "thumbnail",
    "checksum",
    "hash",
    "dependencies",
    "used_in_pages",
    "used_in_components",
    "used_in_apps",
    "used_in_documents",
    "seo_relevant",
    "requires_update",
    "priority",
    "obsolete",
    "deprecated",
    "replacement_asset_id",
    "notes",
  ];

  const csvValue = (value) => {
    const normalized = Array.isArray(value)
      ? JSON.stringify(value)
      : value === null || value === undefined
        ? ""
        : String(value);
    return `"${normalized.replaceAll('"', '""')}"`;
  };

  return Promise.all([
    fs.writeFile(
      path.join(assetsRoot, "asset-registry.csv"),
      `${fields.join(",")}\n${records
        .map((record) =>
          fields.map((field) => csvValue(record[field])).join(","),
        )
        .join("\n")}\n`,
    ),
    fs.writeFile(
      path.join(assetsRoot, "ASSET_REGISTRY.md"),
      [
        "# Asset Registry",
        "",
        "Fonte local: `/public/assets/asset-registry.json`.",
        "",
        "| asset_id | arquivo | categoria | status | caminho |",
        "| --- | --- | --- | --- | --- |",
        ...records.map(
          (record) =>
            `| ${record.asset_id} | ${record.filename} | ${record.category} | ${record.status} | ${record.path} |`,
        ),
        "",
      ].join("\n"),
    ),
    fs.writeFile(
      path.join(assetsRoot, "asset-matrix.md"),
      [
        "# Asset Matrix",
        "",
        "| asset_id | arquivo | página | componente | aplicativo | documento | rede social | apresentação | landing page | área do cliente | painel administrativo |",
        "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |",
        ...records.map((record) => {
          const pages = (record.used_in_pages ?? []).join("<br>");
          const components = (record.used_in_components ?? []).join("<br>");
          const apps = (record.used_in_apps ?? []).join("<br>");
          const docs = (record.used_in_documents ?? []).join("<br>");
          const social = record.seo_relevant ? "Open Graph / Twitter" : "";
          const landing = pages.includes("/")
            ? "Landing / páginas públicas"
            : "";
          const client = pages.includes("/cliente") ? "Portal do Cliente" : "";
          const admin = pages.includes("/admin") ? "Painel Administrativo" : "";
          return `| ${record.asset_id} | ${record.filename} | ${pages} | ${components} | ${apps} | ${docs} | ${social} | ${landing} | ${client} | ${admin} |`;
        }),
        "",
      ].join("\n"),
    ),
    fs.writeFile(
      path.join(assetsRoot, "asset-checklist.md"),
      Array.from(Map.groupBy(records, (record) => record.category))
        .flatMap(([category, categoryRecords]) => [
          `## ${category}`,
          "",
          ...categoryRecords.map(
            (record) =>
              `- [${record.status === "published" ? "x" : " "}] ${record.asset_id} — ${record.filename}`,
          ),
          "",
        ])
        .toSpliced(0, 0, "# Asset Checklist", "")
        .join("\n"),
    ),
    fs.writeFile(
      path.join(assetsRoot, "asset-index.md"),
      [
        "# Asset Index",
        "",
        ...records.map(
          (record) =>
            `- ${record.asset_id}: ${record.filename} (${record.status}) → ${record.path}`,
        ),
        "",
      ].join("\n"),
    ),
  ]);
}

const registry = JSON.parse(await fs.readFile(registryPath, "utf8"));
const recordsById = new Map(
  registry.records.map((record) => [record.asset_id, record]),
);

for (const record of registry.records) {
  if (record.category === "Document" && record.subcategory === "brand-pack") {
    record.used_in_pages = [];
    record.used_in_components = [];
    record.seo_relevant = false;
    record.notes =
      "Prancha oficial mantida como referência documental; páginas visuais usam exports individuais do Production Assets Pack v1.1.";
  }
}

for (const [source, target, assetId] of copyPlan) {
  if (target.endsWith(".webp") && !source.endsWith(".webp")) {
    await convertToWebp(source, target);
  } else {
    await copyFile(source, target);
  }
  const record = recordsById.get(assetId);
  if (record) publishRecord(record, source);
}

for (const [source, target, assetId] of jpegPlan) {
  await convertToJpeg(source, target);
  const record = recordsById.get(assetId);
  if (record) publishRecord(record, source);
}

for (const [source, target, assetId] of pngPlan) {
  await copyFile(source, target);
  const record = recordsById.get(assetId);
  if (record) publishRecord(record, source);
}

await fs.writeFile(
  path.join(assetsRoot, "pwa", "manifest.webmanifest"),
  `${JSON.stringify(
    {
      name: "NEXACT",
      short_name: "NEXACT",
      description: "Tecnologia inteligente para resultados reais.",
      start_url: "/",
      display: "standalone",
      background_color: "#071426",
      theme_color: "#071426",
      icons: [
        {
          src: "/assets/pwa/pwa-icon-192x192.png",
          sizes: "192x192",
          type: "image/png",
        },
        {
          src: "/assets/pwa/pwa-icon-512x512.png",
          sizes: "512x512",
          type: "image/png",
        },
        {
          src: "/assets/pwa/pwa-maskable-icon-512x512.png",
          sizes: "512x512",
          type: "image/png",
          purpose: "maskable",
        },
      ],
    },
    null,
    2,
  )}\n`,
);
publishRecord(recordsById.get("NXT-PWA-000004"), "04_App_Icons/pwa-icon.png");

for (const record of registry.records) {
  const relative = record.path?.replace(/^\/assets\//, "");
  if (!relative) continue;
  record.filename = path.basename(relative);
  record.extension = path.extname(relative).slice(1);
  record.mime_type =
    record.extension === "svg"
      ? "image/svg+xml"
      : record.extension === "png"
        ? "image/png"
        : record.extension === "jpg" || record.extension === "jpeg"
          ? "image/jpeg"
          : record.extension === "webp"
            ? "image/webp"
            : record.extension === "ico"
              ? "image/x-icon"
              : record.extension === "webmanifest"
                ? "application/manifest+json"
                : record.mime_type;
  record.expected_format = record.extension;
}

await fs.writeFile(registryPath, `${JSON.stringify(registry, null, 2)}\n`);
await syncDocs(registry.records);

const copiedCount = copyPlan.length + jpegPlan.length + pngPlan.length + 1;
console.log(`Integrated ${copiedCount} production assets into public/assets.`);
