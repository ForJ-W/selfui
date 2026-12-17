# SelfUI Native Platform Renderers

> Version: `1.1.41` · Contracts: `native/contracts/` (catalog `v1.0.0`, tokens `v1.0.0`)

## Platform Parity Matrix

| Platform | Contract Status |
| --- | --- |
| `web` | `verified` |
| `android` | `verified` |
| `windows` | `verified` |
| `apple` | `source-unverified` |

## Shared Capability Catalogue

| Collection | Count | Public Native APIs |
| --- | --- | --- |
| `core` | 71 | `SelfUIActionMenu`, `SelfUIAffix`, `SelfUIAutocomplete`, `SelfUIAvatar`, `SelfUIBadge`, `SelfUIBreadcrumbs`, `SelfUIButton`, `SelfUICapabilityStatusList`, `SelfUICard`, `SelfUICarousel`, `SelfUICheckbox`, `SelfUICheckboxField`, `SelfUICheckboxGroup`, `SelfUICodeBlock`, `SelfUICodeEditor`, `SelfUICollapse`, `SelfUIColorSwatchGroup`, `SelfUIConfirmDialog`, `SelfUICopyValue`, `SelfUIDataTable`, `SelfUIDateField`, `SelfUIDialog`, `SelfUIDisclosure`, `SelfUIEmptyState`, `SelfUIErrorNotice`, `SelfUIFeedbackProvider`, `SelfUIField`, `SelfUIFileDropzone`, `SelfUIFilePicker`, `SelfUIGradientText`, `SelfUIIcon`, `SelfUIImageViewer`, `SelfUIInfiniteList`, `SelfUIInlineAlert`, `SelfUIInput`, `SelfUIKeyValue`, `SelfUILoadingRows`, `SelfUIMeter`, `SelfUINavGroup`, `SelfUINumberField`, `SelfUIPageHeader`, `SelfUIPageLoading`, `SelfUIPageTransition`, `SelfUIPagination`, `SelfUIPopover`, `SelfUIProgress`, `SelfUIRadioGroup`, `SelfUIResourceList`, `SelfUIResultState`, `SelfUIScrollArea`, `SelfUISearchField`, `SelfUISegmentedControl`, `SelfUISelect`, `SelfUISelectedFiles`, `SelfUISkeleton`, `SelfUISlider`, `SelfUISpinner`, `SelfUIStatistic`, `SelfUISurface`, `SelfUISwitch`, `SelfUITable`, `SelfUITabs`, `SelfUITag`, `SelfUITagInput`, `SelfUITextField`, `SelfUITextarea`, `SelfUIThemeModeButton`, `SelfUITimeline`, `SelfUIToastProvider`, `SelfUIToolbar`, `SelfUITooltip` |
| `application` | 16 | `SelfUIAppShell`, `SelfUIAppShellAccountPanel`, `SelfUIDataWorkspace`, `SelfUIErrorBoundary`, `SelfUIFormDialog`, `SelfUIFormGrid`, `SelfUIInlineNote`, `SelfUILoadState`, `SelfUIMetadataSummary`, `SelfUIRecordList`, `SelfUIRecordRow`, `SelfUIResourceBrowserLayout`, `SelfUIResourceIcon`, `SelfUIResourcePreview`, `SelfUIResourceWorkspace`, `SelfUISecretDialog` |
| `auth` | 7 | `SelfUIAuthDivider`, `SelfUIAuthError`, `SelfUIAuthLayout`, `SelfUIAuthLoadingScreen`, `SelfUIAuthProgress`, `SelfUIAuthenticationSettings`, `SelfUIPasswordInput` |
| `account` | 3 | `SelfUIAccountOAuthDialog`, `SelfUIAccountPasswordDialog`, `SelfUIAccountSettings` |
| `chat` | 63 | `SelfUIChatActivity`, `SelfUIChatActivityIcon`, `SelfUIChatActivityViewButton`, `SelfUIChatApproval`, `SelfUIChatArtifactPanel`, `SelfUIChatAttachmentPreview`, `SelfUIChatAttachments`, `SelfUIChatChangeSummary`, `SelfUIChatCommandActivity`, `SelfUIChatCommandOutput`, `SelfUIChatComposer`, `SelfUIChatComposerAttachmentsMenu`, `SelfUIChatComposerDictationButton`, `SelfUIChatComposerMenu`, `SelfUIChatComposerModelPicker`, `SelfUIChatComposerPlanButton`, `SelfUIChatComposerReferences`, `SelfUIChatComposerRunActions`, `SelfUIChatComposerSelect`, `SelfUIChatComposerSpeedPicker`, `SelfUIChatContent`, `SelfUIChatConversationSidebar`, `SelfUIChatExecutionGroup`, `SelfUIChatExploration`, `SelfUIChatFileDiff`, `SelfUIChatFileList`, `SelfUIChatFileReview`, `SelfUIChatFollowUps`, `SelfUIChatHeader`, `SelfUIChatHeaderActions`, `SelfUIChatHistorySidebar`, `SelfUIChatImageActivity`, `SelfUIChatInlineMessageEdit`, `SelfUIChatLanding`, `SelfUIChatMarkdown`, `SelfUIChatMessage`, `SelfUIChatMessageActions`, `SelfUIChatMessageQueue`, `SelfUIChatPage`, `SelfUIChatPageNotice`, `SelfUIChatPlan`, `SelfUIChatPlanProposal`, `SelfUIChatProjectDialog`, `SelfUIChatReplyActions`, `SelfUIChatResponse`, `SelfUIChatRetryButton`, `SelfUIChatRunNotice`, `SelfUIChatSessionNavigation`, `SelfUIChatSidebarToggle`, `SelfUIChatTaskRun`, `SelfUIChatThinking`, `SelfUIChatThread`, `SelfUIChatToolCall`, `SelfUIChatToolDetails`, `SelfUIChatTurn`, `SelfUIChatUserMessage`, `SelfUIChatVoiceButton`, `SelfUIChatVoiceControls`, `SelfUIChatVoiceSession`, `SelfUIChatVoiceStartIcon`, `SelfUIChatVoiceWaveform`, `SelfUIChatWorkspace`, `SelfUISandboxPreview` |

