import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const company = await prisma.company.upsert({
    create: {
      name: "NEXACT Demo Workspace",
      slug: "nexact-demo-workspace",
    },
    update: {},
    where: { slug: "nexact-demo-workspace" },
  });

  const plans = [
    {
      description: "Plano inicial para validação da plataforma.",
      features: ["Acesso básico", "Feedback beta"],
      name: "Gratuito",
      priceCents: 0,
      slug: "gratuito",
    },
    {
      description: "Plano profissional para produtividade e gestão.",
      features: ["Todos os aplicativos", "Atualizações", "Suporte prioritário"],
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

  for (const plan of plans) {
    await prisma.plan.upsert({
      create: plan,
      update: plan,
      where: { slug: plan.slug },
    });
  }

  const apps = [
    {
      category: "agenda",
      description:
        "Aplicativo inteligente para organização de agenda e compromissos.",
      name: "Agenda Fácil",
      shortName: "Agenda",
      slug: "agenda-facil",
      status: "AVAILABLE",
      supportedPlatforms: ["ANDROID", "IOS", "WEB"],
      tags: ["agenda", "produtividade", "rotina"],
      version: "1.0.0",
    },
    {
      category: "productivity",
      description:
        "Organização de rotinas com foco em execução simples e consistente.",
      name: "Rotina Fácil",
      shortName: "Rotina",
      slug: "rotina-facil",
      status: "AVAILABLE",
      supportedPlatforms: ["ANDROID", "IOS", "WEB"],
      tags: ["rotina", "produtividade"],
      version: "1.0.0",
    },
    {
      category: "checklist",
      description:
        "Checklists digitais para inspeções, processos e padronização.",
      name: "Checklist Fácil",
      shortName: "Checklist",
      slug: "checklist-facil",
      status: "AVAILABLE",
      supportedPlatforms: ["WEB", "WINDOWS"],
      tags: ["checklist", "inspeções", "qualidade"],
      version: "1.4.0",
    },
  ];

  for (const app of apps) {
    await prisma.app.upsert({
      create: app,
      update: app,
      where: { slug: app.slug },
    });
  }

  await prisma.auditLog.create({
    data: {
      action: "seed",
      companyId: company.id,
      entityType: "Platform",
      metadata: { source: "prisma/seed.mjs" },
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
