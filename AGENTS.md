# SelfUI Repository

## Scope

`@selfui/core` is an independent React UI and design-system package. It must remain product-neutral: host-specific API clients, permissions, business pages, and brand behavior stay in consuming repositories.

## Layout

- `packages/core`: publishable npm package
- `apps/lab`: local interaction and visual regression host
- `docs`: design and validation documentation

## Required checks

Before committing:

```bash
npm ci
npm run verify
npm run release:check
```

`npm run verify` runs TypeScript, the component test suite, and the production lab build.

## Package rules

- npm package name: `@selfui/core`
- OneDev registry: `https://dev.shenmo.club/ui/~npm/`
- Keep package and workspace versions in sync.
- Use SemVer. Publish only from a numeric tag whose value exactly matches `packages/core/package.json`; tags must not use a `v` prefix.
- Do not commit npm tokens or generated credentials.
- Never reach into consuming repositories as part of a SelfUI change. Deliver changes through a versioned npm package; consumers may upgrade on their own schedule.