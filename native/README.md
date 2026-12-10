# SelfUI native renderers

This directory contains the official native implementations of the SelfUI
design system. Web stays on React DOM; Windows, Android, macOS and iOS use each
platform's own UI toolkit. Native controls do not load the SelfUI Web bundle,
React DOM, a browser engine or a WebView-based runtime.

| Target | Toolkit | Source |
| --- | --- | --- |
| Web | React DOM / semantic HTML | `packages/core` and sibling packages |
| Android | Jetpack Compose / Material 3 | `native/android` |
| Apple | SwiftUI, with platform-native UIKit/AppKit integration where required | `native/apple` |
| Windows | WinUI 3 / Windows App SDK | `native/windows` |

The canonical design tokens and the complete cross-platform capability matrix
live in `native/contracts`. Generated Kotlin, Swift and C# bindings are checked
in so consumers never need Node to build a native package.

## Shared catalogue and public export audit

`native/contracts/catalog.json` currently contains **159 native capabilities**:

| Collection | Capabilities |
| --- | ---: |
| Core | 70 |
| Application | 16 |
| Auth | 7 |
| Account | 3 |
| Chat | 63 |

Every catalogue entry requires a public declaration named `SelfUI<Capability>` in
Android Compose, Windows WinUI 3 and Apple SwiftUI. The Web renderer remains the
React DOM implementation already published through the workspace packages.

The four Web UI package roots expose 165 PascalCase runtime exports. In addition
to the 159 catalogue entries, six HTML table parts map to the native Table
column/row/cell and caption API. No native parity exceptions remain in
`native/contracts/web-surface.json`; the default gate rejects newly unclassified
exports, duplicates and stale mappings, while the complete gate rejects future
pending exceptions.

The five foundational controls (`Button`, `TextField`, `Switch`, `Select` and
`CheckboxField`) additionally have detailed property, state, accessibility and
fixture contracts in `components.json`. The other entries are governed by the
capability catalogue: platform-native structure and behavior, the same semantic
name and shared tone/status/role enums.

## Implementation status

| Renderer | Implementation | Verification |
| --- | --- | --- |
| Web | React DOM | TypeScript, Vitest, CI and production build |
| Android | Jetpack Compose / Material 3 | `compileDebugKotlin`, unit tests, Debug/Release AAR and `lintDebug` pass locally |
| Windows | WinUI 3 / Windows App SDK | Release build is `0 warnings / 0 errors`; NuGet pack passes locally |
| Apple | SwiftUI | All 159 source capabilities implemented; Swift syntax validated, but `swift test` has **not** run because this workspace is on Windows |

The Apple package remains intentionally marked `source-unverified`. A macOS/Xcode
runner must execute `swift test` and an iOS/macOS sample build before Apple can
be called verified. The source gate and Linux syntax/corpus check do not prove SDK compilation.

## Native interaction choices

The renderers use platform controls rather than shared drawing primitives:

- Android: Material 3 buttons, text fields, switches, sliders, chips, exposed
  dropdown menus, `DatePickerDialog`, drawers, tab rows, document picker,
  clipboard and native dialogs.
- Windows: WinUI 3 `Button`, `TextBox`, `PasswordBox`, `ToggleSwitch`,
  `ComboBox`, `CalendarDatePicker`, `NavigationView`, `TabView`, `Expander`,
  `ContentDialog`, file pickers, drag/drop and Windows clipboard.
- Apple: SwiftUI `Button`, `TextField`, `SecureField`, `Toggle`, `Picker`,
  `Slider`, `DatePicker`, `DisclosureGroup`, `NavigationStack`, sheets,
  `fileImporter`, drop destination and platform pasteboard integration.

Chat transport, persistence, tool execution, microphone capture, artifact
materialization and authorization remain host responsibilities. The native
controls expose typed callbacks and state slots for those capabilities.

## Shared source of truth

`native/contracts` owns:

- semantic color, spacing, radius, sizing, typography and motion tokens
- shared enums for tone, surface, orientation, loading, activity status, chat
  role and toast position
- the complete capability catalogue
- detailed contracts and fixtures for the five foundational controls

Do not add an independent component name, brand color, size or semantic enum to
only one renderer. Update the shared contract, implement all participating
platforms, regenerate bindings and run:

```powershell
npm run native:check
```

The validator fails if a catalogue capability is missing from any renderer, if
generated bindings are stale, or if native source gains a WebView/Web-package
dependency.

## Platform build commands

Android:

```powershell
cd native/android
.\gradlew.bat :selfui:compileDebugKotlin :selfui:testDebugUnitTest
.\gradlew.bat :selfui:assembleDebug :selfui:assembleRelease
.\gradlew.bat :selfui:lintDebug
```

Apple, on macOS/Xcode:

```bash
cd native/apple
swift test
```

Windows:

```powershell
cd native/windows
dotnet build src/SelfUI.WinUI/SelfUI.WinUI.csproj --configuration Release
dotnet pack src/SelfUI.WinUI/SelfUI.WinUI.csproj --configuration Release
```

## Distribution boundary

All native development artifacts follow the workspace version (`1.1.14`).
Maven, NuGet, Swift Package Registry publication, signing, store packaging and
production deployment remain separate authorization steps. A successful local
build is not a publication or deployment.
