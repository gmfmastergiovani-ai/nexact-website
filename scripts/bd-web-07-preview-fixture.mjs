import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";
const u = new URL(process.env.DATABASE_URL);
assert.equal(u.hostname, "127.0.0.1");
assert.equal(u.pathname, "/bd_web04_preview");
const folder = join(tmpdir(), "bd-web07-preview-access");
await mkdir(folder, { recursive: true, mode: 0o700 });
process.env.BD_RUNTIME_ENV = "isolated-test";
process.env.BD_EMAIL_PROVIDER = "development-file";
process.env.BD_EMAIL_OUTBOX_DIR = join(folder, "mail");
process.env.NEXT_PUBLIC_BD_PUBLIC_ORIGIN = "http://127.0.0.1:3108";
process.env.NEXT_PUBLIC_BD_ALLOW_LOCAL_HTTP = "1";
const { loadAccountTools } = await import("./bd-web-07-runtime.mjs");
const { AccountService, progressDatabase, emailProvider, randomToken } =
    loadAccountTools(),
  db = progressDatabase();
try {
  const service = new AccountService(db, emailProvider()),
    email = "preview-" + randomUUID() + "@example.test",
    password = "BD teste " + randomToken();
  await service.register(email, password);
  let verification;
  for (const name of await readdir(process.env.BD_EMAIL_OUTBOX_DIR)) {
    const m = JSON.parse(
      await readFile(join(process.env.BD_EMAIL_OUTBOX_DIR, name), "utf8"),
    );
    if (m.to === email && m.purpose === "verify") verification = m;
  }
  assert(verification);
  await service.consumeEmailToken(
    new URL(verification.url).searchParams.get("token"),
    "verify",
  );
  const session = await service.login(email, password),
    batch = await service.batch(
      "BD-101",
      1,
      "BD07 explicit local preview fixture",
      true,
    );
  await service.redeem(session, batch.codes[0]);
  await service.logout(session);
  const access = {
    testOnly: true,
    email,
    password,
    url: "http://127.0.0.1:3108/beyonddiscovery/account/login",
    license: "BD-101 ACTIVE TEST_FIXTURE",
    note: "Conta isolada local. Não é conta de produção. Nenhum código ou senha é publicado no Git.",
  };
  await writeFile(
    join(folder, "access.json"),
    JSON.stringify(access, null, 2),
    { mode: 0o600 },
  );
  await writeFile(
    join(folder, "LEIA-ME.txt"),
    `CONTA LOCAL DE TESTE — BD-WEB-07\n\nEndereço: ${access.url}\nE-mail: ${email}\nSenha: ${password}\n\nA licença BD-101 já está ativa nesta conta de teste.\nEntre com e-mail e senha; o código não é necessário novamente.\nEste arquivo é privado e não deve ser publicado.\nO provider de email registra mensagens de teste em ${process.env.BD_EMAIL_OUTBOX_DIR}.\n`,
    { mode: 0o600 },
  );
  console.log(
    JSON.stringify({
      status: "PASS",
      accessFile: join(folder, "LEIA-ME.txt"),
      license: "BD-101 ACTIVE TEST_FIXTURE",
      externalEmailSent: false,
    }),
  );
} finally {
  await db.$disconnect();
}
