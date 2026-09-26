# NCV-13 — NEXACT Download Center Integration

Date: 2026-09-26. NCV-13R / NCV-13R-A1 continuation.

`NCV-13 APPROVED WITH LIMITATIONS — VECTORIZER AVAILABLE THROUGH NEXACT DOWNLOAD CENTER`

## Result

NexactCAD Vec is available through the official NEXACT Download Center. Application formal name remains NexactCAD Vectorizer. Early Access scope, unsigned-installer warning and human review guidance are visible. No Stable claim, pricing change, new backend or public update-feed change.

Public flow verified: Home → Downloads → NexactCAD Vec → Windows installer.

- Product: https://www.nexact.com.br/downloads/nexactcad-vectorizer
- Entry: https://nexact.com.br/downloads
- CTA: https://www.nexact.com.br/downloads/nexactcad-vectorizer/windows
- Backend: https://github.com/gmfmastergiovani-ai/nexact-releases/releases/tag/nexactcad-vectorizer-v0.3.0-early-access-build64-branding1

## Canonical access and baseline reconciliation

The already authenticated `gmfmastergiovani-ai` account was activated with GitHub CLI. Admin access verified to canonical private source repositories `gmfmastergiovani-ai/NexactCAD`, `gmfmastergiovani-ai/nexact-platform` and public binary repository `gmfmastergiovani-ai/nexact-releases`. No new repository, credential disclosure, visibility change or access grant.

Desktop branding `5720c89c12bde580fd702ea174d00cc0c35c3be9` was pushed to `codex/ncv-brand-01-display`. The website historical branch containing branding `7642237` and report `47c0a15a61ffaee8fa7e9f0046b9bdaf1d5e3ad8` was also pushed and preserved. The divergent `GMF91/nexact-platform` remote was not pushed, merged or deployed.

Read-only Vercel inspection proved the actual official production baseline was **56f235d38ac1cd2b41ff5a0c914743faa2ac20d5**, from `codex/nf-06-founder-experience-web`, deployed at `dpl_HQeoAYphthQ3wTrKTSmPFkjDgpHy` on September 19. It included Next.js 16.3.5 and newer Founders features. Canonical `origin/main` was at 15bb26053297a079505eed7eecff00f746e60dfc and did not represent the actual current deployment.

To avoid rollback, clean worktree `.codex-worktrees/ncv-13r-website` / branch `codex/ncv-13r-canonical-publication` was created directly from the verified production SHA. Only approved download/branding functionality was reconciled into it. No blind copy of the older entire site, force-push, main rewrite, schema migration or server/auth/feed change. Existing principal Beta build 64, Founders and dependency lockfile preserved.

Website implementation commit: `9ae123f3b9daf411fdbeb7c3f5746c4484edc6d3`.
Deployment source commit: `92754bbb717d50bd0316c3e8fd75bb3038fb8460` (adds deploy exclusions). Both pushed to the canonical private website repository. Production-to-main reconciliation remains a separate repository-governance concern; deploys must use the verified production lineage, not blindly redeploy old main.

## Installer compatibility and new artifact

NEW INSTALLER REQUIRED: the old public installer did not include approved Vec display branding. A new artifact was built from exactly 5720c89c, without functional application changes.

| Field            | Value                                                                   |
| ---------------- | ----------------------------------------------------------------------- |
| File             | NexactCAD-Vectorizer-Early-Access-Setup-0.3.0-build64-branding1-x64.exe |
| Bytes            | 109015797                                                               |
| SHA-256          | 4c23d727ba04c3388408c047869a79c80c2a46569305515a111863a7d95c72de        |
| Version/build    | 0.3.0 / 64 EA, branding revision 1                                      |
| Platform/runtime | Windows x64 / Electron 43.5.0                                           |
| Authenticode     | NotSigned; warning explicitly presented                                 |

Local installer: `.codex-worktrees/ncv-11/release/vectorizer-early-access-branding1/` in the Desktop repository. Full installer evidence is in Desktop `docs/NCV-13R_INSTALLER_VERIFICATION.md`, documentation commit `0fbad0b77874a2ed019c802cb02bb738b0b08136`.