## Web Composed Subcomponents

| Web Export | Native Mapping |
| --- | --- |
| `TableBody` | Composed via `SelfUITable` |
| `TableCaption` | Composed via `SelfUITable` |
| `TableCell` | Composed via `SelfUITable` |
| `TableHead` | Composed via `SelfUITable` |
| `TableHeader` | Composed via `SelfUITable` |
| `TableRow` | Composed via `SelfUITable` |

SelfUI is maintained as a multi-renderer design system. The Web renderer stays
React DOM; Windows, Android, macOS and iOS use their platform-native UI
toolkits. Native packages cannot load the SelfUI Web bundle, React DOM or a
browser-embedded runtime.

## Ownership

| Platform | Native toolkit | Location | Distribution |
| --- | --- | --- | --- |
| Web | React DOM / semantic HTML | `packages/*` | npm |
| Android | Jetpack Compose / Material 3 | `native/android` | Maven artifact, not published |
| Apple | SwiftUI / native UIKit and AppKit integration | `native/apple` | Swift Package, not published |
| Windows | WinUI 3 / Windows App SDK | `native/windows` | NuGet, not published |

The Web packages remain the only Web implementation. Native source does not
import `@selfui/*`, React DOM or browser packages.

## Source of truth and capability parity

`native/contracts` owns the shared design system data:

- semantic colors, spacing, radii, sizing, typography and motion tokens
- shared tone, surface, orientation, loading, activity, chat-role and toast
  enums
- the complete capability catalogue
- detailed contracts and fixtures for five foundational controls

