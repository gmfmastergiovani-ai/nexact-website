export const testStrategy = {
  e2e: {
    candidates: ["Playwright"],
    scope: ["public navigation", "client portal navigation", "auth flows"],
  },
  integration: {
    candidates: ["Vitest", "Next route handler tests"],
    scope: ["API routes", "repositories", "service orchestration"],
  },
  unit: {
    candidates: ["Vitest"],
    scope: ["domain rules", "services", "security helpers", "event handlers"],
  },
} as const;
