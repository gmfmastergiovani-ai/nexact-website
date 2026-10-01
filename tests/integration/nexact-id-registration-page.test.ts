import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

describe("NEXACT ID public registration page", () => {
  const action = read("src/app/cadastro/actions.ts");
  const form = read("src/app/cadastro/CadastroForm.tsx");
  const page = read("src/app/cadastro/page.tsx");

  it("uses the canonical NEXACT ID registration authority", () => {
    expect(action).toContain("nexactIdRegisterSchema");
    expect(action).toContain("nexactIdService.register");
    expect(action).toContain('requestHeaders.get("x-forwarded-for")');
  });

  it("never returns or persists authentication secrets in the browser", () => {
    expect(action).not.toContain("accessToken:");
    expect(action).not.toContain("refreshToken:");
    expect(form).not.toContain("localStorage");
    expect(form).not.toContain("sessionStorage");
  });

  it("provides accessible validation and pending feedback", () => {
    expect(action).toContain("Informe um endereço de e-mail válido.");
    expect(form).toContain('aria-live="polite"');
    expect(form).toContain('role="alert"');
    expect(form).toContain("disabled={pending}");
    expect(form).toContain('autoComplete="new-password"');
  });

  it("keeps the account page private from search indexing", () => {
    expect(page).toContain("robots: { follow: false, index: false }");
    expect(page).toContain("<CadastroForm />");
  });
});