`npm run native:generate` generates checked-in Kotlin, Swift and C# bindings.
`npm run native:check` verifies that generated files are current, validates Web
token parity and checks the complete native capability matrix.

### Shared catalogue vs. the Web public API

`catalog.json` contains 159 capabilities:

| Collection | Count | Scope |
| --- | ---: | --- |
| Core | 70 | controls, forms, overlays, navigation, data display and feedback |
| Application | 16 | app shell, workspaces, forms, records and resources |
| Auth | 7 | authentication layout, progress, errors and settings |
| Account | 3 | account settings, password and OAuth flows |
| Chat | 63 | conversation, composer, tools, voice, artifacts and navigation |

Every participating renderer must expose a public `SelfUI<Capability>`
implementation. The validator fails closed when any platform is missing a
catalogue entry or if generated bindings are stale.

The counter is not a feature-completion or SDK-build result. The reverse audit
reads the actual runtime exports of the four public UI package entry points,
not just the names that someone has already added to the catalogue. Of 165
PascalCase Web UI exports, six table markup helpers are composed through the
native Table API (including caption). No native parity exceptions remain in `native/contracts/web-surface.json`.
`FeedbackProvider` supplies stacked notifications and queued async confirmation,
and `ChatMarkdown` supplies safe CommonMark/GFM rendering rather than plain text.
Both an unknown export and a stale mapping fail the regular source gate;
`npm run native:check:complete` also fails if a future pending exception is added. The 159 component routes / 4 app routes on the website
are a different inventory; several public APIs are composed on one page.

The five foundational controls (`Button`, `TextField`, `Switch`, `Select` and
`CheckboxField`) additionally have detailed property, state, accessibility and
fixture contracts in `components.json`. Other capabilities use explicit native
APIs and the shared semantic enums in `catalog.json`.

### Web renderer regression coverage

The Web parity surface uses existing core inputs, disclosures, tables and dialogs
where possible. The added controls use browser-native file, radio and range
inputs; they do not read file content or decide host permissions. The Lab renders
every catalogue example in tests, and the core interaction suite exercises keyboard
selection, duplicate-file removal, stacked feedback and retryable confirmations.
Source parity and Web tests do not replace the native SDK or runtime gates.

## Native behavior

### Android

The Android renderer uses Material 3 and platform Compose primitives: buttons,
text fields, switches, sliders, radio controls, exposed dropdown menus, date
dialogs, drawers, tabs, document selection, clipboard APIs and native dialogs.
The module emits Debug and Release AARs and enforces the public API with Kotlin
explicit API mode.

### Windows

The Windows renderer uses WinUI 3 and Windows App SDK controls: `Button`,
`TextBox`, `PasswordBox`, `ToggleSwitch`, `ComboBox`, `CalendarDatePicker`,
`NavigationView`, `TabView`, `Expander`, `ContentDialog`, native file pickers,
drag/drop and Windows clipboard APIs. Components are native `UserControl`
derivations and do not embed browser content.

### Apple

The Apple package is shared by macOS and iOS through SwiftUI. It uses `Button`,
`TextField`, `SecureField`, `Toggle`, `Picker`, `Slider`, `DatePicker`,
`DisclosureGroup`, `NavigationStack`, sheets, `fileImporter`, drop destinations
and the platform pasteboard. Platform-conditional UIKit/AppKit interop is limited
to capabilities that have no SwiftUI-only equivalent.

Apple transport, OAuth client sessions, microphone capture and artifact storage
remain host responsibilities.

### Chat boundary

Chat components render semantic messages, activities, plans, approvals, files,
voice state, artifacts and navigation. They do not execute commands, call a model
or persist conversation data. Hosts supply content, status and callbacks and own
permissions, validation, cancellation and all data access.

### Native form and interaction checks

