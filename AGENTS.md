# SelfUI Repository

> 本仓库的分支、版本与 tag 唯一规范：[BRANCH_TAG_POLICY.md](BRANCH_TAG_POLICY.md)。若本文件其他描述与其冲突，以该文件为准。

## Scope

SelfUI is a product-neutral multi-renderer UI design system. Web is implemented with React DOM; Windows, macOS, iOS and Android use their native UI toolkits. Host applications own product APIs, permissions, routing, authentication runtime, branding and business pages.

## Renderers

- `packages/core`: `@selfui/core` Web primitives and UI hooks
- `packages/utils`: `@selfui/utils` framework-neutral utilities
- `packages/application`: `@selfui/application` Web application shell and structured dialogs
- `packages/auth`: `@selfui/auth` presentational authentication and OIDC settings
- `packages/account`: `@selfui/account` presentational account management
- `native/android`: native Jetpack Compose renderer
- `native/apple`: native SwiftUI renderer for iOS and macOS
- `native/windows`: native WinUI 3 renderer
- `native/contracts`: shared tokens, semantics and fixtures
- `apps/lab`: neutral Web interaction and visual regression host

## Dependency rules

- `core` and `utils` have no internal dependency.
- `application` may depend on `core` and `utils`.
- `auth` and `account` may depend on `core`.
- Lower layers must never import upper layers.
- Native renderers must use platform controls and must not load the Web bundle or a WebView.
- Native renderer APIs and tokens derive from `native/contracts`; do not invent platform-only variants.
- Authentication runtime, session polling, storage keys, OAuth callback handling and product brands do not belong in any package or native renderer.

## Required checks

Before committing:

```bash
npm ci
npm run verify
npm run release:check
```

`verify` runs version synchronization, product/layer boundary checks, CI tests, native contract generation/parity checks, TypeScript, tests and the production lab build. Native SDK builds require their configured platform runners.

## Release rules

- npm scope: `@selfui`
- Forgejo registry: `https://for.shenmo.club/api/packages/pub/npm/`
- Keep the workspace and every package version in sync.
- Use SemVer, no `v` prefix, and publish only from a direct `X.Y.Z` version tag on the exact `main` commit. The tag must equal the committed project version. See [BRANCH_TAG_POLICY.md](BRANCH_TAG_POLICY.md); pushing a formal tag runs automated package publication and local Mac static-site deployment inside `.forgejo/workflows/release.yml`.
- Web npm publish order remains `utils`, `core`, `application`, `auth`, `account`.
- Native Maven, Swift Package Registry and NuGet publication is not enabled; it requires separate release approval, platform CI and exact version alignment.
- Never commit npm tokens or generated credentials.
- Never reach into consuming repositories as part of a SelfUI change.

## Consumer UI ownership (2026-11-03)

Reusable UI components, utilities, applications, interaction behavior, native controls and critical bootstrap presentation are implemented here; single-product page styles, domain surfaces and product-specific decorations belong in each consumer repository under `src/styles/**/*.css` (imported from `src/styles.css`). See `docs/ui-ownership.md` and `docs/native.md`. Host page composition remains product-owned; consumers must not reimplement native controls (`<button>`, `<input>`, `<select>`, `<dialog>`, `<table>`, `<svg>`), copy shared component source, add competing UI libraries, or edit `node_modules`. Web consumers must use one exact stable version from the official npm registry. Native consumers must use the future exact official platform artifacts; until those exist, native details are development-only and must not be published to consumers. Local file/link/workspace dependencies, Git/URL dependencies, archives, vendor copies and dev/prerelease versions are forbidden; there is no local-source fallback. Publishing/deploying always needs separate authorization.
