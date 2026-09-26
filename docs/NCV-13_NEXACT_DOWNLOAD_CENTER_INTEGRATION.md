# NCV-13 — NEXACT Download Center Integration

## NCV-13R — current publication preflight (2026-09-26)

`NCV-13 CORRECTIONS REQUIRED — DOWNLOAD CENTER INTEGRATION CONTINUES`

This section supersedes the historical approval below for the new Vec-branded
distribution only. The earlier release has not been removed or overwritten.

- Clean Desktop branding branch: `codex/ncv-brand-01-display`, HEAD
  `5720c89c12bde580fd702ea174d00cc0c35c3be9`.
- Clean Website branding branch: `codex/ncv-brand-01-display`, entry HEAD
  `7642237a035618f0af86baa79d6bd6992e2470fe`.
- Branding compatibility: **Case B**. Desktop commit changes visible workflow,
  Review and window text plus shortcut/uninstall labels. The published artifact
  predates it and must not be represented as containing the new display branding.
- GitHub read-only inspection confirms the old prerelease remains public,
  non-draft, version 0.3.0/build 64, 109,015,518-byte installer with digest
  `db68c4b0c615272be0918e20b4f748824b6fc21c89f2ecb364bc363f35f47cea`.
  Rehash of the local canonical installer matches that digest. No new site
  download verification has been claimed.
- Installer decision: rebuild required using only approved branding and the
  official pipeline, with a distinct artifact/release revision and new checksum.
  Do not clobber the historical asset. No rebuild or upload was executed yet.
- Runtime preflight: local `node_modules/electron/dist/version` is **43.1.0**,
  not the required 43.5.0. The packaging script correctly rejects this runtime.
  Restore an official verified 43.5.0 distribution before packaging; do not alter
  runtime policy. The previous branding development smoke is not a qualification
  of a new installed 43.5.0 package.

### Publishing access requires reconciliation

The authenticated GitHub CLI account outside the sandbox is **GMF91**.
Neither `gmfmastergiovani-ai/NexactCAD` nor
`gmfmastergiovani-ai/nexact-platform` is accessible to that account. The public
`gmfmastergiovani-ai/nexact-releases` repository grants it **READ**, not publication
rights. This is an access/destination issue, not a reason to force a push.

The website has another pre-existing remote, `operational`, pointing to the private
`GMF91/nexact-platform` repository (ADMIN access). Its default branch is
`codex/npl-deploy-03-free-pilot`, with remote HEAD
`72c306ab873c58c3d67001d5006f5dc95430fc08`, not the historical production baseline.
No permission was inferred to substitute that repository/branch or deploy the
older branding worktree over this newer operational state. No remote URL, default
branch, credential, access grant or production setting was changed.

Required direction: restore access to the original source/distribution repositories,
or confirm the current canonical source repositories, production branch/pipeline,
and authorized binary destination. Reconcile newer website changes before any
deployment. Never send private application source to the public binary repository.

### Gate status for this continuation

PASS: local branding commits and clean entry trees; historical artifact
identity/hash; A/B compatibility decision; no new secrets/corpus upload.

PENDING, not PASS: branding push/remote verification; rebuilt installer audit,
installation and focal smoke; fresh website tests/build; desktop/mobile preview;
deploy; current production navigation/CTA/docs/feedback; actual site download and
new hash equality. The earlier branding turn's 196 Desktop and 75 Website tests
and builds remain recorded evidence, not substitutes for these publication gates.

No binary, feed, public release or website was modified in this continuation.
No new prerelease milestone was created. Skills deployments-cicd and agent-browser
were read to plan the required deploy/preview sequence; browser verification was
not started because the production baseline/destination remains unresolved.

Portfolio pending: `Update Master Portfolio → NexactCAD Vectorizer = EARLY ACCESS — RELEASED`.
NMP registry integration remains a parallel non-blocking administrative item.
The immediate dependency is publication access and target reconciliation, not NMP,
Portfolio, pricing or renewed human homologation.

## Status

`NCV-13 APPROVED WITH LIMITATIONS — VECTORIZE AVAILABLE THROUGH NEXACT DOWNLOAD CENTER`

Production published and verified on 2026-09-10.
Status: `EARLY ACCESS — OFFICIAL NEXACT DOWNLOAD SURFACE`.

## Baseline and architecture

- Isolated branch: `codex/ncv-13-download-center`.
- Baseline: `a19fc1b11c0e4456bbadd3f1d5cfb84d26c1da81`, fetched from
  `gmfmastergiovani-ai/nexact-platform` main.
- The original website checkout contains unrelated Beyond Discovery work and was
  not edited. No Desktop worktree content was imported.
- Next.js App Router, React, Tailwind and the existing NEXACT PageHero,
  DownloadProductCard, Card, Heading and LinkButton components.
- Existing public catalog: `src/data/downloads.ts`, `/downloads`.
- Existing public redirect: `/downloads/nexactcad/windows`; preserved.
- Backend distribution/download-center services also exist but are separate from
  the public static product catalog. No database migration or licensing change.
