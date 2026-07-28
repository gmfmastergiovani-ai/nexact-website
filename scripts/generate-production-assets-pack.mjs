import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const rootDir = process.cwd();
const packRoot = path.join(rootDir, "NEXACT_Production_Assets_v1.1");

const colors = {
  navy: "#071426",
  blue: "#0F5BFF",
  cyan: "#17D9E6",
  green: "#22C55E",
  white: "#FFFFFF",
  black: "#020617",
  slate: "#E5EDF7",
  muted: "#5B6B84",
};

const folders = [
  "01_Logos",
  "02_Symbol",
  "03_Favicons",
  "04_App_Icons",
  "05_Open_Graph",
  "06_Banners",
  "07_UI_Assets",
  "08_Documentation",
  "09_Guidelines",
];

const generatedFiles = [];

function assetPath(...segments) {
  return path.join(packRoot, ...segments);
}

async function ensureFolders() {
  await fs.rm(packRoot, { force: true, recursive: true });
  for (const folder of folders) {
    await fs.mkdir(assetPath(folder), { recursive: true });
  }
}

function esc(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;");
}

function symbolSvg({
  background = "none",
  foreground = colors.white,
  accent = colors.cyan,
  size = 512,
  mono = false,
} = {}) {
  const accentColor = mono ? foreground : accent;
  const bg =
    background === "none"
      ? ""
      : `<rect width="${size}" height="${size}" rx="${size * 0.22}" fill="${background}"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512" role="img" aria-labelledby="title desc">
  <title id="title">NEXACT Symbol</title>
  <desc id="desc">Símbolo oficial geométrico da NEXACT.</desc>
  ${bg}
  <g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="M132 368V144l248 224V144" stroke="${foreground}" stroke-width="54"/>
    <path d="M146 144h220" stroke="${accentColor}" stroke-width="34"/>
    <path d="M146 368h220" stroke="${accentColor}" stroke-width="34"/>
    <circle cx="132" cy="144" r="22" fill="${accentColor}"/>
    <circle cx="380" cy="368" r="22" fill="${accentColor}"/>
  </g>
</svg>`;
}

function wordmarkSvg({
  variant = "horizontal",
  foreground = colors.navy,
  accent = colors.cyan,
  background = "none",
  mono = false,
} = {}) {
  const width =
    variant === "vertical" ? 720 : variant === "compact" ? 720 : 1320;
  const height = variant === "vertical" ? 920 : 360;
  const iconSize = variant === "vertical" ? 280 : 220;
  const iconX = variant === "horizontal" ? 80 : (width - iconSize) / 2;
  const iconY = variant === "horizontal" ? 70 : 80;
  const textX = variant === "horizontal" ? 360 : width / 2;
  const textY = variant === "horizontal" ? 214 : 455;
  const taglineY = variant === "horizontal" ? 275 : 528;
  const bg =
    background === "none"
      ? ""
      : `<rect width="${width}" height="${height}" rx="48" fill="${background}"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc">
  <title id="title">Logo ${esc(variant)} NEXACT</title>
  <desc id="desc">Logo oficial da NEXACT para uso em produtos digitais e materiais institucionais.</desc>
  ${bg}
  <svg x="${iconX}" y="${iconY}" width="${iconSize}" height="${iconSize}" viewBox="0 0 512 512">
    ${symbolSvg({ foreground, accent, mono }).replace(/<svg[^>]*>|<\/svg>/g, "")}
  </svg>
  <text x="${textX}" y="${textY}" text-anchor="${variant === "horizontal" ? "start" : "middle"}" fill="${foreground}" font-family="'Plus Jakarta Sans','Inter','Segoe UI',Arial,sans-serif" font-size="${variant === "compact" ? 112 : 132}" font-weight="800" letter-spacing="-4">NEXACT</text>
  ${
    variant === "compact"
      ? ""
      : `<text x="${textX}" y="${taglineY}" text-anchor="${variant === "horizontal" ? "start" : "middle"}" fill="${mono ? foreground : colors.muted}" font-family="'Inter','Segoe UI',Arial,sans-serif" font-size="32" font-weight="600" letter-spacing="3">TECNOLOGIA INTELIGENTE</text>`
  }
</svg>`;
}

