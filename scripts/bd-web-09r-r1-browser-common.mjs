import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { randomUUID, randomBytes } from "node:crypto";
import assert from "node:assert/strict";
import { loadAccountTools } from "./bd-web-07-runtime.mjs";
import { loadPlaytestTools } from "./bd-web-09r-r1-runtime.mjs";
const require = createRequire(import.meta.url),
  { chromium } = require(process.env.BD_PLAYWRIGHT_MODULE || "playwright");
const u = new URL(process.env.DATABASE_URL);
assert.equal(u.hostname, "127.0.0.1");
assert.equal(u.port, "55432");
assert.equal(u.pathname, "/bd_web04_test");
process.env.BD_RUNTIME_ENV = "isolated-test";
process.env.NEXT_PUBLIC_BD_PUBLIC_ORIGIN = "http://127.0.0.1:3116";
process.env.BD_ALLOW_LOCAL_HTTP = "1";
process.env.BD_PLAYTEST_SECRET ||= randomBytes(32).toString("hex");
const { AccountService, progressDatabase } = loadAccountTools(),
  { reportPlaytests } = loadPlaytestTools();
export async function runGuidance({
  mode = "host",
  playtest = false,
  widths = [390, 768, 1440],
  noHints = false,
} = {}) {
  const db = progressDatabase(),
    messages = [],
    service = new AccountService(db, {
      async send(mail) {
        messages.push(mail);
      },
    });
  const out = resolve(
    "docs/bd-web-09r-r1/evidence/" +
      (playtest ? "playtest" : "guidance") +
      "/" +
      mode +
      (noHints ? "-without-hints" : ""),
  );
  await mkdir(out, { recursive: true });
  const port = mode === "host" ? 3116 : 3117,
    base = mode === "host" ? "/beyonddiscovery" : "",
    origin = "http://127.0.0.1:" + port,
    root = origin + base,
    shell = root + "/archive/bd-101";
  const results = [],
    logs = [],
    ptIds = [],
    accountIds = [],
    batchIds = [];
  const {
    hintCopy,
  } = require("../src/features/beyond-discovery/hints.server.ts");
  const before = await db.bdPlaytestEvent.count();
  const server = spawn(
    process.execPath,
    [
      require.resolve("next/dist/bin/next"),
      "start",
      "--hostname",
      "127.0.0.1",
      "--port",
      String(port),
    ],
    {
      cwd: join(tmpdir(), "bd-web09r-r1-" + mode),
      windowsHide: true,
      env: {
        ...process.env,
        NODE_ENV: "production",
        BD_TEST_LEGACY_ENTITLEMENT: "",
        BD_PROGRESS_REPOSITORY: "postgres",
        BD_PLAYTEST_MODE: playtest ? "on" : "off",
      },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  server.stdout.on("data", (b) => logs.push(String(b)));
  server.stderr.on("data", (b) => logs.push(String(b)));
  const browser = await chromium.launch({ channel: "msedge", headless: true });
  try {
    let ready = false;
    for (let i = 0; i < 80; i++) {
      try {
        if ((await fetch(root || origin)).ok) {
          ready = true;
          break;
        }
      } catch {}
      await new Promise((r) => setTimeout(r, 500));
    }
    assert(ready, "server readiness");
    for (const width of widths) {
      const viewport = {
        width,
        height: width === 390 ? 844 : width === 768 ? 1024 : 900,
      };
      const email = "bd08-" + randomUUID() + "@example.test",
        password = "Isolated browser phrase 2026!";
      await service.register(email, password);
      const account = await db.bdAccount.findUniqueOrThrow({
        where: { normalizedEmail: email },
      });
      accountIds.push(account.id);
      await service.consumeEmailToken(
        new URL(
          messages.find((m) => m.to === email && m.purpose === "verify").url,
        ).searchParams.get("token"),
        "verify",
      );
      const loginToken = await service.login(email, password),
        batch = await service.batch(
          "BD-101",
          1,
          "BD08 synthetic browser " + randomUUID(),
          true,
        );
      batchIds.push(batch.batchId);
      await service.redeem(loginToken, batch.codes[0]);
      await service.logout(loginToken);
      const context = await browser.newContext({
          viewport,
          reducedMotion: "reduce",
          hasTouch: true,
        }),
        page = await context.newPage(),
        errors = [],
        network = [];
      page.setDefaultTimeout(45000);
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("request", (r) =>
        network.push({ url: r.url(), method: r.method() }),
      );
      const readyPage = () =>
        page.locator(".bd-workspace[data-authority-ready=true]").waitFor();
      async function login() {
        await page.goto(root + "/account/login");
        await page.locator("[name=email]").fill(email);
        await page.locator("[name=password]").fill(password);
        await page.getByRole("button", { name: "Entrar", exact: true }).click();
        await page.waitForURL(root + "/account");
      }
      async function logout() {
        await page.goto(root + "/account");
        await page
          .getByRole("button", { name: "Sair da conta", exact: true })
          .click();
        await page.waitForURL(root + "/account/login");
      }
      async function snap(id, name) {
        await page.locator("#bd-checkpoints").screenshot({
          path: join(out, width + "-cp" + id + "-" + name + ".png"),
        });
        assert(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1,
          ),
          "horizontal overflow",
        );
      }
      async function ack(name) {
        await page.getByRole("button", { name, exact: true }).click();
        await page
          .getByRole("button", { name: "Sim, concluir leitura", exact: true })
          .click();
        await page
          .getByRole("group", { name: "Confirmar leitura física", exact: true })
          .waitFor({ state: "hidden" });
      }
      async function hints(id) {
        const html = await page.content();
        for (const copy of hintCopy[id])
          assert(
            !html.includes(copy.text),
            "hint payload before explicit reveal",
          );
        await snap(id, "A-no-hints");
        for (const [level, name] of [
          [1, "Preciso de uma pista"],
          [2, "Preciso de mais ajuda"],
        ]) {
          const button = page.getByRole("button", { name, exact: true });
          await button.focus();
          await page.keyboard.press(level === 1 ? "Space" : "Enter");
          await page.waitForFunction(
            (n) => document.querySelectorAll(".bd-hints li").length === n,
            level,
          );
          await page.waitForFunction(
            () =>
              document.activeElement ===
              document.querySelector(".bd-hints li:last-child"),
          );
          await snap(id, level === 1 ? "B-hint1" : "C-hint2");
        }
        const last = () =>
          page.getByRole("button", {
            name: "Mostrar última pista",
            exact: true,
          });
        await last().click();
        const dialog = page.getByRole("dialog", {
          name: "Confirmação da última pista",
        });
        await dialog.waitFor();
        await snap(id, "D-hint3-confirmation");
        await page.screenshot({
          path: join(out, width + "-cp" + id + "-dialog-viewport.png"),
        });
        for (const key of ["Tab", "Shift+Tab"]) {
          await page.keyboard.press(key);
          assert(
            await dialog.evaluate((d) => d.contains(document.activeElement)),
            "native focus trap",
          );
        }
        await page.keyboard.press("Escape");
        await dialog.waitFor({ state: "hidden" });
        await page.waitForFunction(
          () => document.activeElement?.textContent === "Mostrar última pista",
        );
        assert.equal(await page.locator(".bd-hints li").count(), 2);
        await last().click();
        await page
          .getByRole("button", { name: "Voltar à investigação", exact: true })
          .click();
        assert.equal(await page.locator(".bd-hints li").count(), 2);
        await last().click();
        await page
          .getByRole("button", { name: "Sim, revelar Hint 3", exact: true })
          .click();
        await page.waitForFunction(
          () => document.querySelectorAll(".bd-hints li").length === 3,
        );
        await page.waitForFunction(
          () =>
            document.activeElement ===
            document.querySelector(".bd-hints li:last-child"),
        );
        const text = (await page.locator(".bd-hints").innerText())
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .toLowerCase();
        assert(
          !/1[.,]40?\b|16[.,]50|converg|mesmo ponto|mesma relacao/.test(text),
          "premature hint answer",
        );
        if (id === "02") assert(!/h\s*-?\s*3/.test(text));
        await snap(id, "E-hint3");
        assert.equal(
          await page.locator(".bd-hints [aria-live=polite]").count(),
          1,
        );
      }
      await login();
      await page.goto(shell + "/checkpoint/01");
      await readyPage();
      if (playtest) {
        await page
          .getByRole("button", { name: "Iniciar observação deste playtest" })
          .click();
        await page
          .getByRole("status")
          .filter({ hasText: "Observação ativa" })
          .waitFor();
        await page
          .getByRole("button", {
            name: "Abrir imagem: A mesa de investigação",
            exact: true,
          })
          .click();
        await page
          .getByRole("dialog")
          .locator("img")
          .evaluate((i) => i.decode());
        await page.keyboard.press("Escape");
      } else assert.equal(await page.locator(".bd-playtest").count(), 0);
      for (const [id, value] of [
        ["01", "1,40"],
        ["02", "h3"],
        ["03", "convergência"],
      ]) {
        if (id !== "01") {
          await page.goto(shell + "/checkpoint/" + id);
          await readyPage();
        }
        assert.equal(await page.locator(".bd-hints li").count(), 0);
        if (!noHints) await hints(id);
        if (id === "01" && !noHints) {
          await logout();
          await login();
          await page.goto(shell + "/checkpoint/01");
          await readyPage();
          assert.equal(await page.locator(".bd-hints li").count(), 3);
          await page.reload();
          await readyPage();
          assert.equal(await page.locator(".bd-hints li").count(), 3);
        }
        if (!noHints) {
          await page
            .locator("#bd-answer")
            .fill("private-incorrect-response-08");
          await page
            .getByRole("button", { name: "Validar descoberta" })
            .click();
          await page
            .locator("#bd-result")
            .filter({
              hasText: "A resposta ainda não corresponde à conferência.",
            })
            .waitFor();
          await snap(id, "F-incorrect");
        }
        await page.locator("#bd-answer").fill(value);
        await page.getByRole("button", { name: "Validar descoberta" }).click();
        await page.locator(".bd-success").waitFor();
        await snap(id, "G-validated");
        if (id === "01") await ack("Concluir leitura do Envelope II");
      }
      await ack("Confirmar leitura de D39");
      await ack("Concluir expedição após D40");
      await page.waitForFunction(
        () =>
          document.querySelectorAll(
            ".bd-archive-shelves [data-state=AVAILABLE]",
          ).length === 11,
      );
      await page
        .getByRole("button", {
          name: "Abrir imagem: A mesa de investigação",
          exact: true,
        })
        .click();
      await page
        .getByRole("dialog")
        .locator("img")
        .evaluate((i) => i.decode());
      await page.keyboard.press("Escape");
      if (playtest) {
        await page
          .getByRole("status")
          .filter({ hasText: "Observação concluída" })
          .waitFor();
        await page
          .getByText("Encerramento pelo moderador", { exact: true })
          .click();
        await page
          .locator("#bd-intervention")
          .selectOption("LIGHT_CLARIFICATION");
        await page
          .locator("#bd-playtest-notes")
          .fill("Synthetic browser observation; not a human physical gate.");
        await page
          .getByRole("button", { name: "Salvar revisão e encerrar observação" })
          .click();
        await page.waitForLoadState("networkidle");
        const cookie = (await context.cookies()).find(
          (c) => c.name === "bd-playtest-bd-101",
        );
        assert(cookie?.httpOnly);
        const { PlaytestService } = loadPlaytestTools(),
          ptService = new PlaytestService(db, process.env.BD_PLAYTEST_SECRET);
        const owned = await db.bdExpeditionSession.findUniqueOrThrow({
          where: {
            accountId_expeditionId: {
              accountId: account.id,
              expeditionId: "BD-101",
            },
          },
        });
        const session = await ptService.status(cookie.value, owned.id);
        assert(session);
        ptIds.push(session.id);
        await db.bdPlaytestSession.update({
          where: { id: session.id },
          data: { source: "FIXTURE" },
        });
        const data = await db.bdPlaytestSession.findUniqueOrThrow({
          where: { id: session.id },
          include: { events: true, review: true },
        });
        assert.equal(data.status, "COMPLETED");
        assert(data.events.some((e) => e.type === "ARCHIVE_ENTRY_OPENED"));
        assert.equal(data.review.cp01PlayerBlind, "NOT_TESTED");
        assert.equal(data.review.cp02PhysicalOverlay, "NOT_TESTED");
        assert.equal(data.review.cp03PlayerBlind, "NOT_TESTED");
        assert(data.review.reviewedAt);
        for (const id of ["01", "02", "03"]) {
          const attempts = data.events
            .filter(
              (e) => e.type === "CHECKPOINT_ATTEMPTED" && e.checkpointId === id,
            )
            .sort((a, b) => a.attemptNumber - b.attemptNumber);
          assert.deepEqual(
            attempts.map((e) => [e.attemptNumber, e.accepted]),
            [
              [1, false],
              [2, true],
            ],
          );
          for (let h = 1; h <= 3; h++)
            assert.equal(
              data.events.filter(
                (e) =>
                  e.type === "HINT_" + h + "_REVEALED" && e.checkpointId === id,
              ).length,
              1,
            );
        }
        assert(!JSON.stringify(data).includes("private-incorrect-response-08"));
        assert.equal(data.review.moderatorIntervention, "LIGHT_CLARIFICATION");
        const report = reportPlaytests([data]);
        assert.equal(report.sessions.completed, 1);
        await writeFile(
          join(out, width + "-observed-fixture-report.json"),
          JSON.stringify(report, null, 2),
        );
      }
      const license = await db.bdExpeditionLicense.findUniqueOrThrow({
        where: {
          accountId_expeditionId: {
            accountId: account.id,
            expeditionId: "BD-101",
          },
        },
      });
      await page
        .getByRole("button", {
          name: "Reiniciar progresso da expedição",
          exact: true,
        })
        .click();
      await page
        .getByRole("button", { name: "Sim, apagar progresso", exact: true })
        .click();
      await page
        .locator("#bd-result")
        .filter({ hasText: "Progresso da expedição reiniciado." })
        .waitFor();
      await page.goto(shell + "/checkpoint/01");
      await readyPage();
      assert.equal(await page.locator(".bd-hints li").count(), 0);
      assert.equal(
        (
          await db.bdExpeditionLicense.findUniqueOrThrow({
            where: { id: license.id },
          })
        ).status,
        "ACTIVE",
      );
      if (playtest) {
        await page
          .getByRole("button", {
            name: "Observar nova investigação após reinício",
          })
          .click();
        await page
          .getByRole("status")
          .filter({ hasText: "Observação ativa" })
          .waitFor();
        await page
          .getByText("Encerramento pelo moderador", { exact: true })
          .click();
        await page
          .getByRole("button", { name: "Salvar revisão e encerrar observação" })
          .click();
        await page
          .getByRole("status")
          .filter({ hasText: "Observação encerrada sem conclusão" })
          .waitFor();
        const cookie = (await context.cookies()).find(
          (c) => c.name === "bd-playtest-bd-101",
        );
        const { tokenHash } = loadPlaytestTools();
        const abandoned = await db.bdPlaytestSession.findUniqueOrThrow({
          where: { tokenHash: tokenHash(cookie.value) },
          include: { events: true, review: true },
        });
        assert.equal(abandoned.status, "ABANDONED");
        assert.equal(
          abandoned.events.filter((e) => e.type === "PLAYTEST_ABANDONED")
            .length,
          1,
        );
        assert.equal(abandoned.review.cp02PhysicalOverlay, "NOT_TESTED");
        await db.bdPlaytestSession.update({
          where: { id: abandoned.id },
          data: { source: "FIXTURE" },
        });
      }
      await page.waitForLoadState("networkidle");
      const accessibility = await page.evaluate(() => {
        const el = document.querySelector(".bd-system-guidance");
        const rgb = (value) =>
          (value.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
        const luminance = (values) =>
          values
            .map((v) => {
              const c = v / 255;
              return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
            })
            .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
        const foreground = luminance(rgb(getComputedStyle(el).color)),
          background = luminance(
            rgb(
              getComputedStyle(document.querySelector("#bd-checkpoints"))
                .backgroundColor,
            ),
          );
        const contrast =
          (Math.max(foreground, background) + 0.05) /
          (Math.min(foreground, background) + 0.05);
        return {
          contrast,
          guidanceWidth: el.getBoundingClientRect().width,
          inputWidth: document
            .querySelector("#bd-answer")
            .getBoundingClientRect().width,
          reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
          tinyButtons: [
            ...document.querySelectorAll("#bd-checkpoints button"),
          ].filter(
            (b) =>
              b.getBoundingClientRect().height > 0 &&
              b.getBoundingClientRect().height < 44,
          ).length,
        };
      });
      assert(accessibility.contrast >= 4.5, "guidance contrast AA");
      assert(
        accessibility.guidanceWidth >= accessibility.inputWidth * 0.9,
        "guidance uses full readable width",
      );
      assert(accessibility.reduced);
      assert.equal(accessibility.tinyButtons, 0);
      const quiet = network.length;
      await page.waitForTimeout(1300);
      assert.equal(network.length, quiet, "no heartbeat requests");
      assert.equal(
        network.filter(
          (r) => !r.url.startsWith(origin) && !r.url.startsWith("data:"),
        ).length,
        0,
        "no external analytics",
      );
      assert.deepEqual(errors, []);
      results.push({
        mode,
        viewport,
        playtest,
        noHints,
        status: "PASS",
        accessibility,
        keyboard: true,
        focus: true,
        reducedMotion: true,
        externalRequests: 0,
        noHeartbeat: true,
        requests: network.length,
      });
      await context.close();
    }
    if (!playtest)
      assert.equal(
        await db.bdPlaytestEvent.count(),
        before,
        "OFF records no events",
      );
    assert(
      !logs.join("").includes("private-incorrect-response-08"),
      "response in technical logs",
    );
    await writeFile(
      join(out, "results.json"),
      JSON.stringify({ status: "PASS", results }, null, 2),
    );
    console.log(
      JSON.stringify({
        mode,
        playtest,
        noHints,
        status: "PASS",
        viewports: results.length,
      }),
    );
  } finally {
    await browser.close();
    if (server.exitCode === null && server.signalCode === null) {
      const done = once(server, "exit");
      server.kill();
      await done;
    }
    // Keep synthetic records in isolated test DB for read-only aggregate/cleanup verification, never preview.
    await db.$disconnect();
  }
}