Build, package audit, NSIS install, installed launch, Vec branding, VECTORIZE entry, synthetic PDF processing, calibration 1:50, Review, seven-entity commit, Undo to zero, Redo to seven, save and new-process reopen/resave to seven: PASS. Normal authorization/persistence used; an external harness only supplied synthetic file picker paths. Installed ASAR hash exactly matches built ASAR. Human professional acceptance was not repeated.

Eight focused Desktop branding/package tests passed. No professional corpus, diagnostics, test entrypoints, source maps or production auto-update configuration in the package. App ID, executable/profile/install directory and DNX identity retained.

New prerelease uses suffix `branding1`, is not latest, and contains exactly installer + checksum + three user-facing documents. The original release/tag and its original installer/hash `db68c4b0…47cea` remain intact. The public tag targets the existing distribution repository commit, never private application source.

## Website implementation

- FormalName and displayName remain separate data fields; technical routes stay `nexactcad-vectorizer`.
- Download Center adds Vec Early Access alongside the existing principal Desktop card.
- Product page covers PDF vector (main), hybrid (partial), PNG/JPEG/raster (conditioned), calibration, Review, insertion, Undo/Redo and DNX.
- Limitations include raster envelope/omissions, no OCR, potential text/font/curve recovery gaps and no public automatic semantics.
- CTA performs an 8-second bounded HEAD availability check then returns 302 to the fixed canonical asset, `Cache-Control: no-store`. No binary proxy, arbitrary URL parameter or new download backend.
- Upstream failure returns an actionable product-page warning with retry and alternative official release link.
- SHA-256 is accessible under Verificar integridade. Formal name retained in SEO metadata; display name Vec used in visible heading/card.
- Guide, Quick Start, release notes and feedback are available. Processing is local; feedback remains separate and user-initiated.

Changed application files: `src/data/vectorizer-download.ts`, `src/data/downloads.ts`, `src/components/downloads/DownloadProductCard.tsx`, `src/app/downloads/page.tsx`, `src/app/downloads/nexactcad-vectorizer/page.tsx`, `src/app/downloads/nexactcad-vectorizer/windows/route.ts`, `src/app/sitemap.ts`. Tests: `public-download-center.test.ts`, `vectorizer-download.test.ts`. Deployment-only exclusion: `.vercelignore`.

## Gates and preview

| Gate                             | Result                                                                                               |
| -------------------------------- | ---------------------------------------------------------------------------------------------------- |
| npm ci                           | PASS, exact production lockfile                                                                      |
| lint                             | PASS, zero warnings                                                                                  |
| typecheck                        | PASS                                                                                                 |
| full website tests               | PASS, 95 tests / 15 files                                                                            |
| Next.js production build         | PASS, 152 pages                                                                                      |
| changed-file Prettier check      | PASS, all nine implementation/test files                                                             |
| global format check              | Existing limitation: 646 untouched files flagged; no global reformat performed                       |
| Prisma validate                  | PASS; no migration executed                                                                          |
| asset validation                 | PASS, zero errors; 26 existing governance warnings / 26 pending-asset info items                     |
| hardcoded-secret scan            | PASS                                                                                                 |
| npm audit --audit-level=critical | Exit 0, zero critical; 7 moderate and 9 high dependency advisories remain in unchanged baseline      |
| local desktop/mobile preview     | PASS, readable cards/page, EA badge, CTA, limitations, Authenticode, no blank page or browser errors |
| mobile width                     | viewport 390 px / document scrollWidth 390 px                                                        |

Preview captures and production captures are under `docs/evidence/ncv13r/` in this private repository. Only website pages were captured, never professional documents. The initial catalog preview predates a minor copy correction; the production catalog capture shows final copy.

## Official deployment

Project `nexact-platform-xhz7`, ID `prj_83mLckY7hRzZSq3tjKE7pm1LOot4`, team `nexact` (`team_9PfX7uUtfHyTk3B3YkUkEudd`). Existing official project and domain configuration reused; no new project, feed or domain.

