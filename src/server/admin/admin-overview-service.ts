import { isDatabaseConfigured, prisma } from "@/server/database/prisma";
import { serviceOk } from "@/server/services/service-result";

import { adminRolePolicy } from "./admin-auth";

export type AdminOverviewMetric = {
  delta: string;
  icon: "bolt" | "chart" | "check" | "message" | "refresh" | "spark";
  label: string;
  tone: "brand" | "danger" | "success" | "warning";
  value: string;
};

export type AdminOverviewRow = {
  id: string;
  meta: string;
  name: string;
  owner: string;
  status: string;
};

export type AdminOverview = {
  database: {
    configured: boolean;
    mode: "live" | "safe-fallback";
  };
  events: string[];
  generatedAt: string;
  metrics: AdminOverviewMetric[];
  modules: {
    href: string;
    label: string;
    status: "Operacional" | "Preparado";
  }[];
  permissions: typeof adminRolePolicy;
  rows: AdminOverviewRow[];
};

const formatNumber = (value: number) =>
  new Intl.NumberFormat("pt-BR").format(value);

const fallbackOverview = (): AdminOverview => ({
  database: {
    configured: false,
    mode: "safe-fallback",
  },
  events: [
    "NEXACT Admin preparado para banco central",
    "NEXACT ID exigido nas APIs administrativas",
    "RBAC administrativo configurado",
  ],
  generatedAt: new Date().toISOString(),
  metrics: [
    {
      delta: "aguardando banco",
      icon: "message",
      label: "Usuários cadastrados",
      tone: "brand",
      value: "0",
    },
    {
      delta: "aguardando banco",
      icon: "check",
      label: "Licenças ativas",
      tone: "success",
      value: "0",
    },
    {
      delta: "aguardando banco",
      icon: "bolt",
      label: "Dispositivos ativos",
      tone: "warning",
      value: "0",
    },
    {
      delta: "aguardando banco",
      icon: "refresh",
      label: "Feedbacks recebidos",
      tone: "danger",
      value: "0",
    },
  ],
  modules: [
    { href: "/admin/users", label: "Usuários", status: "Operacional" },
    {
      href: "/admin/organizations",
      label: "Organizações",
      status: "Operacional",
    },
    { href: "/admin/products", label: "Produtos", status: "Operacional" },
    { href: "/admin/licenses", label: "Licenças", status: "Operacional" },
    { href: "/admin/devices", label: "Dispositivos", status: "Operacional" },
    { href: "/admin/settings", label: "Configurações", status: "Preparado" },
  ],
  permissions: adminRolePolicy,
  rows: [
    {
      id: "admin-fallback-001",
      meta: "API /api/admin/overview",
      name: "NEXACT Admin",
      owner: "Platform Core",
      status: "Preparado",
    },
  ],
});

export const adminOverviewService = {
  async getOverview() {
    if (!isDatabaseConfigured()) {
      return serviceOk(fallbackOverview());
    }

    const [
      totalUsers,
      activeUsers,
      totalCompanies,
      totalApps,
      activeLicenses,
      licensesByType,
      activeDevices,
      feedbacks,
      downloads,
      events,
    ] = await Promise.all([
      prisma.user.count({ where: { deletedAt: null } }),
      prisma.user.count({ where: { deletedAt: null, status: "ACTIVE" } }),
      prisma.company.count({ where: { deletedAt: null } }),
      prisma.app.count({ where: { deletedAt: null } }),
      prisma.license.count({
        where: { deletedAt: null, status: { in: ["ACTIVE", "TRIAL"] } },
      }),
      prisma.license.groupBy({
        by: ["type"],
        _count: { _all: true },
        where: { deletedAt: null },
      }),
      prisma.userDevice.count({
        where: { activationStatus: "ACTIVE", deletedAt: null },
      }),
      prisma.feedback.count({ where: { deletedAt: null } }),
      prisma.download.count(),
      prisma.auditLog.findMany({
        orderBy: { createdAt: "desc" },
        select: {
          action: true,
          createdAt: true,
          entityType: true,
        },
        take: 5,
      }),
    ]);

    const licenseTypeSummary = licensesByType
      .map((item) => `${item.type}: ${item._count._all}`)
      .join(" · ");

    return serviceOk<AdminOverview>({
      database: {
        configured: true,
        mode: "live",
      },
      events: events.map(
        (event) =>
          `${event.action} · ${event.entityType} · ${event.createdAt.toLocaleString("pt-BR")}`,
      ),
      generatedAt: new Date().toISOString(),
      metrics: [
        {
          delta: `${formatNumber(activeUsers)} ativos`,
          icon: "message",
          label: "Usuários cadastrados",
          tone: "brand",
          value: formatNumber(totalUsers),
        },
        {
          delta: `${formatNumber(totalCompanies)} organizações`,
          icon: "spark",
          label: "Organizações",
          tone: "success",
          value: formatNumber(totalCompanies),
        },
        {
          delta: "catálogo central",
          icon: "chart",
          label: "Produtos cadastrados",
          tone: "brand",
          value: formatNumber(totalApps),
        },
        {
          delta: licenseTypeSummary || "sem tipos",
          icon: "check",
          label: "Licenças ativas",
          tone: "success",
          value: formatNumber(activeLicenses),
        },
        {
          delta: "autorizados",
          icon: "bolt",
          label: "Dispositivos ativos",
          tone: "warning",
          value: formatNumber(activeDevices),
        },
        {
          delta: `${formatNumber(downloads)} downloads`,
          icon: "refresh",
          label: "Feedbacks recebidos",
          tone: "danger",
          value: formatNumber(feedbacks),
        },
      ],
      modules: fallbackOverview().modules,
      permissions: adminRolePolicy,
      rows: [
        {
          id: "users",
          meta: `${formatNumber(activeUsers)} ativos`,
          name: "Usuários",
          owner: "NEXACT ID",
          status: "Operacional",
        },
        {
          id: "licenses",
          meta: `${formatNumber(activeLicenses)} ativas`,
          name: "Licenças",
          owner: "Licensing Core",
          status: "Operacional",
        },
        {
          id: "devices",
          meta: `${formatNumber(activeDevices)} ativos`,
          name: "Dispositivos",
          owner: "Device Core",
          status: "Operacional",
        },
      ],
    });
  },
};
