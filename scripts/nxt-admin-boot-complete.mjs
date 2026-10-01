import { createHash, createPublicKey, randomUUID, verify } from "node:crypto";
import process from "node:process";

import catalog from "../config/licensing/nexactcad-early-access-capabilities.json" with { type: "json" };

const BASE_URL = "https://www.nexact.com.br";
const APP_SLUG = "nexactcad";
const PLAN_SLUG = "nexactcad-early-access";
const PRODUCT_ID = "nexactcad.desktop";
const AUDIENCE = "nexactcad-desktop";
const CATALOG_VERSION = "nexactcad-ea-1";
const SOURCE = "ADMIN_EARLY_ACCESS";

const architecture = [...catalog.catalogs.architecture.capabilities].sort();
const topography = [...catalog.catalogs.topography.capabilities].sort();
const expectedCapabilities = [...architecture, ...topography].sort();

const stableStringify = (value) => {
  if (Array.isArray(value)) {
    return `[${value.map(stableStringify).join(",")}]`;
  }
  if (value && typeof value === "object") {
    return `{${Object.entries(value)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(
        ([key, nestedValue]) =>
          `${JSON.stringify(key)}:${stableStringify(nestedValue)}`,
      )
      .join(",")}}`;
  }
  return JSON.stringify(value);
};

function parseEmail(argv) {
  const index = argv.indexOf("--email");
  const email = index >= 0 ? argv[index + 1] : undefined;
  if (!email || !email.includes("@")) {
    throw new Error("EMAIL_REQUIRED: use --email <operator-email>.");
  }
  return email.trim().toLowerCase();
}

async function readPassword() {
  let input = "";
  process.stdin.setEncoding("utf8");
  for await (const chunk of process.stdin) input += chunk;
  const password = input.replace(/\r?\n$/, "");
  if (!password) throw new Error("PASSWORD_REQUIRED: secure input was empty.");
  return password;
}

