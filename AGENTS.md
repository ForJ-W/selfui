# SelfUI Repository

> 本仓库的分支、版本与 tag 唯一规范：[BRANCH_TAG_POLICY.md](BRANCH_TAG_POLICY.md)。若本文件其他描述与其冲突，以该文件为准。

## Scope

SelfUI is a product-neutral React UI library. It is split into independently versioned packages with one-way dependencies. Host applications own product APIs, permissions, routing, authentication runtime, branding and business pages.

## Packages

- `packages/core`: `@selfui/core` primitives and UI hooks
- `packages/utils`: `@selfui/utils` framework-neutral utilities
- `packages/application`: `@selfui/application` application shell and structured dialogs
- `packages/auth`: `@selfui/auth` presentational authentication and OIDC settings
- `packages/account`: `@selfui/account` presentational account management
- `apps/lab`: neutral interaction and visual regression host

## Dependency rules

- `core` and `utils` have no internal dependency.
- `application` may depend on `core` and `utils`.
- `auth` and `account` may depend on `core`.
- Lower layers must never import upper layers.
- Authentication runtime, session polling, storage keys, OAuth callback handling and product brands do not belong in any package.

## Required checks

Before committing:

```bash
npm ci
npm run verify
npm run release:check
```

`verify` runs version synchronization, product/layer boundary checks, TypeScript, tests and the production lab build.

## Release rules

- npm scope: `@selfui`
- Forgejo registry: `https://for.shenmo.club/api/packages/ui/npm/`
- Keep the workspace and every package version in sync.
- Use SemVer, no `v` prefix, and publish only from a direct `X.Y.Z` version tag on the exact `main` commit. The tag must equal the committed project version. See [BRANCH_TAG_POLICY.md](BRANCH_TAG_POLICY.md); deployment is manual.
- Publish in `utils`, `core`, `application`, `auth`, `account` order.
- Never commit npm tokens or generated credentials.
- Never reach into consuming repositories as part of a SelfUI change.

## Consumer UI ownership (2026-11-03)

Reusable UI, CSS, responsive/interaction behavior and critical bootstrap presentation are implemented here, not in product repositories. See `docs/ui-ownership.md`. Host page composition remains product-owned, but missing capabilities must land here first; no copied skins or product-specific runtime is allowed. Consumers must use one exact stable version from the official npm registry. Local file/link/workspace dependencies, Git/URL dependencies, archives, vendor copies and dev/prerelease versions are forbidden; there is no local-source fallback. Publishing/deploying always needs separate authorization.