The native form sheet uses seven field kinds. Disabled fields submit their
declared value; required checkboxes must be checked; choices must be enabled;
numbers are finite safe integers unless fractions are explicitly allowed, with
optional inclusive bounds. Validation does not close the sheet or discard the
draft. The public mobile/desktop controls use protected password editors. The
24 examples in `native/contracts/form-submission.json` run against the actual
Kotlin, C# and Swift field rules, independently of rendering.

- Android: `:selfui:testDebugUnitTest`, then run `NativeInteractionTest` on a
  dedicated emulator (not a default/unqualified ADB target).
- Windows: from `native/windows`, run `dotnet run --project tests/FormContracts`
  and `dotnet run -c Release --project tests/Interactions` in a GUI session.
  The latter tests the real WinUI controls and only uses the app's own XAML tree.
- Apple: the package has hosted SwiftUI control tests in addition to the rules
  corpus. Follow `native/apple/README.md` on an authorized Mac. Passing the
  portable rule tests (`bash ci/check-swift-source.sh` on Linux with Swift 6)
  or parsing for an Apple target does **not** type-check SwiftUI.

## Verification status

| Renderer | Evidence | Status |
| --- | --- | --- |
| Web | CI checks, TypeScript, Vitest and production Lab build | Verified in workspace gate |
| Android | Kotlin compile, unit tests, Debug/Release AAR builds and `lintDebug` | Verified locally against SDK 36 |
| Windows | WinUI 3 Release build and NuGet pack | Verified locally with 0 warnings / 0 errors |
| Apple | 159 SwiftUI source capabilities verified against the catalogue | **UNVERIFIED** until `swift test` runs on macOS/Xcode |

Apple SDKs are not available on this Windows host. A matching source declaration
for each catalogue entry is not proof of behavior or compilation. Xcode package
tests, both native app builds and the live previews on a dedicated Apple runner
are still required; no signing, distribution or deployment is implied.

## Website previews

The upper-right platform choice is shared by the catalogue, component pages
and application examples. Web runs interactively in the visitor's browser.
Native tabs (`Windows`, `Android`, `macOS`, `iOS`) run entirely inside the
single static `selfui` Nginx container with zero external preview workers,
sidecar gateways, tunnels or remote frame streaming:

- **Offline real-device snapshots**: `apps/lab/public/native-previews/manifest.json`
  and per-platform PNG assets captured from the real WinUI 3, Jetpack Compose
  and SwiftUI preview hosts (covering light and dark themes).
- **Platform native code**: component and application code tabs switch to
  corresponding C# (`WinUI 3`), Kotlin (`Jetpack Compose`) or Swift (`SwiftUI`)
  snippets using canonical `SelfUI<Capability>` symbols.
- **Standalone Showcase apps**: visitors who want full live native input and
  gesture interaction run or download the standalone platform Showcase app
  directly on their own device.
- **Pending vs. unregistered**: pages with registered native scenes whose
  platform snapshot has not yet been exported show **原生快照待生成**;
  Web-only hooks/utilities show **未接入**.

| Website tab | Preview presentation | Registered public pages / application entries | Snapshot & Showcase status |
| --- | --- | --- | --- |
| Web | React DOM in the visitor's browser | 159 / 4 | Interactive Web previews |
| Windows | Real WinUI 3 offline snapshots + C# code + WinUI Showcase | 159 / 4 | Exported locally via `--export-snapshots` |
| Android | Real Compose offline snapshots + Kotlin code + Android Showcase APK | 159 / 4 | Exported from API 31 device via `SnapshotExporter` (161 PNGs) |
| macOS | SwiftUI offline snapshots + Swift code + macOS Showcase App | 159 / 4 (source) | Exported via blind GitHub Actions (`macos-15-intel`, `apple-snapshots` prerelease) or local Xcode 16+; pulled by `npm run native:snapshots:pull` |
| iOS | SwiftUI offline snapshots + Swift code + iOS Showcase App | 159 / 4 (source) | Exported via blind GitHub Actions (`macos-15-intel` ephemeral Simulator) or local Xcode 16+; pulled by `npm run native:snapshots:pull` |