Deployment: `dpl_CuTACzqgfcpVidDVByXLv1FiWmwp`.
URL: https://nexact-platform-xhz7-iacvumxlp-nexact.vercel.app
Target: production. Framework: Next.js 16.3.5. Status: READY. Remote build: 1m24s; post-build: 39s.

The official Vercel CLI deployed with `--prod --skip-domain` first. Remote HTML verified Vec, EA, exact SHA and Authenticode warning. Remote CTA returned 302 to the exact branding1 asset. Only then was the same deployment promoted. Domain inspection confirmed www.nexact.com.br resolves to this deployment; apex redirects to www as before. No unversioned application edit on production.

Upload dry-run: 825 files, zero `.env`, installers, logs, internal docs/evidence or professional corpus. `.vercelignore` excludes docs, logs and tsbuildinfo. Production configuration/secrets were not printed or committed; the locally generated `.env.local` remains ignored.

## Production verification

Browser traversal of https://nexact.com.br → Downloads → Saiba mais (Vec) succeeded. Visible Vec heading, Early Access 0.3.0/build 64, support boundaries, limitations and Authenticode warning verified. Formal metadata title remains NexactCAD Vectorizer. Desktop and mobile captures inspected; no horizontal overflow at 390 px, no browser errors.

Actual CTA observed in DOM: `https://www.nexact.com.br/downloads/nexactcad-vectorizer/windows`.
Anonymous download starting at the apex site's download route followed 308 → 302 → GitHub 302 → asset 200. Content-Disposition identifies the exact canonical filename; 109015797 bytes, SHA-256 `4c23d727ba04c3388408c047869a79c80c2a46569305515a111863a7d95c72de`.

**SITE DOWNLOAD SHA-256 == NEW CANONICAL RELEASE SHA-256: PASS.** Independent anonymous download directly from the new release and GitHub asset digest agree. User guides, Quick Start, notes and checksum all returned HTTP 200.

Additional browser-click check: the automation CLI's download helper initially canceled at zero bytes, with a Windows extended-path destination and no dangerous-file flag (`dangerType=0`). A second check used a normal Windows download directory via the owned browser's CDP, without changing Safe Browsing or any security policy. The real CTA click started the correctly named GitHub asset and received all 109015797 bytes; the resulting `.crdownload` SHA-256 exactly matches the release. The automation connection failed before a completed event/final rename, so browser finalization is **NOT claimed PASS**. No third retry, browser-security bypass or site workaround was introduced. The independent complete HTTP download through the real site route and installed smoke remain PASS. This is retained as an automation/finalization limitation, not an unsupported claim that every browser completes the transfer.

Post-deploy error-log scan scoped to the new deployment (last 30 minutes) returned no error logs. This is a point-in-time check, not a claim of continuous monitoring or full coverage. No new drain or telemetry was configured.

## Limitations and continuity

- Installer remains unsigned; transparent SmartScreen warning is not an assertion of signing.
- Automated browser finalization was inconclusive as described above; browser-received bytes match, and the normal site HTTP download completes with matching integrity.
- Existing EA raster, curve, text and semantic limitations remain documented, not expanded.
- Unchanged dependency advisories and formatting/asset-governance debt are recorded above; no new dependency or unrelated security downgrade. Schedule security triage separately rather than run a breaking `npm audit fix --force` here.
- Canonical production lineage differs from old main. Preserve the deployed branch for future work and reconcile main deliberately; no destructive branch operation was performed.
- Root Desktop worktree has unrelated preexisting changes and was not modified. Only scoped clean worktrees were used.
- Master Portfolio remains outside located scope: pending `NexactCAD Vectorizer = EARLY ACCESS — RELEASED`. Nonblocking NMP/Portfolio work must not reopen this publication milestone.
- Continuity is Early Access → feedback → improvements → release updates, with real user feedback guiding NCV-EA priorities. No new prerelease milestone or unsolicited invitation/announcement created.