function docSvg({ title, subtitle, width, height, theme = "dark" }) {
  const dark = theme === "dark";
  const fg = dark ? colors.white : colors.navy;
  const muted = dark ? "#B7C7DD" : colors.muted;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc">
  <title id="title">${esc(title)}</title>
  <desc id="desc">${esc(subtitle)}</desc>
  <defs>
    <linearGradient id="g" x1="0" x2="1" y1="0" y2="1">
      <stop offset="0" stop-color="${dark ? "#071426" : "#F8FBFF"}"/>
      <stop offset="0.55" stop-color="${dark ? "#0B1F3B" : "#FFFFFF"}"/>
      <stop offset="1" stop-color="${dark ? "#083C5A" : "#DDFBFF"}"/>
    </linearGradient>
    <radialGradient id="r" cx="72%" cy="28%" r="55%">
      <stop offset="0" stop-color="${colors.cyan}" stop-opacity=".45"/>
      <stop offset="1" stop-color="${colors.cyan}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#g)"/>
  <rect width="${width}" height="${height}" fill="url(#r)"/>
  <g opacity=".16" stroke="${dark ? "#FFFFFF" : colors.navy}" stroke-width="1">
    ${Array.from({ length: 16 }, (_, i) => `<path d="M0 ${i * 96}H${width}"/>`).join("")}
    ${Array.from({ length: 22 }, (_, i) => `<path d="M${i * 96} 0V${height}"/>`).join("")}
  </g>
  <svg x="88" y="72" width="260" height="72" viewBox="0 0 1320 360">
    ${wordmarkSvg({ foreground: fg, accent: colors.cyan, variant: "horizontal", mono: false }).replace(/<svg[^>]*>|<\/svg>/g, "")}
  </svg>
  <text x="92" y="${height * 0.56}" fill="${fg}" font-family="'Plus Jakarta Sans','Inter','Segoe UI',Arial,sans-serif" font-size="${Math.max(52, width * 0.055)}" font-weight="800" letter-spacing="-2">${esc(title)}</text>
  <text x="96" y="${height * 0.64}" fill="${muted}" font-family="'Inter','Segoe UI',Arial,sans-serif" font-size="${Math.max(24, width * 0.02)}" font-weight="500">${esc(subtitle)}</text>
  <g transform="translate(${width - 330} ${height - 330})" opacity=".92">
    <circle cx="150" cy="150" r="150" fill="${colors.blue}" opacity=".14"/>
    <svg x="30" y="30" width="240" height="240" viewBox="0 0 512 512">
      ${symbolSvg({ foreground: fg, accent: colors.cyan, mono: false }).replace(/<svg[^>]*>|<\/svg>/g, "")}
    </svg>
  </g>
</svg>`;
}

function uiSvg({ title, kind }) {
  const body =
    kind === "loader"
      ? `<circle cx="128" cy="128" r="76" fill="none" stroke="${colors.slate}" stroke-width="18"/><path d="M128 52a76 76 0 0 1 76 76" fill="none" stroke="${colors.cyan}" stroke-linecap="round" stroke-width="18"/>`
      : kind === "avatar"
        ? `<rect width="256" height="256" rx="72" fill="${colors.navy}"/><circle cx="128" cy="104" r="42" fill="${colors.cyan}"/><path d="M60 216c12-45 45-72 68-72s56 27 68 72" fill="${colors.white}" opacity=".92"/>`
        : kind === "empty"
          ? `<rect width="512" height="320" rx="42" fill="#F8FBFF"/><rect x="70" y="64" width="372" height="192" rx="32" fill="${colors.white}" stroke="${colors.slate}" stroke-width="3"/><path d="M166 158h180M198 202h116" stroke="${colors.blue}" stroke-width="14" stroke-linecap="round"/><circle cx="256" cy="104" r="28" fill="${colors.cyan}"/><path d="M240 104h32M256 88v32" stroke="${colors.navy}" stroke-width="7" stroke-linecap="round"/>`
          : kind === "watermark"
            ? `<g opacity=".16">${symbolSvg({ foreground: colors.navy, accent: colors.cyan }).replace(/<svg[^>]*>|<\/svg>/g, "")}</g>`
            : `<rect width="512" height="320" rx="42" fill="#F8FBFF"/><rect x="52" y="58" width="408" height="204" rx="28" fill="${colors.white}" stroke="${colors.slate}" stroke-width="3"/><path d="M105 210l74-72 52 48 52-63 124 87" fill="none" stroke="${colors.blue}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><circle cx="162" cy="112" r="26" fill="${colors.cyan}"/>`;
  const width =
    kind === "watermark"
      ? 512
      : kind === "loader" || kind === "avatar"
        ? 256
        : 512;
  const height = kind === "placeholder" || kind === "empty" ? 320 : width;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(title)}">${body}</svg>`;
}