Use the platform guides to run the standalone Showcase app or regenerate
offline snapshots for the static site:
[Android](https://for.shenmo.club/ui/selfui/src/branch/main/native/android/README.md#showcase-app-and-snapshot-export),
[Windows](https://for.shenmo.club/ui/selfui/src/branch/main/native/windows/README.md#showcase-app-and-snapshot-export),
[macOS/iOS](https://for.shenmo.club/ui/selfui/src/branch/main/native/apple/README.md#showcase-app-and-snapshot-export).
The [deployment guide](https://for.shenmo.club/ui/selfui/src/branch/main/deploy/mac-selfui/README.md#多端原生预览) explains
the single-container static Nginx deployment. After exporting any platform's
`manifest-fragment.json`, run `npm run native:snapshots:merge` and validate
all referenced assets with `npm run native:snapshots:check`.

For automated one-way Apple snapshot builds without upgrading the Forgejo
deploy host, mirror `main` from Forgejo Push Mirror to a private GitHub
repository (`export-apple-snapshots.yml` runs on `macos-15-intel` using `GITHUB_TOKEN`
alone, with zero Forgejo URLs or tokens) and configure Forgejo repository
secrets `SELFUI_APPLE_SNAPSHOTS_REPO` (`owner/repo`) and `SELFUI_GITHUB_TOKEN`
(read-only `Contents` PAT) so CI pulls `apple-snapshots.tar.gz` before
packing the static site.

`apps/lab/src/docs/native-preview-coverage.test.ts` requires every public
component and application page to be registered across all four native
Showcase targets. Set `SELFUI_NATIVE_PREVIEW_COVERAGE=report` (or
`require-all`) to print the source matrix.

## Build and test

### Android

Requirements: JDK 17, Android SDK Platform 36 and Gradle 8.14.3.

```powershell
cd native/android
.\gradlew.bat :selfui:compileDebugKotlin
.\gradlew.bat :selfui:testDebugUnitTest
.\gradlew.bat :selfui:assembleDebug
.\gradlew.bat :selfui:assembleRelease
.\gradlew.bat :selfui:lintDebug
```

### Apple

Runtime deployment targets: macOS 13 and iOS 16 or newer. Building requires full Xcode with a Swift 6 toolchain (Xcode 16 or newer) on a macOS version supported by that Xcode. Command Line Tools alone are not sufficient for the preview projects or iOS Simulator.

From the repository root on an authorized macOS development host:

```bash
bash ci/check-apple-preview.sh
```

This verifies the active Xcode and SDKs, runs the Swift package tests, and
builds both Release website-preview apps. Only after running the Apple staging
check (`check-site.ts ... --apple`, exact routes plus native Button interactions)
and the browser scenarios should either target be published.
Installing, launching and testing browser input are separate runtime checks.
No Apple executor is configured in the current CI workflow.

iOS and macOS signing requires Apple certificates and a macOS CI runner.

### Windows

Requirements: Windows 10 1809+, .NET 10 SDK and Windows App SDK 2.7 build tools.

```powershell
cd native/windows
dotnet build src/SelfUI.WinUI/SelfUI.WinUI.csproj --configuration Release
dotnet pack src/SelfUI.WinUI/SelfUI.WinUI.csproj --configuration Release
```

### Shared contracts

```powershell
npm run native:generate
npm run native:check
```

## CI and release boundaries

The repository `verify` command runs `native:check`, shared token checks,
TypeScript, Vitest and the production Web build. Native SDK compilation needs
dedicated Android, Windows and macOS executors.

No native artifact is currently published or production-ready. Publishing to
Maven, NuGet or a Swift package registry, code signing, store packaging and
deployment require separate authorization after platform CI and device-level
acceptance.
