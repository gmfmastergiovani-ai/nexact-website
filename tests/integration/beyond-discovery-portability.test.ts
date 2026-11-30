import { describe, it, expect, vi, afterEach } from "vitest";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import {
  parseBdDeployment,
  createBdUrls,
  bdBuildEnvironment,
} from "../../src/features/beyond-discovery/deployment-config";
afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});
describe("BD portable deployment", () => {
  it.each([
    ["host", "/beyonddiscovery"],
    ["standalone", "/"],
  ])("defaults %s", (mode, base) => {
    const c = parseBdDeployment({ BD_DEPLOYMENT_MODE: mode });
    expect(c.basePath).toBe(base);
    expect(c.cookiePath).toBe(base);
  });
  it("normalizes nested routes and encodes segments", () => {
    const u = createBdUrls(
      parseBdDeployment({
        BD_BASE_PATH: "/field/archive/",
        BD_PUBLIC_ORIGIN: "https://example.org/",
      }),
    );
    expect(u.href()).toBe("/field/archive");
    expect(u.href("archive", "BD 101")).toBe("/field/archive/archive/BD%20101");
    expect(u.absoluteUrl("record", "fa-01")).toBe(
      "https://example.org/field/archive/record/fa-01",
    );
    expect(() => u.href("/field/archive/x")).toThrow();
  });
  it("root URLs and assets have one slash", () => {
    const u = createBdUrls(
      parseBdDeployment({
        BD_DEPLOYMENT_MODE: "standalone",
        BD_PUBLIC_ORIGIN: "https://example.org",
        BD_ASSET_BASE: "/",
      }),
    );
    expect(u.href()).toBe("/");
    expect(u.absoluteUrl("archive", "bd-101")).toBe(
      "https://example.org/archive/bd-101",
    );
    expect(u.assetUrl("mark.svg")).toBe("/mark.svg");
  });
  it.each(["//evil", "/../x", "/a?b", "/a#b", "/a\\b", "/a//b"])(
    "rejects unsafe path %s",
    (p) => expect(() => parseBdDeployment({ BD_BASE_PATH: p })).toThrow(),
  );
  it.each([
    "https://user:pass@example.org",
    "https://example.org/path",
    "https://example.org/?q=x",
    "https://example.org/#x",
    "ftp://example.org",
    "http://example.org",
  ])("rejects risky production origin %s", (p) =>
    expect(() =>
      parseBdDeployment({
        BD_PUBLIC_ORIGIN: p,
        NODE_ENV: "production",
        BD_ALLOW_LOCAL_HTTP: "1",
      }),
    ).toThrow(),
  );
  it("local HTTP needs explicit harness opt-in", () => {
    expect(() =>
      parseBdDeployment({
        BD_PUBLIC_ORIGIN: "http://127.0.0.1:3114",
        NODE_ENV: "production",
      }),
    ).toThrow();
    expect(
      parseBdDeployment({
        BD_PUBLIC_ORIGIN: "http://127.0.0.1:3114",
        NODE_ENV: "production",
        BD_ALLOW_LOCAL_HTTP: "1",
      }).publicOrigin,
    ).toContain("3114");
  });
  it("requires coherent mode, cookies, canonical and mail", () => {
    for (const env of [
      { BD_DEPLOYMENT_MODE: "bad" },
      { BD_DEPLOYMENT_MODE: "standalone", BD_BASE_PATH: "/bd" },
      { BD_BASE_PATH: "/bd", BD_COOKIE_PATH: "/other" },
      { BD_CANONICAL_HOST: "example.org" },
      { BD_SUPPORT_EMAIL: "bad\r\nmail" },
    ])
      expect(() => parseBdDeployment(env)).toThrow();
    expect(
      parseBdDeployment({ BD_BASE_PATH: "/field/bd", BD_COOKIE_PATH: "/field" })
        .cookiePath,
    ).toBe("/field");
  });
  it("supports explicit CDN assets and rejects unsafe assets", () => {
    expect(
      createBdUrls(
        parseBdDeployment({ BD_ASSET_BASE: "https://assets.example.org/bd/" }),
      ).assetUrl("mark.svg"),
    ).toBe("https://assets.example.org/bd/mark.svg");
    for (const p of [
      "//evil.org",
      "https://user:pass@example.org",
      "https://example.org/?secret=x",
    ])
      expect(() => parseBdDeployment({ BD_ASSET_BASE: p })).toThrow();
  });
  it("rejects traversal and absolute paths passed to URL helpers", () => {
    const u = createBdUrls(parseBdDeployment());
    for (const p of ["..", "https://evil.org", "a?b", "a#b", "a\\b"])
      expect(() => u.href(p)).toThrow();
    expect(() => u.absoluteUrl()).toThrow();
  });
  it("public build allowlist excludes credentials and host settings", () => {
    const env = bdBuildEnvironment({
      BD_PROGRESS_SECRET: "secret",
      DATABASE_URL: "postgres-secret",
      NEXACT_SECRET: "host",
    });
    expect(JSON.stringify(env)).not.toMatch(/secret|postgres/);
    expect(Object.keys(env).every((k) => k.startsWith("NEXT_PUBLIC_BD_"))).toBe(
      true,
    );
  });
  it.each([
    ["host", "/beyonddiscovery"],
    ["standalone", "/"],
  ])("metadata and cookies follow %s", async (mode, base) => {
    vi.stubEnv("NEXT_PUBLIC_BD_DEPLOYMENT_MODE", mode);
    vi.stubEnv("NEXT_PUBLIC_BD_BASE_PATH", base);
    vi.stubEnv("NEXT_PUBLIC_BD_COOKIE_PATH", base);
    vi.stubEnv("NEXT_PUBLIC_BD_PUBLIC_ORIGIN", "https://example.org");
    vi.stubEnv("NODE_ENV", "production");
    const { bdMetadata } =
      await import("../../src/features/beyond-discovery/brand-metadata");
    const { bdCookieOptions } =
      await import("../../src/features/beyond-discovery/cookie-policy");
    expect(String(bdMetadata.metadataBase)).toBe("https://example.org/");
    expect(bdMetadata.openGraph).toMatchObject({
      url: "https://example.org" + base,
    });
    expect(bdMetadata.alternates).toBeUndefined();
    expect(bdCookieOptions()).toMatchObject({
      path: base,
      httpOnly: true,
      secure: true,
      sameSite: "lax",
    });
    expect(bdCookieOptions()).not.toHaveProperty("domain");
  });
  it("runtime passes boundary audit; injected host dependencies fail", () => {
    const script = resolve("scripts/bd-web-06-portability-check.mjs");
    const good = spawnSync(process.execPath, [script], { encoding: "utf8" });
    expect(good.status, good.stdout + good.stderr).toBe(0);
    const dir = mkdtempSync(join(tmpdir(), "bd-boundary-"));
    try {
      writeFileSync(
        join(dir, "bad.ts"),
        'import x from "@/components/SiteChrome"; const url="https://nexact.com.br/beyonddiscovery/archive";',
      );
      const bad = spawnSync(process.execPath, [script, dir], {
        encoding: "utf8",
      });
      expect(bad.status).toBe(1);
      expect(bad.stdout).toContain("import-boundary");
      expect(bad.stdout).toContain("host-string");
      expect(bad.stdout).toContain("literal-base");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
