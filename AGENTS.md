# SelfUI Repository

## Scope

`@selfui/core` is the shared React UI and design-system package for Selfing products. Product-specific API clients, permissions, business pages, and brand-specific behavior stay in their consuming repositories.

## Layout

- `packages/core`: publishable npm package
- `apps/lab`: local interaction and visual regression host
- `docs`: design, migration, and validation records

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
- Do not edit consuming repositories' vendored copies as the canonical source.