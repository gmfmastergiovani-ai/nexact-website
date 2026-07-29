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
