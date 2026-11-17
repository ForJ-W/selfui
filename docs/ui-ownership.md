# UI implementation ownership and shared patterns

## Boundary

Consumer applications own APIs, schemas, permissions, routing, authentication runtime, approval/confirmation decisions and business state. SelfUI owns reusable visual components, interaction behavior, CSS, responsive variants and non-interactive critical bootstrap presentation. Page composition uses SelfUI components and documented style slots; semantic HTML and layout/spacing utilities are allowed, not independent widget implementations or visual skins.

Do not add per-product branches, storage keys or business endpoints to the UI packages. Do not copy components into applications, edit node_modules or override package internals using descendant selectors, inline styles, Tailwind colors/borders/shadows, or private CSS. Missing capabilities are implemented and tested here first.

## Added capabilities

- `@selfui/core`: `Disclosure` (native details semantics, accessible summary, optional icon/meta/activity treatment). `downloadResource` owns the browser anchor interaction while hosts obtain/authorize resource URLs. `CodeEditor` and table min-width/column-width options remove host editor/table skins. `CheckboxGroup.hideLabel` preserves its accessible legend without host selectors.
- `@selfui/core/embedded-scroll-area`: `embeddedScrollAreaStyles` and `embeddedScrollAreaScript` for an opaque isolated document. The static fallback uses thin native chrome; enhanced overlay is opt-in alongside script execution. Both the React ScrollArea and DOM adapter use the same bounded geometry function. The adapter never requires same-origin access or network imports.
- `@selfui/application`: `ChatPage`, `ChatHeader`, `ChatWorkspace`, `ChatMessage`, `ChatContent`, `ChatComposer`, `ChatArtifactPanel`, `SandboxPreview`; agent conversation (`ChatThread`, `ChatActivity`, `ChatPlan`, `ChatToolCall`, `ChatCommandOutput`, `ChatFileDiff`, `ChatApproval`, `ChatAttachments`, `ChatAttachmentPreview`, `ChatMessageActions`, `ChatResponse`, `ChatFollowUps`, `ChatSessionNavigation`, `ChatRunNotice`, `ChatFileList`, `ChatChangeSummary`, `ChatFileReview`; see [chat.md](./chat.md)); resource-browser composition (`ResourceWorkspace`, `ResourceBrowserLayout`, `ResourceIcon`, `ResourcePreview`); generic `RecordList` and `RecordRow`.
- `AppShell.layout`: standard/chat. `content`: page/workspace/contained-workspace. Brand name/square logo are explicit presentation options, not product selectors. No forced host palette.
- `@selfui/auth`: `AuthLoadingScreen`; `@selfui/auth/boot`: the build-time `selfuiBoot()` plugin and testable `renderSelfUIBoot()` share critical CSS/markup. Host HTML contains only three `<!-- selfui:boot-* -->` markers; generated HTML is self-contained before JS/CSS download. The plugin preserves host title, brand assets and runtime-config scripts.
- `@selfui/utils/ui-policy`: **Node-only development tooling**, not imported by the browser utility barrel. `auditUI` checks native widgets, private CSS/HTML, inline skins, unknown classes, styling overrides, opaque computed classes, composite-widget roles, clipboard/download forks and additional UI libraries. `verifyUIInstallation` accepts only an exact stable official registry version, matching release commit, tarball and SHA-512 lock integrity; it rejects local source/link/workspace dependencies, URL/Git/archive dependencies, vendor copies and prereleases. TypeScript 7's native CLI does not expose the AST API, so consumers use the dev-only `typescript-parser` alias to TypeScript 6; their normal typechecker remains unchanged.

## Public style slots

Style sheets in application are split into `chat.css`, `chat-activity.css`, `chat-parts.css`, `resource-workspace.css`, `record-list.css`, `data-workspace.css`. `sf-chat-*`, `sf-resource-*`, `sf-data-*` and generic `sf-*` slots declared there are public presentational compositions; their DOM must be kept consistent during library upgrades. They contain no business requests, authorization, source sanitization or state persistence. `sf-card-actions-inline`, `sf-toolbar-plain`, `sf-fieldset-reset`, `sf-search-fluid` provide shared treatments formerly implemented with host overrides. Extend explicit props when a pattern needs more behavior; do not grow a host skin.

## Published registry integration only

All consumer projects use the same exact stable SelfUI version from `https://dev.shenmo.club/ui/~npm/`. No `file:`, `link:`, `workspace:`, Git/URL, local archive, vendor or prerelease fallback is allowed, including during local development. Missing capabilities must be implemented and verified in SelfUI, then published with separate authorization before consumers change their dependencies.

The release uses a matching version tag and the existing `utils → core → application → auth → account` CI publish workflow. Consumer `.npmrc` files declare the scoped registry without credentials and save exact versions. `selfui-release.json` records `npm-registry`, version, registry, package gitHead, tarball URL and integrity from the actual published metadata. The lock and installed package names/versions must match; integrity remains mandatory when npm omits registry-resolved URLs from lockfiles. Source snapshot generation is not supported.

A consumer must pass clean `npm ci`, policy checks, tests and build with no sibling SelfUI source directory present. Publishing packages does not deploy the library site, publish consumer images or authorize any server change.