function auxiliaryIconSvg(label, pathData) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128" role="img" aria-label="${esc(label)}">
  <rect width="128" height="128" rx="34" fill="${colors.navy}"/>
  <path d="${pathData}" fill="none" stroke="${colors.cyan}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
}

function faviconSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512" role="img" aria-label="Favicon NEXACT">
  <rect width="512" height="512" rx="116" fill="${colors.navy}"/>
  <rect x="42" y="42" width="428" height="428" rx="92" fill="none" stroke="${colors.cyan}" stroke-width="18" opacity=".72"/>
  <svg x="92" y="92" width="328" height="328" viewBox="0 0 512 512">
    ${symbolSvg({ foreground: colors.white, accent: colors.cyan }).replace(/<svg[^>]*>|<\/svg>/g, "")}
  </svg>
</svg>`;
}

function appIconSvg(variant = "generic") {
  const badge =
    variant === "play-store"
      ? `<path d="M716 744 820 640 716 536" fill="none" stroke="${colors.green}" stroke-width="42" stroke-linecap="round" stroke-linejoin="round"/>`
      : variant === "pwa"
        ? `<path d="M684 742h168l-84-168z" fill="${colors.cyan}" opacity=".9"/>`
        : variant === "windows"
          ? `<path d="M686 574h70v70h-70zM778 574h70v70h-70zM686 666h70v70h-70zM778 666h70v70h-70z" fill="${colors.cyan}"/>`
          : variant === "macos"
            ? `<circle cx="768" cy="642" r="90" fill="${colors.white}" opacity=".9"/><path d="M728 642h80" stroke="${colors.navy}" stroke-width="34" stroke-linecap="round"/>`
            : variant === "linux"
              ? `<circle cx="768" cy="642" r="96" fill="none" stroke="${colors.green}" stroke-width="34"/><path d="M724 668c34 28 64 28 98 0" stroke="${colors.green}" stroke-width="26" stroke-linecap="round"/>`
              : variant === "large"
                ? `<circle cx="782" cy="232" r="92" fill="${colors.cyan}" opacity=".18"/><circle cx="782" cy="232" r="46" fill="${colors.cyan}" opacity=".7"/>`
                : `<circle cx="784" cy="728" r="68" fill="${colors.cyan}" opacity=".88"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024" role="img" aria-label="App Icon NEXACT ${esc(variant)}">
  <defs>
    <linearGradient id="app-bg" x1="0" x2="1" y1="0" y2="1">
      <stop offset="0" stop-color="${colors.navy}"/>
      <stop offset=".62" stop-color="#09244A"/>
      <stop offset="1" stop-color="#075B72"/>
    </linearGradient>
  </defs>
  <rect width="1024" height="1024" rx="${variant === "macos" ? 240 : 220}" fill="url(#app-bg)"/>
  <circle cx="724" cy="236" r="260" fill="${colors.cyan}" opacity=".14"/>
  <rect x="118" y="118" width="788" height="788" rx="178" fill="none" stroke="${colors.white}" stroke-width="18" opacity=".14"/>
  <svg x="206" y="238" width="520" height="520" viewBox="0 0 512 512">
    ${symbolSvg({ foreground: colors.white, accent: colors.cyan }).replace(/<svg[^>]*>|<\/svg>/g, "")}
  </svg>
  ${badge}