- Existing public statistics use GitHub asset counters. Those counters remain
  applicable to the canonical Vectorizer asset; no telemetry or new tracker added.
  The existing Desktop counter is not presented as a Vectorizer counter.
- Official Vercel project: `nexact-platform-xhz7`, NEXACT team, Next.js,
  Node 24.x, repository root. CLI and GitHub deployment status confirmed current
  production baseline. The connector returned no project; CLI read-only inspection
  resolved this discrepancy without creating a project or changing domains.
- Versioned deployment policy: Quality Gate, then main push/merge and automatic
  Vercel deployment. No manual production file changes.

## Integration and source of truth

- Discovery: NEXACT Download Center, reachable from existing navigation.
- Detail route: `/downloads/nexactcad-vectorizer`.
- Download route: `/downloads/nexactcad-vectorizer/windows`.
- Centralized metadata: `src/data/vectorizer-download.ts`.
- Binary technical source: existing public GitHub prerelease, unchanged.
- Desktop Architecture 0.4.0 Build 72 remains the principal Desktop download.
  Vectorizer 0.3.0 Build 64 is explicitly an integrated Desktop workflow in a
  separate Early Access installer, not an upgrade to the principal installer.
- Download route performs a bounded eight-second HEAD availability check and
  redirects to the fixed canonical asset. No binary proxy, user-supplied URL,
  feed reuse or binary transformation.
- On upstream error/timeout, redirect to the detail page with an accessible
  warning, retry and an explicitly identified GitHub fallback.
- Reused official feedback form `/feedback-beta`; no email delivery or feedback
  submission was performed. No unverified email channel was introduced.
- Existing Markdown guide, Quick Start and release notes served from release
  assets as permitted fallback. Metadata, Open Graph, canonical and sitemap added.

## Canonical artifact

- NexactCAD Vectorizer — EARLY ACCESS.
- Version 0.3.0, build 64, Windows x64.
- Filename: `NexactCAD-Vectorizer-Early-Access-Setup-0.3.0-build64-x64.exe`.
- Size: 109,015,518 bytes (103.97 MiB).
- SHA-256: `db68c4b0c615272be0918e20b4f748824b6fc21c89f2ecb364bc363f35f47cea`.
- Asset: https://github.com/gmfmastergiovani-ai/nexact-releases/releases/download/nexactcad-vectorizer-v0.3.0-early-access-build64/NexactCAD-Vectorizer-Early-Access-Setup-0.3.0-build64-x64.exe
- No recompile, repack, professional corpus, installer upload or public feed change.
- Authenticode absence and possible SmartScreen warning are disclosed without
  instructions to disable protections.

## Product information

Primary vector PDF, partial hybrid PDF, conditional PNG/JPEG/raster PDF.
Scale calibration, geometric review, Zoom/Pan/Enquadrar, accept/reject, CAD insert,
Undo/Redo and DNX persistence. Explicit raster omissions, no OCR, complex-curve
exclusions, public semantics unavailable and required result review.
Processing is local; feedback is separate. No universal support, memory, GPU or
minimum Windows version claims added.

## Preview and evidence

Local preview: http://127.0.0.1:3013/downloads/nexactcad-vectorizer

Evidence in `docs/ncv13/evidence/` contains only public website UI, never
professional drawings or historical validation material:

- `download-center-desktop.png`
- `download-center-tablet.png`
- `download-center-mobile.png`
- `vectorizer-desktop.png`
- `vectorizer-tablet.png`
- `vectorizer-mobile.png`
- `vectorizer-mobile-integrity.png`

The card's Saiba mais link was followed in the browser. Metadata, CTA and links
were inspected from the rendered page. Tablet 768 px and mobile 390 px had
document width equal to viewport width. SHA disclosure was expanded interactively.
Initial axe audit: zero violations, 20 passes, one incomplete contrast category
on existing gradient styles requiring manual review; not a claim of full WCAG
certification.

The browser automation canceled the EXE download in local and production tests. No protection was
disabled and no cause was presumed. Download through the exact rendered local
CTA route using HTTP succeeded: expected size and SHA-256 matched. Browser
download completion is therefore not claimed; HTTP route integrity is PASS.
Guide, Quick Start, release notes and feedback each returned HTTP 200.

## Gates and security baseline

Before changes: 11 test files / 69 tests, lint and typecheck PASS.
After integration: 12 files / 75 tests, lint, typecheck and production build PASS
(143 generated pages). Asset registry: zero errors, 26 preexisting warnings.
Prisma validate and secret scan PASS.

Global format check initially flagged CRLF from Windows `core.autocrlf=true`.
The complete check with `--end-of-line auto` passed, proving no baseline style
deficiency beyond line endings. Changed integration files use Prettier formatting.
The official formatter normalized local line endings; the ordinary complete
`format:check` subsequently passed, without versioned changes to unrelated files.

The unchanged baseline lockfile produced 49 audit findings: 13 moderate,
35 high and one critical package (Next.js). Critical advisories:

