# SelfUI Repository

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
- OneDev registry: `https://dev.shenmo.club/ui/~npm/`
- Keep the workspace and every package version in sync.
- Use SemVer, no `v` prefix, and publish only from a tag matching the workspace version.
- Publish in `utils`, `core`, `application`, `auth`, `account` order.
- Never commit npm tokens or generated credentials.
- Never reach into consuming repositories as part of a SelfUI change.