</svg>`;
}

async function writeText(relativePath, content) {
  const filePath = assetPath(...relativePath.split("/"));
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, content);
  generatedFiles.push(relativePath);
}

async function writeSvgSet(relativeBase, svg, pngSizes = [1024]) {
  await writeText(`${relativeBase}.svg`, svg);
  for (const size of pngSizes) {
    const suffix = pngSizes.length === 1 ? "" : `-${size}`;
    const outPath = assetPath(...`${relativeBase}${suffix}.png`.split("/"));
    await fs.mkdir(path.dirname(outPath), { recursive: true });
    await sharp(Buffer.from(svg))
      .resize(size)
      .png({ compressionLevel: 9 })
      .toFile(outPath);
    generatedFiles.push(`${relativeBase}${suffix}.png`);
  }
}

async function writeWebImage(relativeBase, svg, width, height) {
  await writeText(`${relativeBase}.svg`, svg);
  await sharp(Buffer.from(svg))
    .resize(width, height)
    .png({ compressionLevel: 9 })
    .toFile(assetPath(...`${relativeBase}.png`.split("/")));
  await sharp(Buffer.from(svg))
    .resize(width, height)
    .webp({ quality: 88 })
    .toFile(assetPath(...`${relativeBase}.webp`.split("/")));
  generatedFiles.push(`${relativeBase}.png`, `${relativeBase}.webp`);
}

function pdfEscape(value) {
  return String(value)
    .replaceAll("\\", "\\\\")
    .replaceAll("(", "\\(")
    .replaceAll(")", "\\)");
}

function createVectorPdf({
  title,
  subtitle = "NEXACT Production Assets Pack v1.1",
  dark = false,
}) {
  const width = 720;
  const height = 420;
  const bg = dark ? [7 / 255, 20 / 255, 38 / 255] : [1, 1, 1];
  const fg = dark ? [1, 1, 1] : [7 / 255, 20 / 255, 38 / 255];
  const cyan = [23 / 255, 217 / 255, 230 / 255];
  const content = [
    `${bg.join(" ")} rg 0 0 ${width} ${height} re f`,
    `${cyan.join(" ")} RG 5 w 70 285 m 70 145 l 210 285 l 210 145 l S`,
    `${cyan.join(" ")} rg 58 132 24 24 re f 198 272 24 24 re f`,
    `${fg.join(" ")} rg BT /F1 58 Tf 250 250 Td (${pdfEscape(title)}) Tj ET`,
    `${dark ? "0.72 0.82 0.94" : "0.32 0.39 0.50"} rg BT /F1 20 Tf 252 210 Td (${pdfEscape(subtitle)}) Tj ET`,
  ].join("\n");
  const objects = [
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
    `3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >> endobj`,
    "4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >> endobj",
    `5 0 obj << /Length ${Buffer.byteLength(content)} >> stream\n${content}\nendstream endobj`,
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (const object of objects) {
    offsets.push(Buffer.byteLength(pdf));
    pdf += `${object}\n`;
  }
  const xrefOffset = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let index = 1; index <= objects.length; index += 1) {
    pdf += `${String(offsets[index]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return Buffer.from(pdf);
}

async function writePdf(relativePath, title, dark = false) {
  const filePath = assetPath(...relativePath.split("/"));
  await fs.writeFile(filePath, createVectorPdf({ title, dark }));
  generatedFiles.push(relativePath);
}

async function writePng(relativePath, svg, size) {
  await sharp(Buffer.from(svg))
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toFile(assetPath(...relativePath.split("/")));
  generatedFiles.push(relativePath);
}

async function writeIco(relativePath, pngBuffer) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);
  const entry = Buffer.alloc(16);
  entry.writeUInt8(32, 0);
  entry.writeUInt8(32, 1);
  entry.writeUInt8(0, 2);
  entry.writeUInt8(0, 3);
  entry.writeUInt16LE(1, 4);
  entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(pngBuffer.length, 8);
  entry.writeUInt32LE(22, 12);
  await fs.writeFile(
    assetPath(...relativePath.split("/")),
    Buffer.concat([header, entry, pngBuffer]),
  );
  generatedFiles.push(relativePath);
}

