import { PrismaClient } from "@prisma/client";
import earlyAccessCatalog from "../config/licensing/nexactcad-early-access-capabilities.json" with { type: "json" };

const prisma = new PrismaClient();

const now = new Date();
const earlyAccessCapabilities = [
  ...earlyAccessCatalog.catalogs.architecture.capabilities,
  ...earlyAccessCatalog.catalogs.topography.capabilities,
];

const plans = [
  {
    description:
      "Coorte administrada para os catálogos homologados de Architecture e Topography.",
    deviceLimit: 2,
    eligibility: {
      cohort: "NEXACTCAD_EARLY_ACCESS",
      requiresAdministrativeGrant: true,
    },
    features: earlyAccessCapabilities,
    internalCode: "NEXACTCAD_EARLY_ACCESS",
    metadata: {
      architectureCatalog: "nca-15.1",
      audience: "nexactcad-desktop",
      productId: "nexactcad.desktop",
      topographyBaseline: "nct-14b",
    },
    name: "NexactCAD Early Access",
    priceCents: 0,
    seats: 1,
    slug: "nexactcad-early-access",
    type: "BETA",
  },
  {
    description: "Plano inicial para validação da plataforma.",
    features: ["Acesso básico", "Feedback beta"],
    name: "Gratuito",
    priceCents: 0,
    slug: "gratuito",
  },
  {
    description: "Plano profissional para produtividade e gestão.",
    features: ["Aplicativos essenciais", "Atualizações", "Suporte prioritário"],
    name: "Premium",
    priceCents: null,
    slug: "premium",
  },
  {
    description: "Plano para empresas com gestão avançada.",
    features: ["Múltiplos usuários", "Governança", "Suporte dedicado"],
    name: "Empresarial",
    priceCents: null,
    slug: "empresarial",
  },
];

const apps = [
  {
    category: "facil-life",
    description:
      "Aplicativo do Fácil Life para organização de agenda, compromissos, prazos e lembretes.",
    featured: true,
    name: "Agenda Fácil",
    order: 1,
    shortName: "Agenda",
    slug: "agenda-facil",
    status: "AVAILABLE",
    supportedPlatforms: ["ANDROID", "IOS", "WEB"],
    tags: ["agenda", "facil-life", "compromissos"],
    version: "1.0.0",
  },
  {
    category: "facil-life",
    description:
      "Aplicativo do Fácil Life para transformar atividades recorrentes em rotinas digitais acompanháveis.",
    featured: true,
    name: "Rotina Fácil",
    order: 2,
    shortName: "Rotina",
    slug: "rotina-facil",
    status: "AVAILABLE",
    supportedPlatforms: ["ANDROID", "IOS", "WEB"],
    tags: ["rotina", "facil-life", "recorrencia"],
    version: "1.0.0",
  },
  {
    category: "facil-pro",
    description:
      "Aplicativo do Fácil Pro para checklists digitais, execução padronizada e rastreabilidade.",
    featured: true,
    name: "Checklist Fácil",
    order: 3,
    shortName: "Checklist",
    slug: "checklist-facil",
    status: "AVAILABLE",
    supportedPlatforms: ["WEB", "WINDOWS"],
    tags: ["checklist", "facil-pro", "qualidade"],
    version: "1.4.0",
  },
  {
    category: "facil-pro",
    description:
      "Aplicativo do Fácil Pro para controle de itens, ativos, materiais e conferências operacionais.",
    featured: true,
    name: "Inventário Fácil",
    order: 4,
    shortName: "Inventário",
    slug: "inventario-facil",
    status: "PREVIEW",
    supportedPlatforms: ["ANDROID", "IOS", "WEB"],
    tags: ["inventario", "facil-pro", "ativos"],
    version: "0.8.0",
  },
  {
    category: "facil-pro",
    description:
      "Aplicativo do Fácil Pro para acompanhamento de obras, etapas, ocorrências e registros de campo.",
    name: "Obras Fácil",
    order: 5,
    shortName: "Obras",
    slug: "obras-facil",
    status: "PLANNED",
    supportedPlatforms: ["WEB"],
    tags: ["obras", "facil-pro", "campo"],
    version: "0.4.0",
  },
  {
    category: "facil-pro",
    description:
      "Aplicativo do Fácil Pro para organização de entradas, saídas e visão financeira básica.",
    name: "Financeiro Fácil",
    order: 6,
    shortName: "Financeiro",
    slug: "financeiro-facil",
    status: "PLANNED",
    supportedPlatforms: ["WEB"],
    tags: ["financeiro", "facil-pro", "gestao"],
    version: "0.3.0",
  },
  {
    category: "nexact-professional",
    description:
      "Produto profissional inicial que consumirá a infraestrutura central da Plataforma NEXACT.",
    featured: true,
    name: "NexactCAD",
    order: 10,
    shortName: "NexactCAD",
    slug: "nexactcad",
    status: "PREVIEW",
    supportedPlatforms: ["WINDOWS"],
    tags: ["nexactcad", "desktop", "licenciamento", "atualizacoes"],
    version: "0.1.0",
  },
];

