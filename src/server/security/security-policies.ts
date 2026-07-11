export const securityPolicies = {
  cors: {
    allowedOrigins: ["self"],
    credentials: true,
  },
  csrf: {
    enabledForMutations: true,
    strategy: "double-submit-cookie",
  },
  headers: {
    contentSecurityPolicy: "prepared",
    frameOptions: "DENY",
    referrerPolicy: "strict-origin-when-cross-origin",
  },
  rateLimit: {
    apiWindowSeconds: 60,
    maxRequestsPerWindow: 120,
  },
  sanitization: {
    htmlInput: "escape-or-strip",
    sql: "parameterized-queries",
  },
  validation: {
    boundary: "api-route",
    schemaLibrary: "planned-zod",
  },
} as const;

export const isValidKebabSlug = (value: string) =>
  /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
