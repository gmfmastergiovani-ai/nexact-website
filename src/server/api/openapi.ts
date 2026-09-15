import { centralApiModules, platformApiVersion } from "./platform-api";

const jsonResponse = {
  content: {
    "application/json": {
      schema: {
        properties: {
          data: {},
          meta: {
            properties: {
              apiVersion: { example: platformApiVersion, type: "string" },
              generatedAt: { format: "date-time", type: "string" },
              requestId: { type: "string" },
            },
            type: "object",
          },
          ok: { example: true, type: "boolean" },
        },
        required: ["ok", "data", "meta"],
        type: "object",
      },
    },
  },
  description: "Resposta padronizada da Plataforma NEXACT.",
};

const errorResponse = {
  content: {
    "application/json": {
      schema: {
        properties: {
          error: {
            properties: {
              code: { type: "string" },
              details: { type: "object" },
              message: { type: "string" },
            },
            required: ["code", "message"],
            type: "object",
          },
          ok: { example: false, type: "boolean" },
        },
        required: ["ok", "error"],
        type: "object",
      },
    },
  },
  description: "Erro padronizado.",
};

export const platformOpenApiDocument = {
  info: {
    description:
      "APIs centrais oficiais da Plataforma NEXACT para NexactCAD, NEXACT Admin, Website institucional e futuros produtos.",
    title: "NEXACT Platform Central APIs",
    version: platformApiVersion,
  },
  openapi: "3.1.0",
  paths: {
    "/api/v1": {
      get: {
        responses: { "200": jsonResponse },
        summary: "Manifesto versionado das APIs centrais.",
        tags: ["Platform"],
      },
    },
    "/api/v1/apps": {
      get: {
        parameters: [
          { in: "query", name: "page", schema: { type: "integer" } },
          { in: "query", name: "limit", schema: { type: "integer" } },
          { in: "query", name: "q", schema: { type: "string" } },
          { in: "query", name: "sort", schema: { type: "string" } },
          { in: "query", name: "order", schema: { enum: ["asc", "desc"] } },
        ],
        responses: { "200": jsonResponse },
        summary: "Lista aplicativos/produtos oficiais.",
        tags: ["Products"],
      },
    },
    "/api/v1/devices": {
      get: {
        responses: { "200": jsonResponse, "401": errorResponse },
        security: [{ bearerAuth: [] }],
        summary: "Lista dispositivos do usuário autenticado.",
        tags: ["Devices"],
      },
      post: {
        responses: { "200": jsonResponse, "400": errorResponse },
        security: [{ bearerAuth: [] }],
        summary: "Registra dispositivo autorizado.",
        tags: ["Devices"],
      },
    },
    "/api/v1/developer-portal": {
      get: {
        parameters: [
          {
            in: "query",
            name: "q",
            schema: { type: "string" },
          },
        ],
        responses: { "200": jsonResponse },
        summary:
          "Retorna índice do Portal do Desenvolvedor, documentação de APIs, guias, arquitetura e versões.",
        tags: ["Documentation"],
      },
    },
    "/api/v1/distribution": {
      get: {
        parameters: [
          { in: "query", name: "product", schema: { type: "string" } },
          {
            in: "query",
            name: "platform",
            schema: {
              enum: ["windows", "macos", "linux", "android", "ios", "web"],
            },
          },
          {
            in: "query",
            name: "channel",
            schema: { enum: ["stable", "beta", "preview", "development"] },
          },
        ],
        responses: { "200": jsonResponse },
        summary: "Catálogo oficial de distribuição de software.",
        tags: ["downloads"],
      },
    },
    "/api/v1/distribution/installers": {
      get: {
        responses: { "200": jsonResponse },
        summary: "Lista instaladores disponíveis ou preparados.",
        tags: ["downloads"],
      },
    },
    "/api/v1/distribution/releases": {
      get: {
        responses: { "200": jsonResponse },
        summary: "Lista releases, canais e release notes.",
        tags: ["downloads"],
      },
    },
    "/api/v1/downloads": {
      get: {
        parameters: [
          { in: "query", name: "q", schema: { type: "string" } },
          { in: "query", name: "product", schema: { type: "string" } },
          {
            in: "query",
            name: "platform",
            schema: {
              enum: ["windows", "macos", "linux", "android", "ios", "web"],
            },
          },
          {
            in: "query",
            name: "channel",
            schema: { enum: ["stable", "beta", "preview", "development"] },
          },
          {
            in: "query",
            name: "access",
            schema: {
              enum: ["public", "authenticated", "license", "admin"],
            },
          },
        ],
        responses: { "200": jsonResponse },
        summary:
          "Central oficial de downloads com filtros, recomendados, histórico e controle de acesso preparado.",
        tags: ["downloads"],
      },
    },
    "/api/v1/downloads/latest": {
      get: {
        responses: { "200": jsonResponse },
        summary: "Retorna a versão recomendada mais recente.",
        tags: ["downloads"],
      },
    },
    "/api/v1/downloads/history": {
      get: {
        responses: { "200": jsonResponse },
        summary: "Lista histórico de versões disponíveis por produto.",
        tags: ["downloads"],
      },
    },
    "/api/v1/downloads/{id}": {
      get: {
        responses: {
          "200": jsonResponse,
          "302": { description: "Redirecionamento para arquivo público." },
          "401": errorResponse,
          "403": errorResponse,
          "404": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary:
          "Solicita download e aplica autorização por sessão, licença ou perfil administrativo quando necessário.",
        tags: ["downloads"],
      },
    },
    "/api/v1/feedbacks": {
      get: {
        parameters: [
          { in: "query", name: "q", schema: { type: "string" } },
          {
            in: "query",
            name: "filter[status]",
            schema: {
              enum: [
                "new",
                "in-review",
                "in-development",
                "resolved",
                "published",
                "archived",
              ],
            },
          },
          {
            in: "query",
            name: "filter[category]",
            schema: {
              enum: [
                "bug",
                "suggestion",
                "question",
                "praise",
                "performance",
                "interface",
                "licensing",
                "update",
                "other",
              ],
            },
          },
        ],
        responses: { "200": jsonResponse },
        summary: "Lista feedbacks recebidos pela plataforma.",
        tags: ["feedback"],
      },
      post: {
        responses: {
          "201": jsonResponse,
          "400": errorResponse,
        },
        summary:
          "Recebe feedback com origem técnica, categoria, prioridade e anexos preparados.",
        tags: ["feedback"],
      },
    },
    "/api/v1/founders/interest": {
      post: {
        requestBody: {
          content: {
            "application/json": {
              schema: {
                properties: {
                  area: { maxLength: 120, minLength: 2, type: "string" },
                  consent: { const: true, type: "boolean" },
                  email: { format: "email", maxLength: 254, type: "string" },
                  message: { maxLength: 1000, type: "string" },
                  name: { maxLength: 120, minLength: 2, type: "string" },
                  website: {
                    description:
                      "Honeypot anti-abuse; deve permanecer vazio para envios humanos.",
                    maxLength: 120,
                    type: "string",
                  },
                },
                required: ["name", "email", "area", "consent"],
                type: "object",
              },
            },
          },
          required: true,
        },
        responses: {
          "200": jsonResponse,
          "400": errorResponse,
          "429": errorResponse,
        },
        summary:
          "Registra interesse público no NEXACT Founders sem criar candidatura, HOLD, Founder Number ou admissão.",
        tags: ["feedback"],
      },
    },
    "/api/admin/founders/interests": {
      get: {
        parameters: [
          { in: "query", name: "q", schema: { type: "string" } },
          {
            in: "query",
            name: "status",
            schema: {
              enum: [
                "INTERESTED",
                "CONTACTED",
                "INVITED_TO_PILOT",
                "CONVERTED_TO_APPLICATION",
                "ARCHIVED",
              ],
            },
          },
        ],
        responses: {
          "200": jsonResponse,
          "401": errorResponse,
          "403": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary:
          "Lista a Interest List do NEXACT Founders para seleção manual do Pilot Batch 01.",
        tags: ["Admin Founders"],
      },
    },
    "/api/admin/founders/interests/{id}/invite": {
      post: {
        responses: {
          "200": jsonResponse,
          "400": errorResponse,
          "401": errorResponse,
          "403": errorResponse,
          "404": errorResponse,
          "409": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary:
          "Convida um interessado para o Controlled Pilot sem criar candidatura, HOLD, Founder Number ou admissão.",
        tags: ["Admin Founders"],
      },
    },
    "/api/admin/founders/interests/{id}/convert": {
      post: {
        responses: {
          "200": jsonResponse,
          "400": errorResponse,
          "401": errorResponse,
          "403": errorResponse,
          "404": errorResponse,
          "409": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary:
          "Converte um interesse em Founder Application controlada com origem CONTROLLED_PILOT_INTEREST_LIST.",
        tags: ["Admin Founders"],
      },
    },
    "/api/admin/founders/interests/{id}/archive": {
      post: {
        responses: {
          "200": jsonResponse,
          "400": errorResponse,
          "401": errorResponse,
          "403": errorResponse,
          "404": errorResponse,
          "409": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary:
          "Arquiva um registro da Interest List preservando histórico e sem alterar o Founding 100.",
        tags: ["Admin Founders"],
      },
    },
    "/api/v1/organizations": {
      get: {
        parameters: [
          { in: "query", name: "q", schema: { type: "string" } },
          { in: "query", name: "sort", schema: { type: "string" } },
          { in: "query", name: "order", schema: { enum: ["asc", "desc"] } },
        ],
        responses: { "200": jsonResponse },
        summary: "Lista organizações, empresas e workspaces.",
        tags: ["organizations"],
      },
    },
    "/api/v1/organizations/invitations/accept": {
      post: {
        requestBody: {
          content: {
            "application/json": {
              schema: {
                properties: { token: { type: "string" } },
                required: ["token"],
                type: "object",
              },
            },
          },
          required: true,
        },
        responses: {
          "200": jsonResponse,
          "400": errorResponse,
          "409": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary: "Aceita convite de organização e vincula ao NEXACT ID.",
        tags: ["organizations"],
      },
    },
    "/api/v1/organizations/invitations/decline": {
      post: {
        requestBody: {
          content: {
            "application/json": {
              schema: {
                properties: { token: { type: "string" } },
                required: ["token"],
                type: "object",
              },
            },
          },
          required: true,
        },
        responses: {
          "200": jsonResponse,
          "400": errorResponse,
          "409": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary: "Recusa convite de organização.",
        tags: ["organizations"],
      },
    },
    "/api/v1/telemetry/consent": {
      get: {
        parameters: [
          {
            in: "query",
            name: "appId",
            required: true,
            schema: { type: "string" },
          },
          {
            in: "query",
            name: "subjectId",
            required: true,
            schema: { type: "string" },
          },
        ],
        responses: { "200": jsonResponse, "400": errorResponse },
        summary: "Consulta consentimento de telemetria opt-in.",
        tags: ["telemetry"],
      },
      post: {
        responses: { "201": jsonResponse, "400": errorResponse },
        summary: "Registra aceite, recusa ou revogação de telemetria.",
        tags: ["telemetry"],
      },
    },
    "/api/v1/telemetry/events": {
      post: {
        responses: {
          "201": jsonResponse,
          "400": errorResponse,
          "403": errorResponse,
        },
        summary:
          "Registra evento técnico somente quando há consentimento aceito.",
        tags: ["telemetry"],
      },
    },
    "/api/v1/telemetry/reports": {
      post: {
        responses: {
          "201": jsonResponse,
          "400": errorResponse,
          "403": errorResponse,
        },
        summary:
          "Recebe relatório diagnóstico manual após pré-visualização do usuário.",
        tags: ["telemetry"],
      },
    },
    "/api/admin/users": {
      get: {
        parameters: [
          { in: "query", name: "q", schema: { type: "string" } },
          {
            in: "query",
            name: "status",
            schema: {
              enum: ["active", "inactive", "pending", "suspended", "archived"],
            },
          },
          { in: "query", name: "organization", schema: { type: "string" } },
        ],
        responses: {
          "200": jsonResponse,
          "401": errorResponse,
          "403": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary: "Lista usuários para governança administrativa.",
        tags: ["Admin Identity"],
      },
    },
    "/api/admin/organizations": {
      get: {
        responses: {
          "200": jsonResponse,
          "401": errorResponse,
          "403": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary: "Lista organizações para governança administrativa.",
        tags: ["Admin Identity"],
      },
      post: {
        responses: {
          "200": jsonResponse,
          "400": errorResponse,
          "401": errorResponse,
          "403": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary: "Cria organização vinculada ao NEXACT ID.",
        tags: ["Admin Identity"],
      },
    },
    "/api/admin/organizations/teams": {
      get: {
        responses: {
          "200": jsonResponse,
          "401": errorResponse,
          "403": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary: "Lista equipes organizacionais.",
        tags: ["Admin Identity"],
      },
      post: {
        responses: {
          "200": jsonResponse,
          "400": errorResponse,
          "401": errorResponse,
          "403": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary: "Cria equipe dentro de uma organização.",
        tags: ["Admin Identity"],
      },
    },
    "/api/admin/organizations/invitations": {
      get: {
        responses: {
          "200": jsonResponse,
          "401": errorResponse,
          "403": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary: "Lista convites organizacionais.",
        tags: ["Admin Identity"],
      },
      post: {
        responses: {
          "200": jsonResponse,
          "400": errorResponse,
          "401": errorResponse,
          "403": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary: "Convida usuário para organização por e-mail.",
        tags: ["Admin Identity"],
      },
    },
    "/api/admin/organizations/members/{id}": {
      patch: {
        responses: {
          "200": jsonResponse,
          "400": errorResponse,
          "401": errorResponse,
          "403": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary: "Atualiza papel, equipe ou status de membro.",
        tags: ["Admin Identity"],
      },
    },
    "/api/v1/licensing/validate": {
      post: {
        responses: {
          "200": jsonResponse,
          "400": errorResponse,
          "401": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary: "Valida acesso/licença de um produto.",
        tags: ["Licensing"],
      },
    },
    "/api/v1/plans": {
      get: {
        parameters: [
          { in: "query", name: "q", schema: { type: "string" } },
          {
            in: "query",
            name: "type",
            schema: {
              enum: [
                "free",
                "beta",
                "trial",
                "monthly",
                "annual",
                "lifetime",
                "corporate",
                "educational",
                "custom",
              ],
            },
          },
        ],
        responses: { "200": jsonResponse },
        summary: "Lista planos comerciais do catálogo central.",
        tags: ["Licensing"],
      },
    },
    "/api/admin/products": {
      get: {
        responses: {
          "200": jsonResponse,
          "401": errorResponse,
          "403": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary: "Lista produtos, serviços e módulos do catálogo central.",
        tags: ["Admin Catalog"],
      },
      post: {
        responses: {
          "200": jsonResponse,
          "400": errorResponse,
          "401": errorResponse,
          "403": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary: "Cria produto, serviço ou módulo no catálogo central.",
        tags: ["Admin Catalog"],
      },
    },
    "/api/admin/plans": {
      get: {
        responses: {
          "200": jsonResponse,
          "401": errorResponse,
          "403": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary: "Lista planos, benefícios e recursos comerciais.",
        tags: ["Admin Catalog"],
      },
      post: {
        responses: {
          "200": jsonResponse,
          "400": errorResponse,
          "401": errorResponse,
          "403": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary: "Cria plano comercial no catálogo central.",
        tags: ["Admin Catalog"],
      },
    },
    "/api/admin/catalog/features": {
      get: {
        responses: {
          "200": jsonResponse,
          "401": errorResponse,
          "403": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary: "Lista recursos funcionais dos produtos.",
        tags: ["Admin Catalog"],
      },
      post: {
        responses: {
          "200": jsonResponse,
          "400": errorResponse,
          "401": errorResponse,
          "403": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary: "Cria recurso funcional associado a um produto.",
        tags: ["Admin Catalog"],
      },
    },
    "/api/admin/catalog/packages": {
      get: {
        responses: {
          "200": jsonResponse,
          "401": errorResponse,
          "403": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary: "Lista pacotes comerciais com múltiplos produtos.",
        tags: ["Admin Catalog"],
      },
      post: {
        responses: {
          "200": jsonResponse,
          "400": errorResponse,
          "401": errorResponse,
          "403": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary: "Cria pacote comercial com produtos e planos.",
        tags: ["Admin Catalog"],
      },
    },
    "/api/admin/catalog/plan-features": {
      post: {
        responses: {
          "200": jsonResponse,
          "400": errorResponse,
          "401": errorResponse,
          "403": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary: "Associa recurso de produto a um plano comercial.",
        tags: ["Admin Catalog"],
      },
    },
    "/api/v1/updates/check": {
      post: {
        requestBody: {
          content: {
            "application/json": {
              schema: {
                properties: {
                  channel: {
                    enum: ["stable", "beta", "preview", "development"],
                  },
                  currentVersion: { example: "0.1.0", type: "string" },
                  platform: {
                    enum: [
                      "windows",
                      "macos",
                      "linux",
                      "android",
                      "ios",
                      "web",
                    ],
                  },
                  product: { example: "nexactcad", type: "string" },
                },
                required: ["product"],
                type: "object",
              },
            },
          },
          required: true,
        },
        responses: { "200": jsonResponse, "400": errorResponse },
        summary:
          "Verifica atualização disponível e retorna manifesto assinado.",
        tags: ["updates"],
      },
    },
    "/api/admin/releases": {
      get: {
        responses: { "200": jsonResponse, "401": errorResponse },
        security: [{ bearerAuth: [] }],
        summary: "Lista releases para administração.",
        tags: ["Admin Releases"],
      },
      post: {
        responses: {
          "200": jsonResponse,
          "400": errorResponse,
          "401": errorResponse,
          "403": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary: "Cria uma nova release administrativa.",
        tags: ["Admin Releases"],
      },
    },
    "/api/admin/releases/{id}/publish": {
      post: {
        responses: { "200": jsonResponse, "401": errorResponse },
        security: [{ bearerAuth: [] }],
        summary: "Publica uma release.",
        tags: ["Admin Releases"],
      },
    },
    "/api/admin/feedback": {
      get: {
        responses: {
          "200": jsonResponse,
          "401": errorResponse,
          "403": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary: "Lista feedbacks para triagem administrativa.",
        tags: ["Admin Feedback"],
      },
      post: {
        responses: {
          "200": jsonResponse,
          "400": errorResponse,
          "401": errorResponse,
          "403": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary: "Cria feedback administrativamente.",
        tags: ["Admin Feedback"],
      },
    },
    "/api/admin/downloads": {
      get: {
        responses: {
          "200": jsonResponse,
          "401": errorResponse,
          "403": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary: "Lista a Central de Downloads para operação administrativa.",
        tags: ["Admin Downloads"],
      },
    },
    "/api/admin/feedback/{id}": {
      get: {
        responses: {
          "200": jsonResponse,
          "401": errorResponse,
          "403": errorResponse,
          "404": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary: "Consulta feedback detalhado.",
        tags: ["Admin Feedback"],
      },
      patch: {
        responses: {
          "200": jsonResponse,
          "400": errorResponse,
          "401": errorResponse,
          "403": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary: "Atualiza status, prioridade, categoria e observação interna.",
        tags: ["Admin Feedback"],
      },
      delete: {
        responses: {
          "200": jsonResponse,
          "401": errorResponse,
          "403": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary: "Arquiva feedback.",
        tags: ["Admin Feedback"],
      },
    },
    "/api/admin/feedback/{id}/history": {
      get: {
        responses: {
          "200": jsonResponse,
          "401": errorResponse,
          "403": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary: "Lista histórico, observações internas e auditoria.",
        tags: ["Admin Feedback"],
      },
    },
    "/api/admin/iam/roles": {
      get: {
        responses: {
          "200": jsonResponse,
          "401": errorResponse,
          "403": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary: "Lista papéis, heranças e contadores do IAM/RBAC.",
        tags: ["Admin IAM"],
      },
      post: {
        responses: {
          "200": jsonResponse,
          "400": errorResponse,
          "401": errorResponse,
          "403": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary: "Cria papel customizado com permissões e heranças.",
        tags: ["Admin IAM"],
      },
    },
    "/api/admin/iam/permissions": {
      get: {
        responses: {
          "200": jsonResponse,
          "401": errorResponse,
          "403": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary: "Lista permissões oficiais por módulo, ação e escopo.",
        tags: ["Admin IAM"],
      },
    },
    "/api/admin/iam/assignments": {
      post: {
        responses: {
          "200": jsonResponse,
          "400": errorResponse,
          "401": errorResponse,
          "403": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary: "Atribui papel a usuário com escopo e validade opcionais.",
        tags: ["Admin IAM"],
      },
    },
    "/api/admin/iam/role-permissions": {
      post: {
        responses: {
          "200": jsonResponse,
          "400": errorResponse,
          "401": errorResponse,
          "403": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary: "Associa permissão a papel com efeito allow ou deny.",
        tags: ["Admin IAM"],
      },
    },
    "/api/admin/iam/bootstrap": {
      post: {
        responses: {
          "200": jsonResponse,
          "401": errorResponse,
          "403": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary: "Sincroniza catálogo oficial de papéis e permissões.",
        tags: ["Admin IAM"],
      },
    },
    "/api/admin/iam/roles/{id}/duplicate": {
      post: {
        responses: {
          "200": jsonResponse,
          "400": errorResponse,
          "401": errorResponse,
          "403": errorResponse,
          "404": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary: "Clona papel existente para evolução segura.",
        tags: ["Admin IAM"],
      },
    },
    "/api/admin/observability": {
      get: {
        responses: {
          "200": jsonResponse,
          "401": errorResponse,
          "403": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary: "Painel central de saúde, métricas, logs, eventos e alertas.",
        tags: ["Admin Observability"],
      },
    },
    "/api/admin/observability/alerts": {
      get: {
        responses: {
          "200": jsonResponse,
          "401": errorResponse,
          "403": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary: "Lista alertas operacionais.",
        tags: ["Admin Observability"],
      },
      post: {
        responses: {
          "200": jsonResponse,
          "400": errorResponse,
          "401": errorResponse,
          "403": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary: "Cria alerta operacional para tratamento futuro.",
        tags: ["Admin Observability"],
      },
    },
    "/api/admin/observability/audit": {
      get: {
        responses: {
          "200": jsonResponse,
          "401": errorResponse,
          "403": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary: "Lista eventos permanentes de auditoria.",
        tags: ["Admin Observability"],
      },
    },
    "/api/admin/observability/logs": {
      get: {
        responses: {
          "200": jsonResponse,
          "401": errorResponse,
          "403": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary: "Lista logs técnicos com serviço, severidade e request id.",
        tags: ["Admin Observability"],
      },
    },
    "/api/admin/observability/metrics": {
      post: {
        responses: {
          "200": jsonResponse,
          "400": errorResponse,
          "401": errorResponse,
          "403": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary: "Registra métrica operacional.",
        tags: ["Admin Observability"],
      },
    },
    "/api/admin/telemetry": {
      get: {
        responses: {
          "200": jsonResponse,
          "401": errorResponse,
          "403": errorResponse,
        },
        security: [{ bearerAuth: [] }],
        summary:
          "Painel administrativo agregado de telemetria, diagnóstico e opt-ins.",
        tags: ["Admin Observability"],
      },
    },
    "/api/v1/nexact-id/login": {
      post: {
        responses: { "200": jsonResponse, "401": errorResponse },
        summary: "Autentica usuário via NEXACT ID.",
        tags: ["Authentication"],
      },
    },
    "/api/v1/openapi.json": {
      get: {
        responses: { "200": jsonResponse },
        summary: "Documento OpenAPI da plataforma.",
        tags: ["Documentation"],
      },
    },
  },
  servers: [
    {
      description: "Produção",
      url: "https://www.nexact.com.br",
    },
  ],
  tags: centralApiModules.map((module) => ({
    description: module.description,
    name: module.key,
  })),
  components: {
    securitySchemes: {
      bearerAuth: {
        bearerFormat: "JWT",
        scheme: "bearer",
        type: "http",
      },
    },
  },
} as const;
