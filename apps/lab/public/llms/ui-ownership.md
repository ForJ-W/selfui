# SelfUI UI Ownership & Consumer Rules

> Version: `1.2.2`

## Boundary

SelfUI is one design system with multiple first-party renderers. Web uses React
DOM and semantic HTML; Android uses Jetpack Compose and Material 3; iOS and
macOS use SwiftUI platform controls; Windows uses WinUI 3. These are native
renderers of the same public component semantics, not Web bundles embedded in
desktop or mobile shells.

Consumer applications own APIs, schemas, permissions, routing, authentication runtime, approval/confirmation decisions and business state. SelfUI owns reusable visual components, interaction behavior, CSS, responsive variants and non-interactive critical bootstrap presentation. Page composition uses SelfUI components and documented style slots; semantic HTML and layout/spacing utilities are allowed, not independent widget implementations or visual skins.

Do not add per-product branches, storage keys or business endpoints to the UI packages. Do not copy components into applications, edit node_modules or override package internals using descendant selectors, inline styles, Tailwind colors/borders/shadows, or private CSS. Missing capabilities are implemented and tested here first.

Native renderers live only under `native/` and consume generated bindings from
`native/contracts`. They must not load a WebView, import `@selfui/*`, or copy a
platform-specific skin into a product repository. A platform may specialize
spacing or control behavior where its native toolkit requires it, but the
component name, variant, state and accessibility meaning remain shared. Missing
native capabilities are implemented here and tracked in [native.md](https://selfui.shenmo.club/llms/native.md).

The Lab applications are examples of this boundary: formal feature sources under `apps/lab/src/applications/**` contain host data, storage and callbacks plus public-component composition, while the public packages own widgets, keyboard/focus behavior, menus, attachment interaction, review and other reusable capability. `check:boundaries` audits every application source: JSX modules must import a runtime `@selfui/*` component, hook or utility, and relative or deep imports into package source are forbidden. Only the exact Lab preview document (`FeaturePreviewDocument.tsx`, `feature-preview-document.css`) and Chat scenario toolbar (`ChatPreviewControls.tsx`, `chat-preview-controls.css`) are excluded as test harnesses.

## Added capabilities

- `@selfui/core`: `FeedbackProvider`, imperative `feedbackMessage`/`feedbackDialog`/`feedbackNotification`, `PageLoading`, `ThemeModeButton`, `ColorSwatchGroup`, `FilePicker`, `FileDropzone`, `ImageViewer`, `Icon`, `Popover`, `Tooltip`, `Spinner`, `InlineAlert`, `Collapse`, and the typed feedback lifecycle shared by Web hosts. `Disclosure` (native details semantics, accessible summary, optional icon/meta/activity treatment). `downloadResource` owns the browser anchor interaction while hosts obtain/authorize resource URLs. `CodeEditor` and table min-width/column-width options remove host editor/table skins. `CheckboxGroup.hideLabel` preserves its accessible legend without host selectors.
- `@selfui/core/embedded-scroll-area`: `embeddedScrollAreaStyles` and `embeddedScrollAreaScript` for an opaque isolated document. The static fallback uses thin native chrome; enhanced overlay is opt-in alongside script execution. Both the React ScrollArea and DOM adapter use the same bounded geometry function. The adapter never requires same-origin access or network imports.
- `@selfui/application`: `ChatPage`, `ChatHeader`, `ChatWorkspace`, `ChatMessage`, `ChatContent`, `ChatComposer`, `ChatArtifactPanel`, `SandboxPreview`; agent conversation (`ChatThread`, `ChatActivity`, `ChatPlan`, `ChatToolCall`, `ChatCommandOutput`, `ChatFileDiff`, `ChatApproval`, `ChatAttachments`, `ChatAttachmentPreview`, `ChatMessageActions`, `ChatResponse`, `ChatFollowUps`, `ChatSessionNavigation`, `ChatRunNotice`, `ChatFileList`, `ChatChangeSummary`, `ChatFileReview`; see [chat.md](https://selfui.shenmo.club/llms/packages-chat.md)); resource-browser composition (`ResourceWorkspace`, `ResourceBrowserLayout`, `ResourceIcon`, `ResourcePreview`); generic `RecordList` and `RecordRow`.
- `AppShell.layout`: standard/chat. `content`: page/workspace/contained-workspace. Brand name/square logo are explicit presentation options, not product selectors. No forced host palette.
- `@selfui/auth`: `AuthLoadingScreen`; `@selfui/auth/boot`: the build-time `selfuiBoot()` plugin and testable `renderSelfUIBoot()` share critical CSS/markup. Host HTML contains only three `<!-- selfui:boot-* -->` markers; generated HTML is self-contained before JS/CSS download. The plugin preserves host title, brand assets and runtime-config scripts.
- `@selfui/utils/ui-policy`: **Node-only development tooling**, not imported by the browser utility barrel. `auditUI` checks native widgets, private CSS/HTML, inline skins, unknown classes, styling overrides, opaque computed classes, composite-widget roles, clipboard/download forks and additional UI libraries. `auditApplicationReuse` requires application JSX to import a runtime public capability and rejects relative workspace-package or package `src`/`dist` imports. `auditCanonicalComposition` enforces canonical application shells: consumers of `ChatConversationSidebar` must use `useChatConversationActions`, pass its result through `actions`, and render `actions.dialogs`; they must not compose the lower-level `ChatHistorySidebar` or `ChatSessionNavigation` into a replacement page shell. `verifyUIInstallation` accepts only an exact stable official registry version, matching release commit, tarball and SHA-512 lock integrity; it rejects local source/link/workspace dependencies, URL/Git/archive dependencies, vendor copies and prereleases. TypeScript 7's native CLI does not expose the AST API, so consumers use the dev-only `typescript-parser` alias to TypeScript 6; their normal typechecker remains unchanged.

## Public style slots

Style sheets in application are split into `chat.css`, `chat-activity.css`, `chat-parts.css`, `resource-workspace.css`, `record-list.css`, `data-workspace.css`. `sf-chat-*`, `sf-resource-*`, `sf-data-*` and generic `sf-*` slots declared there are public presentational compositions; their DOM must be kept consistent during library upgrades. They contain no business requests, authorization, source sanitization or state persistence. `sf-card-actions-inline`, `sf-toolbar-plain`, `sf-fieldset-reset`, `sf-search-fluid` provide shared treatments formerly implemented with host overrides. Extend explicit props when a pattern needs more behavior; do not grow a host skin.

## Three-layer CSS boundary

1. `@selfui/core` (plus `@selfui/application`, `@selfui/auth`, `@selfui/account`): reusable, product-neutral components, utilities, applications, interaction behavior, motion primitives, and semantic tokens. Single-product page styles and product-specific decorations do not belong in SelfUI.
2. Consumer `src/styles/**/*.css` (optional, imported from `src/styles.css`): project-specific page layouts, themes, atmospheric backdrops, and domain surface styles owned by each product repository. External URLs and competing UI library `@import` directives inside `src/styles/` remain forbidden. Optional `src/layout.css` continues to enforce structural-only layout rules when a project opts in.
3. `@selfui/core/devtools` (`@selfui/core/devtools.css`): development-only in-app visual inspector (`SelfUIInspector`) for live token tuning, preset comparison, layout X-ray checks, and structured patch export. Never used for runtime product styling.

Consumer `src/styles.css` remains an import-only entrypoint composing `tailwindcss`, `@selfui/*/styles.css`, optional `./layout.css`, `@selfui/core/devtools.css`, and centralized project styles `./styles/**/*.css`. Scattered CSS files outside `src/styles/` or raw CSS written directly inside `src/styles.css` are rejected with `private-stylesheet`.

## Published registry integration only

All consumer projects use the same exact stable SelfUI version from `https://for.shenmo.club/api/packages/pub/npm/`. No `file:`, `link:`, `workspace:`, Git/URL, local archive, vendor or prerelease fallback is allowed, including during local development. Missing capabilities must be implemented and verified in SelfUI, then published with separate authorization before consumers change their dependencies.

The release uses a matching version tag and the existing `utils → core → application → auth → account` CI publish workflow. Consumer `.npmrc` files declare the scoped registry without credentials and save exact versions. `selfui-release.json` records `npm-registry`, version, registry, package gitHead, tarball URL and integrity from the actual published metadata. The lock and installed package names/versions must match; integrity remains mandatory when npm omits registry-resolved URLs from lockfiles. Source snapshot generation is not supported.

A consumer must pass clean `npm ci`, policy checks, tests and build with no sibling SelfUI source directory present. Publishing packages does not deploy the library site, publish consumer images or authorize any server change.

## Local-source development mode

Production builds, CI jobs, release checks, and lockfiles remain strictly pinned to exact published npm registry versions, and `verifyUIInstallation` continues to reject local source, `link:`, `workspace:`, URL/Git, archive, vendor, and prerelease dependencies.

For local `vite` dev servers only (`apply: "serve"`), consumers may use the Node-only tooling export `@selfui/utils/vite-local` (`selfuiLocalSource()`). When a sibling checkout is found under `<parent>/ui/selfui` or `<parent>/selfui` (or via `SELFUI_LOCAL_DIR`), the plugin prepends source aliases for `@selfui/*` ahead of `node_modules`, deduplicates shared React/icon peers, excludes internal packages from pre-bundling, allows serving files from the checkout root, and optionally injects the dev-only `SelfUIInspector` when no inspector is already mounted (`injectDevtools: false` disables injection). It leaves `package.json` and lockfiles unchanged, stays inactive under `CI=true`/`CI=1` unless `SELFUI_LOCAL_SOURCE=1` is set, and can be turned off at any time with `SELFUI_LOCAL_SOURCE=0`.

## Typography and nested scrolling

- Core shares one thumb stylesheet between ScrollArea and the enhanced opaque-document adapter: a translucent bloom whose center sits on the right or bottom edge and tapers both inward and along the edge. Paint spreads independently of the six-pixel hit box. When a container needs a decorative frame, draw the line inside the viewport edge beneath the overlay (as in the Lab example) so the bloom colors the frame itself. Both axes use proportional sizing and leave a small gap at the shared corner. The no-script and forced-colors modes retain native scrollbars.
- Core owns the shared `--font-cjk` sans-serif fallback. UI prose, including Chat and navigation descriptions, uses `--font-sans`; source, commands and structured technical values use `--font-mono`. Both stacks include the shared CJK fallback so Chinese labels and comments do not fall back to platform monospace/bitmap/serif fonts. The Auth bootstrap also uses `--font-sans` when available and remains self-contained before the app stylesheet loads. Font assets still belong to the host (the Lab loads its existing Manrope/Noto Sans SC variable assets); no new network font service is required.
- Generic `ScrollArea`, including CodeBlock, CodeEditor and horizontal-only examples, preserves native per-axis scroll chaining with `overscroll-behavior: auto`. The root only clips and positions the rail; the inner viewport owns native scrolling, so the overlay must never be a scroll-content child. Measure on mount and content/resize changes, cache geometry, and let scroll/pointer updates reuse it without reading extents or hiding the rail. Do not intercept wheel/touch events or manually forward deltas: at either edge or without overflow, the browser selects the scrollable ancestor. Keep the select viewport's explicit containment and modal background scroll lock; this is not authorization to scroll behind an open modal. Thumb pointer capture, forced-colors and keyboard behavior remain unchanged.
- Upgrade checks: wheel over short/long code blocks and nested areas at top, middle and bottom; horizontal-only and two-axis content; Ctrl+wheel; thumb dragging; open select/dialog background lock; Chinese sidebar/code text at desktop and narrow widths. DOM tests check the actual CSS contracts and uncancelled wheel events, not a simulated claim of native browser scroll chaining.
- Lab feature previews run in a same-origin iframe. Their bridge forwards only a bounded wheel delta that no local scrollable ancestor can consume, validates the child window and origin, and asks the host to consume the nearest scrollable ancestor. It does not forward modal locks, pointer/thumb drags or cross-origin messages, and it does not replace generic ScrollArea chaining.

## Scroll viewport measurement and async content

`packages/core/src/scroll-viewport.ts` owns native viewport measurement. The absolute overlay and its translated thumbs must be excluded for the synchronous layout read: otherwise their old offset contributes to scrollable overflow after content shrinks, creating a phantom empty tail and a slow, frame-by-frame return to the real content. Restore the exact display/priority before paint, then position the rail from the browser-clamped offsets. Never reset a still-valid scroll position or replace native wheel/touch chaining with forwarded deltas.

The React adapter observes both the viewport and its direct content elements, excluding the rail, so font/image/CSS-only height changes also refresh geometry. Replaced content is unobserved and all observers are disconnected during cleanup. Keep the rail DOM shape, select containment, pointer capture/dragging, forced-colors and keyboard behavior intact. The opaque-document adapter already uses a fixed overlay and keeps its existing public exports and geometry helper.

Regression coverage models overlay-contaminated vertical and horizontal extents, native offset clamping without scripted resets, exact style restoration on failure, content-only resize, replacement and cleanup. Real browser checks must shrink long content while scrolled to the end (without focusing a control inside the viewport), verify both axes and retained thumb capture, and check the actual Lab catalog at desktop/mobile widths. A normal jsdom scrollHeight stub alone cannot establish the absence of this browser layout feedback loop.

## Upgrade checklist

Verify the one-way package graph; inspect all new files and thin index/AppShell entrypoints; keep IME, disabled/busy, action separation, opaque iframe CSP/sandbox and native scrolling/forced-colors semantics; run shared and consumer tests, typechecks/builds, and real browser desktop/mobile interactions. Builds alone are not a business API or production acceptance test. Changes to billing, OAuth, upload state, execution approval and DNS writes are outside this UI boundary.

## Public-first catalog and application composition

All reusable components/tools have one independent public entry, implementation, preview and regression before a feature references them. Application/feature navigation is not the npm package graph. `applications/registry.ts` references canonical IDs, never copies documents. `ChatResponse`, `ChatSessionNavigation`, `ChatRunNotice` and `ChatFileList` own previously example-local reusable presentation; Lab retains only synthetic data, callbacks and layout framing. See [catalog.md](https://selfui.shenmo.club/llms/getting-started.md).

## AppShell navigation and account footer

`packages/application/src/app-shell-account.tsx` owns the shared account row. Desktop and narrow navigation keep the same avatar/identity, optional account link/actions and icon logout; no host-specific CSS or new required prop is needed. The shell owns one pending/error handler, while hosts still own logout, navigation and authentication runtime. Failed logout remains actionable in the open sheet; closing the sheet exposes the same error in main content.

The desktop sidebar separates its brand, bounded navigation ScrollArea and non-shrinking account footer. The sheet uses the existing Core Dialog body ScrollArea and footer slot, with a bottom safe-area inset and no duplicate separator. Navigation header/footer slots stay in the navigation region; chat composition gives nested history its remaining height in both desktop and portaled narrow layouts. Username truncation must never shrink the avatar or action targets.

Regression checks cover optional account link/actions, long names/lists, chat slots, active routes, pending/failed/retried logout, selection/route/breakpoint closing and Escape focus restoration. CSS contracts guard the scroll/footer boundary; real Lab browser checks at 320/390/768/1280px must verify bottom geometry and independent scrolling. Consumers remain on released npm packages until a separately authorized stable release and dependency update.

## Stable Tabs lifecycle and checkout verification

Core owns Tab content motion in `packages/core/src/tab-content-motion.ts`.
Changing the active value must not change the content node's React key or
remount its children: drafts, embedded previews and iframe contexts remain alive.
The adapter replays only the panel's `ui-tab-content-in` CSS animation through
`getAnimations()`; it does not restart descendant or unrelated animations.
Reduced-motion/no-animation and hosts without that API keep the stable content
lifecycle without a forced remount. Core regressions check node identity, retained
input state, the target animation and repeated selection; the Lab regression
keeps the embedded preview hidden rather than detached.

Run `npm ci` before validation. `scripts/workspace-resolution.mjs`, called by the
version check and test/build prechecks, verifies that every internal SelfUI
runtime dependency resolves to this checkout's actual workspace package, not a
nested npm copy even when its version matches. A stale/missing link fails with an
`npm ci` instruction rather than producing a false-green test of older sources.
This is library-internal validation only: consuming products continue to require
exact released npm dependencies, with no local-source fallback. `npm run verify`
and `npm run release:check` validate/build/pack locally; neither publishes npm nor
authorizes a release or deployment.