## Typography and nested scrolling

- Core owns the shared `--font-cjk` sans-serif fallback. UI prose, including Chat and navigation descriptions, uses `--font-sans`; source, commands and structured technical values use `--font-mono`. Both stacks include the shared CJK fallback so Chinese labels and comments do not fall back to platform monospace/bitmap/serif fonts. The Auth bootstrap also uses `--font-sans` when available and remains self-contained before the app stylesheet loads. Font assets still belong to the host (the Lab loads its existing Manrope/Noto Sans SC variable assets); no new network font service is required.
- Generic `ScrollArea`, including CodeBlock, CodeEditor and horizontal-only examples, preserves native per-axis scroll chaining with `overscroll-behavior: auto`. Do not intercept wheel/touch events or manually forward deltas: at either edge or without overflow, the browser selects the scrollable ancestor. Keep the select viewport's explicit containment and modal background scroll lock; this is not authorization to scroll behind an open modal. Thumb pointer capture, forced-colors and keyboard behavior remain unchanged.
- Upgrade checks: wheel over short/long code blocks and nested areas at top, middle and bottom; horizontal-only and two-axis content; Ctrl+wheel; thumb dragging; open select/dialog background lock; Chinese sidebar/code text at desktop and narrow widths. DOM tests check the actual CSS contracts and uncancelled wheel events, not a simulated claim of native browser scroll chaining.
- Lab feature previews run in a same-origin iframe. Their bridge forwards only a bounded wheel delta that no local scrollable ancestor can consume, validates the child window and origin, and asks the host to consume the nearest scrollable ancestor. It does not forward modal locks, pointer/thumb drags or cross-origin messages, and it does not replace generic ScrollArea chaining.

## Scroll viewport measurement and async content

`packages/core/src/scroll-viewport.ts` owns native viewport measurement. The absolute overlay and its translated thumbs must be excluded for the synchronous layout read: otherwise their old offset contributes to scrollable overflow after content shrinks, creating a phantom empty tail and a slow, frame-by-frame return to the real content. Restore the exact display/priority before paint, then position the rail from the browser-clamped offsets. Never reset a still-valid scroll position or replace native wheel/touch chaining with forwarded deltas.

The React adapter observes both the viewport and its direct content elements, excluding the rail, so font/image/CSS-only height changes also refresh geometry. Replaced content is unobserved and all observers are disconnected during cleanup. Keep the rail DOM shape, select containment, pointer capture/dragging, forced-colors and keyboard behavior intact. The opaque-document adapter already uses a fixed overlay and keeps its existing public exports and geometry helper.

Regression coverage models overlay-contaminated vertical and horizontal extents, native offset clamping without scripted resets, exact style restoration on failure, content-only resize, replacement and cleanup. Real browser checks must shrink long content while scrolled to the end (without focusing a control inside the viewport), verify both axes and retained thumb capture, and check the actual Lab catalog at desktop/mobile widths. A normal jsdom scrollHeight stub alone cannot establish the absence of this browser layout feedback loop.

## Upgrade checklist

Verify the one-way package graph; inspect all new files and thin index/AppShell entrypoints; keep IME, disabled/busy, action separation, opaque iframe CSP/sandbox and native scrolling/forced-colors semantics; run shared and consumer tests, typechecks/builds, and real browser desktop/mobile interactions. Builds alone are not a business API or production acceptance test. Changes to billing, OAuth, upload state, execution approval and DNS writes are outside this UI boundary.

## Public-first catalog and application composition

All reusable components/tools have one independent public entry, implementation, preview and regression before a feature references them. Application/feature navigation is not the npm package graph. `applications/registry.ts` references canonical IDs, never copies documents. `ChatResponse`, `ChatSessionNavigation`, `ChatRunNotice` and `ChatFileList` own previously example-local reusable presentation; Lab retains only synthetic data, callbacks and layout framing. See [catalog.md](./catalog.md).

## AppShell navigation and account footer
`packages/application/src/app-shell-account.tsx` owns the shared account row. Desktop and narrow navigation keep the same avatar/identity, optional account link/actions and icon logout; no host-specific CSS or new required prop is needed. The shell owns one pending/error handler, while hosts still own logout, navigation and authentication runtime. Failed logout remains actionable in the open sheet; closing the sheet exposes the same error in main content.

The desktop sidebar separates its brand, bounded navigation ScrollArea and non-shrinking account footer. The sheet uses the existing Core Dialog body ScrollArea and footer slot, with a bottom safe-area inset and no duplicate separator. Navigation header/footer slots stay in the navigation region; chat composition gives nested history its remaining height in both desktop and portaled narrow layouts. Username truncation must never shrink the avatar or action targets.

Regression checks cover optional account link/actions, long names/lists, chat slots, active routes, pending/failed/retried logout, selection/route/breakpoint closing and Escape focus restoration. CSS contracts guard the scroll/footer boundary; real Lab browser checks at 320/390/768/1280px must verify bottom geometry and independent scrolling. Consumers remain on released npm packages until a separately authorized stable release and dependency update.