async function generate() {
  await ensureFolders();

  const logoVariants = [
    ["logo-horizontal", "horizontal", colors.navy, colors.cyan, "none", false],
    ["logo-vertical", "vertical", colors.navy, colors.cyan, "none", false],
    ["logo-compact", "compact", colors.navy, colors.cyan, "none", false],
    ["logo-monochrome", "horizontal", colors.navy, colors.navy, "none", true],
    ["logo-white", "horizontal", colors.white, colors.cyan, "none", false],
    ["logo-black", "horizontal", colors.black, colors.black, "none", true],
    ["logo-dark", "horizontal", colors.white, colors.cyan, colors.navy, false],
    ["logo-light", "horizontal", colors.navy, colors.cyan, colors.white, false],
  ];

  for (const [
    name,
    variant,
    foreground,
    accent,
    background,
    mono,
  ] of logoVariants) {
    const svg = wordmarkSvg({ variant, foreground, accent, background, mono });
    await writeSvgSet(`01_Logos/${name}`, svg, [1024]);
    await writePdf(
      `01_Logos/${name}.pdf`,
      name.replaceAll("-", " ").toUpperCase(),
      background === colors.navy,
    );
  }

  const symbolVariants = [
    ["symbol", colors.navy, colors.cyan, "none", false],
    ["symbol-light", colors.white, colors.cyan, colors.navy, false],
    ["symbol-dark", colors.navy, colors.cyan, colors.white, false],
    ["symbol-monochrome", colors.navy, colors.navy, "none", true],
  ];

  for (const [name, foreground, accent, background, mono] of symbolVariants) {
    const svg = symbolSvg({ foreground, accent, background, mono });
    await writeSvgSet(`02_Symbol/${name}`, svg, [1024]);
    await writePdf(
      `02_Symbol/${name}.pdf`,
      name.replaceAll("-", " ").toUpperCase(),
      background === colors.navy,
    );
  }

  const faviconSourceSvg = faviconSvg();
  await writeText("03_Favicons/favicon.svg", faviconSourceSvg);
  for (const size of [16, 32, 48, 64]) {
    await writePng(`03_Favicons/favicon-${size}.png`, faviconSourceSvg, size);
  }
  await writePng("03_Favicons/apple-touch-icon.png", faviconSourceSvg, 180);
  await writePng("03_Favicons/android-chrome-192.png", faviconSourceSvg, 192);
  await writePng("03_Favicons/android-chrome-512.png", faviconSourceSvg, 512);
  await writePng("03_Favicons/mstile-150.png", faviconSourceSvg, 150);
  const icoPng = await sharp(Buffer.from(faviconSourceSvg))
    .resize(32, 32)
    .png()
    .toBuffer();
  await writeIco("03_Favicons/favicon.ico", icoPng);

  const appIconSourceSvg = appIconSvg("generic");
  await writeText("04_App_Icons/app-icon.svg", appIconSourceSvg);
  const appIcons = [
    ["app-icon-512.png", 512, "generic"],
    ["app-icon-1024.png", 1024, "large"],
    ["play-store-icon.png", 512, "play-store"],
    ["pwa-icon.png", 512, "pwa"],
    ["windows-icon.png", 512, "windows"],
    ["macos-icon.png", 1024, "macos"],
    ["linux-icon.png", 512, "linux"],
  ];
  for (const [filename, size, variant] of appIcons) {
    await writePng(`04_App_Icons/${filename}`, appIconSvg(variant), size);
  }

  const previews = [
    [
      "open-graph-official",
      "NEXACT",
      "Tecnologia inteligente para resultados reais.",
      1200,
      630,
    ],
    [
      "twitter-card",
      "NEXACT",
      "Aplicativos inteligentes para produtividade, engenharia e gestão.",
      1200,
      675,
    ],
    [
      "linkedin-preview",
      "NEXACT",
      "Software inteligente para operações modernas.",
      1200,
      627,
    ],
    [
      "github-social-preview",
      "NEXACT",
      "Plataforma de tecnologia inteligente.",
      1280,
      640,
    ],
    [
      "youtube-banner",
      "NEXACT",
      "Tecnologia, precisão e resultados reais.",
      2560,
      1440,
    ],
  ];
  for (const [name, title, subtitle, width, height] of previews) {
    await writeWebImage(
      `05_Open_Graph/${name}`,
      docSvg({ title, subtitle, width, height, theme: "dark" }),
      width,
      height,
    );
  }

  const banners = [
    [
      "banner-institucional",
      "NEXACT",
      "Empresa de tecnologia para operações inteligentes.",
    ],
    [
      "header-site",
      "NEXACT Website",
      "Identidade visual oficial para presença digital.",
    ],
    [
      "hero-banner",
      "Tecnologia inteligente",
      "Resultados reais para empresas em evolução.",
    ],
    [
      "banner-desenvolvedor",
      "NEXACT Developer",
      "Base visual para produtos, APIs e documentação técnica.",
    ],
    [
      "banner-nexactcad",
      "NexactCAD",
      "Precisão e produtividade para engenharia.",
    ],
    [
      "banner-ecossistema-facil",
      "Ecossistema Fácil",
      "Aplicativos simples para rotinas inteligentes.",
    ],
    [
      "banner-plataforma-nexact",
      "Plataforma NEXACT",
      "Portal unificado para aplicativos, licenças e crescimento.",
    ],
  ];
  for (const [name, title, subtitle] of banners) {
    await writeWebImage(
      `06_Banners/${name}`,
      docSvg({ title, subtitle, width: 1920, height: 720, theme: "dark" }),
      1920,
      720,
    );
  }

  const uiAssets = [
    ["loader", "Loader NEXACT", "loader"],
    ["placeholder", "Placeholder NEXACT", "placeholder"],
    ["empty-state", "Empty State NEXACT", "empty"],
    ["avatar-institucional", "Avatar Institucional NEXACT", "avatar"],
    ["watermark", "Marca d'água NEXACT", "watermark"],
  ];
  for (const [name, title, kind] of uiAssets) {
    await writeSvgSet(`07_UI_Assets/${name}`, uiSvg({ title, kind }), [512]);
  }
  const auxIcons = [
    ["icon-security", "Ícone institucional de segurança", "M36 66l24 24 36-52"],
    [
      "icon-automation",
      "Ícone institucional de automação",
      "M36 72h18l10-18 18 36 10-18h18",
    ],
    [
      "icon-productivity",
      "Ícone institucional de produtividade",
      "M36 86h56M36 64h42M36 42h56",
    ],
    [
      "icon-intelligence",
      "Ícone institucional de inteligência",
      "M64 28v72M36 56h56M44 36l40 56",
    ],
  ];
  for (const [name, label, pathData] of auxIcons) {
    await writeSvgSet(
      `07_UI_Assets/${name}`,
      auxiliaryIconSvg(label, pathData),
      [256],
    );
  }
  await writeWebImage(
    "07_UI_Assets/splash-screen",
    docSvg({
      title: "NEXACT",
      subtitle: "Carregando tecnologia inteligente.",
      width: 1242,
      height: 2688,
      theme: "dark",
    }),
    1242,
    2688,
  );

  await writeText(
    "08_Documentation/brand-guide-resumido.md",
    `# Brand Guide Resumido — NEXACT\n\nA NEXACT utiliza uma identidade visual tecnológica, limpa e confiável. O uso oficial combina azul escuro, azul tecnológico, branco e ciano como destaque.\n\n## Cores\n\n- Navy: ${colors.navy}\n- Blue: ${colors.blue}\n- Cyan: ${colors.cyan}\n- Green: ${colors.green}\n- White: ${colors.white}\n\n## Tipografia\n\n- Preferencial: Plus Jakarta Sans\n- Interface: Inter\n- Fallback: Segoe UI, Arial, sans-serif\n\n## Uso\n\nPriorize versões horizontais em headers, verticais em apresentações e símbolo em favicons, app icons e espaços compactos.\n`,
  );
  await writeText(
    "08_Documentation/guia-rapido-de-utilizacao.md",
    `# Guia Rápido de Utilização\n\n- Use SVG para web, interfaces e documentos vetoriais.\n- Use PNG transparente quando o ambiente não suportar SVG.\n- Use WebP para banners e previews quando aplicável.\n- Use favicons e app icons da pasta correspondente, sem renomear.\n- Não distorça, rotacione, comprima excessivamente ou aplique efeitos não previstos.\n`,
  );
  await writeText(
    "08_Documentation/tabela-de-cores.md",
    `# Tabela de Cores\n\n| Token | Hex | Uso |\n| --- | --- | --- |\n| Navy | ${colors.navy} | Fundo escuro e marca |\n| Blue | ${colors.blue} | Ações e tecnologia |\n| Cyan | ${colors.cyan} | Destaques e acentos |\n| Green | ${colors.green} | Sucesso e resultado |\n| White | ${colors.white} | Fundos claros |\n| Slate | ${colors.slate} | Bordas e superfícies |\n`,
  );
  await writeText(
    "08_Documentation/tipografia.md",
    `# Tipografia\n\nA hierarquia oficial recomenda Plus Jakarta Sans para títulos e Inter para textos de interface. Em ambientes sem essas fontes, utilizar Segoe UI, Arial ou sans-serif.\n`,
  );
  await writeText(
    "08_Documentation/area-de-protecao.md",
    `# Área de Proteção\n\nMantenha margem mínima equivalente à altura interna do símbolo NEXACT ao redor de logos e símbolos. Não posicione textos, bordas ou imagens dentro dessa área.\n`,
  );
  await writeText(
    "08_Documentation/versoes-permitidas.md",
    `# Versões Permitidas\n\n- Logo horizontal em fundos claros.\n- Logo branco em fundos escuros.\n- Symbol para favicons, apps e espaços compactos.\n- Monocromático apenas quando a mídia exigir uma cor.\n`,
  );
  await writeText(
    "08_Documentation/versoes-proibidas.md",
    `# Versões Proibidas\n\n- Não alterar cores fora da paleta.\n- Não aplicar sombras, contornos ou gradientes não aprovados diretamente no logo.\n- Não deformar proporção.\n- Não usar baixa resolução em produção.\n- Não recriar manualmente com fontes diferentes.\n`,
  );

  await writeText(
    "09_Guidelines/estrutura-das-pastas.md",
    `# Estrutura das Pastas\n\n- 01_Logos: logos oficiais em SVG, PNG e PDF.\n- 02_Symbol: símbolo oficial e variações.\n- 03_Favicons: favicons e ícones web.\n- 04_App_Icons: ícones para aplicações e lojas.\n- 05_Open_Graph: previews sociais.\n- 06_Banners: banners institucionais e de produto.\n- 07_UI_Assets: recursos auxiliares de interface.\n- 08_Documentation: guia resumido da marca.\n- 09_Guidelines: regras operacionais do pacote.\n`,
  );
  await writeText(
    "09_Guidelines/convencao-de-nomes.md",
    `# Convenção de Nomes\n\n- Usar minúsculas.\n- Usar kebab-case.\n- Não usar acentos, espaços ou palavras como final/novo/certo.\n- Nomear pelo uso: \`logo-horizontal.svg\`, \`favicon-32.png\`, \`hero-banner.webp\`.\n`,
  );
  await writeText(
    "09_Guidelines/formatos-oficiais.md",
    `# Formatos Oficiais\n\n- SVG: logos, símbolos e ícones.\n- PNG: transparência e compatibilidade ampla.\n- PDF: documentos vetoriais e materiais impressos.\n- WebP: banners e imagens para web.\n- ICO: favicon legado.\n`,
  );
  await writeText(
    "09_Guidelines/versoes-recomendadas.md",
    `# Versões Recomendadas\n\n- Site institucional: SVG + WebP.\n- Next.js/Vercel: SVG, PNG e WebP.\n- Electron/Desktop: PNG 512/1024.\n- Mobile/PWA: PNG 192, 512 e 1024.\n- GitHub/Social: PNG/WebP nas dimensões da plataforma.\n`,
  );
  await writeText(
    "09_Guidelines/casos-de-uso.md",
    `# Casos de Uso\n\nEste pacote atende Site institucional, Plataforma NEXACT, NexactCAD, Ecossistema Fácil, aplicações Desktop/Mobile, documentações e materiais de divulgação.\n`,
  );
  await writeText(
    "09_Guidelines/boas-praticas.md",
    `# Boas Práticas\n\n- Preferir arquivos deste pacote a qualquer asset provisório.\n- Não duplicar arquivos em projetos sem preservar nomes oficiais.\n- Registrar alterações futuras em changelog.\n- Manter uma única fonte oficial para exports de produção.\n`,
  );

  const finalFiles = [...generatedFiles, "manifest.json", "README.md"].sort();
  const manifest = {
    name: "NEXACT Production Assets Pack",
    version: "1.1.0",
    generated_at: new Date().toISOString(),
    source: "NEXACT visual identity and NEXACT Assets Pack v1.0",
    files: finalFiles,
    totals: {
      files: finalFiles.length,
      folders: folders.length + 1,
    },
    compatibility: [
      "Next.js",
      "Electron",
      "React",
      "PWA",
      "Android",
      "Windows",
      "macOS",
      "Linux",
      "Google Play",
      "Apple",
      "GitHub",
      "Vercel",
    ],
  };
  await writeText("manifest.json", `${JSON.stringify(manifest, null, 2)}\n`);
  await writeText(
    "README.md",
    `# NEXACT Production Assets Pack v1.1\n\nPacote oficial de ativos gráficos de produção da NEXACT para uso no ecossistema digital.\n\n## Estrutura\n\n${folders.map((folder) => `- ${folder}`).join("\n")}\n\n## Regras rápidas\n\n- Utilize somente arquivos deste pacote para produção.\n- Preserve nomes oficiais.\n- Não edite exports finais sem gerar nova versão.\n- Consulte \`manifest.json\` para a lista completa de arquivos.\n\n## Compatibilidade\n\nNext.js, Electron, React, PWA, Android, Windows, macOS, Linux, Google Play, Apple, GitHub e Vercel.\n`,
  );
}

await generate();
console.log(`Generated ${generatedFiles.length} files in ${packRoot}`);
