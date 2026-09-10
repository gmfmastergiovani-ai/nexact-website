# NCV-13 — NEXACT Download Center Integration

## Status

Implementation, authorized security upgrade and local verification completed.
Production publication/verification is pending.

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

The browser automation twice canceled the EXE download. No protection was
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

## Remaining steps

Complete post-upgrade gates; review diff/secrets/corpus; commit/push through the
official pipeline; verify production rendering, links and SHA-256 through the
production download route. Do not claim NCV-13 approval before those checks.