async function main() {
  const company = await prisma.company.upsert({
    create: {
      billingEmail: "contato@nexact.com.br",
      name: "NEXACT Demo Workspace",
      slug: "nexact-demo-workspace",
    },
    update: {
      billingEmail: "contato@nexact.com.br",
      name: "NEXACT Demo Workspace",
    },
    where: { slug: "nexact-demo-workspace" },
  });

  const adminUser = await prisma.user.upsert({
    create: {
      companyId: company.id,
      email: "admin@nexact.com.br",
      emailVerified: true,
      fullName: "Administrador NEXACT",
      nexactId: "nxt-admin-demo",
      role: "ADMIN",
      supabaseAuthId: "seed-supabase-admin-demo",
      preferences: { create: {} },
      profile: { create: { timezone: "America/Sao_Paulo" } },
      identity: {
        create: {
          displayName: "Administrador NEXACT",
          primaryEmail: "admin@nexact.com.br",
          publicId: "nexact-id-admin-demo",
        },
      },
    },
    update: {
      companyId: company.id,
      emailVerified: true,
      fullName: "Administrador NEXACT",
      role: "ADMIN",
    },
    where: { email: "admin@nexact.com.br" },
  });

  await prisma.authAccount.upsert({
    create: {
      provider: "NEXACT_ID",
      providerAccountId: "nexact-id-admin-demo",
      userId: adminUser.id,
    },
    update: {
      userId: adminUser.id,
    },
    where: {
      provider_providerAccountId: {
        provider: "NEXACT_ID",
        providerAccountId: "nexact-id-admin-demo",
      },
    },
  });

  for (const plan of plans) {
    await prisma.plan.upsert({
      create: plan,
      update: plan,
      where: { slug: plan.slug },
    });
  }

  for (const app of apps) {
    const savedApp = await prisma.app.upsert({
      create: app,
      update: app,
      where: { slug: app.slug },
    });

    const release = await prisma.productRelease.upsert({
      create: {
        appId: savedApp.id,
        channel: app.status === "AVAILABLE" ? "STABLE" : "PREVIEW",
        changelog: ["Registro inicial do produto no banco central."],
        publishedAt: app.status === "AVAILABLE" ? now : null,
        rolloutPercentage: app.status === "AVAILABLE" ? 100 : 0,
        status: app.status === "AVAILABLE" ? "PUBLISHED" : "DRAFT",
        title: `${app.name} ${app.version}`,
        version: app.version,
      },
      update: {
        changelog: ["Registro inicial do produto no banco central."],
        title: `${app.name} ${app.version}`,
      },
      where: {
        appId_channel_version: {
          appId: savedApp.id,
          channel: app.status === "AVAILABLE" ? "STABLE" : "PREVIEW",
          version: app.version,
        },
      },
    });

    await prisma.installerPackage.upsert({
      create: {
        appId: savedApp.id,
        channel: app.status === "AVAILABLE" ? "STABLE" : "PREVIEW",
        fileName: `${app.slug}-${app.version}.placeholder`,
        platform: app.supportedPlatforms[0],
        releaseId: release.id,
        requiresLicense: true,
        status: app.status === "AVAILABLE" ? "PUBLISHED" : "DRAFT",
        version: app.version,
      },
      update: {
        releaseId: release.id,
        status: app.status === "AVAILABLE" ? "PUBLISHED" : "DRAFT",
      },
      where: {
        appId_platform_channel_version_fileName: {
          appId: savedApp.id,
          channel: app.status === "AVAILABLE" ? "STABLE" : "PREVIEW",
          fileName: `${app.slug}-${app.version}.placeholder`,
          platform: app.supportedPlatforms[0],
          version: app.version,
        },
      },
    });
  }

  const premiumPlan = await prisma.plan.findUnique({
    where: { slug: "premium" },
  });
  const nexactCad = await prisma.app.findUnique({
    where: { slug: "nexactcad" },
  });

  if (premiumPlan && nexactCad) {
    const existingLicense = await prisma.license.findFirst({
      where: {
        appId: nexactCad.id,
        companyId: company.id,
        planId: premiumPlan.id,
      },
    });

    const license =
      existingLicense ??
      (await prisma.license.create({
        data: {
          activatedAt: now,
          appId: nexactCad.id,
          companyId: company.id,
          deviceLimit: 2,
          planId: premiumPlan.id,
          seats: 1,
          status: "TRIAL",
        },
      }));

    await prisma.userDevice.upsert({
      create: {
        activationStatus: "ACTIVE",
        activatedAt: now,
        appId: nexactCad.id,
        fingerprint: "seed-nexactcad-device-demo",
        licenseId: license.id,
        metadata: { source: "prisma/seed.mjs" },
        name: "NexactCAD Demo Device",
        platform: "WINDOWS",
        trustLevel: "TRUSTED",
        trusted: true,
        userId: adminUser.id,
      },
      update: {
        activationStatus: "ACTIVE",
        appId: nexactCad.id,
        licenseId: license.id,
        trustLevel: "TRUSTED",
        trusted: true,
      },
      where: { fingerprint: "seed-nexactcad-device-demo" },
    });

    await prisma.featureFlag.upsert({
      create: {
        appId: nexactCad.id,
        description:
          "Habilita a sincronização incremental e resiliente no NexactCAD.",
        enabled: true,
        key: "sync.incremental",
        kind: "EXPERIMENTAL",
        name: "Sincronização incremental",
        responsibleId: adminUser.id,
        rolloutPercentage: 100,
        rules: { channels: ["preview", "beta", "stable"] },
        status: "ACTIVE",
      },
      update: {
        enabled: true,
        rolloutPercentage: 100,
        status: "ACTIVE",
      },
      where: {
        appId_key: { appId: nexactCad.id, key: "sync.incremental" },
      },
    });

    await prisma.remoteConfiguration.upsert({
      create: {
        appId: nexactCad.id,
        description:
          "Intervalo padrão para atualização do snapshot remoto no NexactCAD.",
        key: "config.refreshIntervalSeconds",
        name: "Intervalo de atualização",
        responsibleId: adminUser.id,
        value: 300,
        valueType: "NUMBER",
      },
      update: { enabled: true, value: 300 },
      where: {
        appId_key: {
          appId: nexactCad.id,
          key: "config.refreshIntervalSeconds",
        },
      },
    });
  }

  await prisma.setting.upsert({
    create: {
      key: "platform.phase",
      scope: "global",
      value: { current: "P02", description: "Banco de Dados Central" },
    },
    update: {
      value: { current: "P02", description: "Banco de Dados Central" },
    },
    where: {
      scope_scopeId_key: {
        key: "platform.phase",
        scope: "global",
        scopeId: null,
      },
    },
  });

  await prisma.organizationSetting.upsert({
    create: {
      companyId: company.id,
      key: "nexact.id.enabled",
      value: { enabled: true },
    },
    update: {
      value: { enabled: true },
    },
    where: {
      companyId_key: {
        companyId: company.id,
        key: "nexact.id.enabled",
      },
    },
  });

  await prisma.auditLog.create({
    data: {
      action: "seed",
      actorId: adminUser.id,
      companyId: company.id,
      entityType: "Platform",
      metadata: { phase: "P02", source: "prisma/seed.mjs" },
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