async function requestJson(path, { body, method = "GET", token } = {}) {
  const response = await fetch(`${BASE_URL}${path}`, {
    body: body === undefined ? undefined : JSON.stringify(body),
    headers: {
      Accept: "application/json",
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    method,
  });
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    throw new Error(`NON_JSON_RESPONSE: ${path} returned ${response.status}.`);
  }
  const payload = await response.json();
  if (!response.ok || !payload.ok) {
    const code = payload?.error?.code ?? `HTTP_${response.status}`;
    const message = payload?.error?.message ?? "Request failed.";
    throw new Error(`${code}: ${message}`);
  }
  return payload.data;
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function verifySnapshot(bundle, authenticatedUserId, deviceFingerprint) {
  const snapshot = bundle.snapshot;
  const trustMaterial = bundle.trust?.materials?.find(
    (material) => material.keyId === snapshot.keyId,
  );
  assert(trustMaterial, "TRUST_MATERIAL_MISSING");

  const publicKey = createPublicKey(trustMaterial.publicKey);
  const derivedKeyId = `sha256:${createHash("sha256")
    .update(publicKey.export({ format: "der", type: "spki" }))
    .digest("hex")}`;
  assert(derivedKeyId === snapshot.keyId, "KEY_ID_MISMATCH");

  const { signature, ...unsigned } = snapshot;
  const signatureValid = verify(
    null,
    Buffer.from(stableStringify(unsigned), "utf8"),
    publicKey,
    Buffer.from(signature, "base64"),
  );
  assert(signatureValid, "SIGNATURE_INVALID");

  const actualCapabilities = [...snapshot.capabilities].sort();
  assert(
    JSON.stringify(actualCapabilities) === JSON.stringify(expectedCapabilities),
    "CAPABILITY_CATALOG_MISMATCH",
  );
  assert(bundle.status === "granted", "ENTITLEMENT_NOT_GRANTED");
  assert(bundle.productId === PRODUCT_ID, "PRODUCT_ID_MISMATCH");
  assert(snapshot.product === APP_SLUG, "SNAPSHOT_PRODUCT_MISMATCH");
  assert(snapshot.audience === AUDIENCE, "AUDIENCE_MISMATCH");
  assert(snapshot.subject === authenticatedUserId, "SUBJECT_MISMATCH");
  assert(snapshot.device === deviceFingerprint, "DEVICE_BINDING_MISMATCH");
  assert(snapshot.algorithm === "Ed25519", "ALGORITHM_MISMATCH");
  assert(
    Date.parse(snapshot.expiresAt) > Date.parse(snapshot.issuedAt),
    "EXPIRY_INVALID",
  );

  const forbiddenCount = actualCapabilities.filter((capability) =>
    /push|pull|b-rep|csg|3d/i.test(capability),
  ).length;
  assert(forbiddenCount === 0, "FORBIDDEN_CAPABILITY_PRESENT");

  return {
    algorithm: snapshot.algorithm,
    audience: snapshot.audience,
    capabilityCatalogVersion: bundle.capabilityCatalogVersion,
    deviceBound: true,
    expiresAt: snapshot.expiresAt,
    forbiddenCapabilities: forbiddenCount,
    issuedAt: snapshot.issuedAt,
    keyIdVerified: true,
    product: snapshot.product,
    productId: bundle.productId,
    revocationEpoch: snapshot.revocationEpoch,
    sequence: snapshot.sequence,
    signatureVerified: true,
    subjectVerified: true,
  };
}

async function main() {
  const email = parseEmail(process.argv.slice(2));
  const password = await readPassword();
  const deviceFingerprint = `nxt-admin-boot-01:${randomUUID()}`;
  let accessToken;
  let sessionId;

  try {
    const authentication = await requestJson("/api/v1/nexact-id/login", {
      body: {
        device: {
          appSlug: APP_SLUG,
          appVersion: "NXT-ADMIN-BOOT-01",
          fingerprint: deviceFingerprint,
          name: "NXT-ADMIN-BOOT-01 production verification",
          platform: "WINDOWS",
        },
        email,
        password,
      },
      method: "POST",
    });
    accessToken = authentication.accessToken;
    sessionId = authentication.session.id;
    assert(authentication.user.role === "ADMIN", "OPERATOR_NOT_ADMIN");

    const existingLicenses = await requestJson(
      `/api/admin/licenses?userId=${encodeURIComponent(authentication.user.id)}&appSlug=${APP_SLUG}&includeExpired=true`,
      { token: accessToken },
    );
    const matching = existingLicenses.filter(
      (license) =>
        license.plan.slug === PLAN_SLUG &&
        license.source === SOURCE &&
        !["EXPIRED", "REVOKED", "SUSPENDED"].includes(license.status),
    );
    assert(matching.length <= 1, "DUPLICATE_EARLY_ACCESS_LICENSES");

    const created = matching.length === 0;
    const license = created
      ? await requestJson("/api/admin/licenses", {
          body: {
            appSlug: APP_SLUG,
            deviceLimit: 2,
            features: [],
            planSlug: PLAN_SLUG,
            seats: 1,
            source: SOURCE,
            type: "FREE",
            userId: authentication.user.id,
            validUntil: null,
          },
          method: "POST",
          token: accessToken,
        })
      : matching[0];

    assert(license.status === "ACTIVE", "LICENSE_NOT_ACTIVE");
    assert(license.plan.slug === PLAN_SLUG, "LICENSE_PLAN_MISMATCH");
    assert(license.app.slug === APP_SLUG, "LICENSE_APP_MISMATCH");
    assert(license.source === SOURCE, "LICENSE_SOURCE_MISMATCH");
    assert(
      license.userId === authentication.user.id,
      "LICENSE_SUBJECT_MISMATCH",
    );
    assert(license.revokedAt === null, "LICENSE_REVOKED");

    const audit = await requestJson(
      `/api/admin/observability/audit?q=${encodeURIComponent(license.id)}&limit=20`,
      { token: accessToken },
    );
    const assignmentAudit = audit.data.find(
      (event) =>
        event.entityId === license.id &&
        event.action === "license.created_automatically",
    );
    assert(assignmentAudit, "LICENSE_AUDIT_NOT_FOUND");

    const request = {
      appSlug: APP_SLUG,
      audience: AUDIENCE,
      capabilityCatalogVersion: CATALOG_VERSION,
      clientVersion: "NXT-ADMIN-BOOT-01",
      currentRevocationEpoch: 0,
      currentSequence: 0,
      deviceFingerprint,
      productId: PRODUCT_ID,
    };
    const validation = await requestJson("/api/v1/licensing/validate", {
      body: request,
      method: "POST",
      token: accessToken,
    });
    assert(
      validation.allowed === true,
      `VALIDATION_DENIED:${validation.reason}`,
    );

    const entitlement = await requestJson("/api/v1/licensing/entitlement", {
      body: request,
      method: "POST",
      token: accessToken,
    });
    const snapshot = verifySnapshot(
      entitlement,
      authentication.user.id,
      deviceFingerprint,
    );

    process.stdout.write(
      `${JSON.stringify(
        {
          assignment: {
            app: license.app.slug,
            auditId: assignmentAudit.id,
            created,
            licenseId: license.id,
            plan: license.plan.slug,
            source: license.source,
            status: license.status,
          },
          grants: {
            architecture: architecture.length,
            topography: topography.length,
            total: entitlement.snapshot.capabilities.length,
          },
          operator: {
            normalAuthentication: true,
            role: authentication.user.role,
          },
          result: "PASS",
          snapshot,
          validation: {
            allowed: validation.allowed,
            reason: validation.reason,
          },
        },
        null,
        2,
      )}\n`,
    );
  } finally {
    if (accessToken && sessionId) {
      try {
        await requestJson("/api/v1/nexact-id/logout", {
          body: { sessionId },
          method: "POST",
          token: accessToken,
        });
      } catch {
        process.stderr.write(
          `${JSON.stringify({ warning: "SESSION_LOGOUT_UNVERIFIED" })}\n`,
        );
      }
    }
    accessToken = undefined;
  }
}

main().catch((error) => {
  const message = error instanceof Error ? error.message : "UNKNOWN_ERROR";
  process.stderr.write(`${JSON.stringify({ ok: false, error: message })}\n`);
  process.exitCode = 1;
});