- https://github.com/advisories/GHSA-p293-qw3h-jr36
- https://github.com/advisories/GHSA-2xp9-vwfh-vxw4

The user explicitly authorized updating Next.js and eslint-config-next from
16.2.10 to 16.3.3 and rerunning gates before deployment. This is website-only.
Migration guides and version availability were checked. No major-version
migration or broad codemod is required for the existing async App Router code.

Post-upgrade lint, typecheck, 75 tests and ordinary full format check PASS.
Post-upgrade production build PASS (143 generated pages); Home, Download Center
and Vectorizer detail page rechecked in the browser without reported page errors.
Dedicated `npm audit --audit-level=critical` exited zero, with 48 findings:
14 moderate, 34 high, zero critical. The install-time advisory summary was smaller;
the dedicated gate result is authoritative. Remaining advisories are documented
technical debt, not a claim of vulnerability-free dependencies.
The lockfile changes are the Next.js toolchain and its transitive dependencies,
including the security-patched sharp/libvips dependency. React is unchanged.
Next.js 16.3.3 generated its managed `AGENTS.md` / `CLAUDE.md` development
guidance; these generated files contain no application logic or secrets.

## Portfolio

Canonical Master Portfolio is not located; update pending, not a launch blocker.
After production verification, intended status is
`EARLY ACCESS — RELEASED`, distribution
`NEXACT Download Center + technical release backend`.

## Production and remote gates

- Implementation commit: `3a17ab4d23a94d0820db9aa0e4f4f0f278845993`.
- Feature-branch Quality Gate:
  https://github.com/gmfmastergiovani-ai/nexact-platform/actions/runs/34522218428
  — PASS, 2m7s. Lint, typecheck, full formatting, unit/integration tests,
  Prisma, assets, secrets, build and dependency audit passed.
- Main Quality Gate:
  https://github.com/gmfmastergiovani-ai/nexact-platform/actions/runs/34522615642
  — PASS, including production readiness.
- Feature preview: https://nexact-platform-xhz7-3hqd8h9a6-nexact.vercel.app — Ready.
- Production deployment: `dpl_123yPFKRCikjT4cbSKGQ99aq9sXc`, Ready.
- Deployment URL: https://nexact-platform-xhz7-ozfptn7n1-nexact.vercel.app
- Aliases confirmed: `nexact.com.br` and `www.nexact.com.br`.
- Public page: https://www.nexact.com.br/downloads/nexactcad-vectorizer
- Public download: https://www.nexact.com.br/downloads/nexactcad-vectorizer/windows

The production browser followed Home → Downloads → Vectorizer card → Saiba mais.
Version 0.3.0, Build 64, EARLY ACCESS, limitations, CTA, checksum, guide, Quick Start,
release notes and feedback links were verified from the rendered production DOM.
No browser page errors were reported. Public evidence:
`production-download-center.png` and `production-vectorizer.png`.
The local unavailable state is also recorded in `download-unavailable.png`.

Production download through the official site's redirect, without authentication,
completed via HTTP:

```text
Filename: NexactCAD-Vectorizer-Early-Access-Setup-0.3.0-build64-x64.exe
Bytes: 109015518
SHA-256: db68c4b0c615272be0918e20b4f748824b6fc21c89f2ecb364bc363f35f47cea
SITE DOWNLOAD HASH == RELEASE HASH: PASS
```

Production feedback, release guide, Quick Start and release notes returned HTTP 200.
The known cancellation in the isolated automation browser remains a testing
limitation: its download history reported only “Falha - Erro no download”,
state 5, dangerType 0. No inference of a SmartScreen/Safe Browsing cause and no
claim of completed browser save. No security protections were changed.

Public Beta and Early Access feed response bodies include a dynamic `generatedAt`,
so raw body hashes differ between requests. Their complete handler and the
principal Desktop download redirect are byte-identical in Git to the baseline.
Production release data matches the existing Beta Build 64 and Architecture
Early Access Build 72 contracts; no Vectorizer entry was added to either feed.
The existing feed regression suite passed locally and in CI.

A deployment-scoped error-log query for the post-deploy ten-minute window
returned no logs. This is not proof of long-term monitoring or complete log
coverage. No new drains/telemetry were configured.

## Limitations and follow-up

- Existing Early Access scope and unsigned installer remain transparently disclosed.
- Browser-automation EXE save cancellation remains unresolved; public HTTP download
  and byte integrity are verified. A normal-user browser save is not certified here.
- 48 non-critical dependency audit findings remain for separate platform maintenance.
  Critical gate passes after the explicitly authorized website-only upgrade.
- Guides remain downloadable Markdown assets, not a new hosted documentation system.
- Gradient contrast audit has an incomplete category; this is not full WCAG certification.
- Existing Home/footer Beta terminology was not redesigned in this focused milestone.
- Master Portfolio update remains pending until the canonical file is located.
- No pricing, entitlement, Vectorizer algorithms, binary mutation or update feed change.

Product discovery source of truth is now the NEXACT Download Center.
The existing release remains the technical binary source and fallback.
Next product work should follow user feedback and the NCV-EA backlog.
