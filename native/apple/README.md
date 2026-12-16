# SelfUI Apple

Native SwiftUI renderer shared by iOS and macOS. The package exposes SwiftUI source for the
159 registered capabilities: 70 Core, 16 Application, 7 Auth, 3 Account
and 63 Chat capabilities.

The controls use native SwiftUI primitives and platform-conditional UIKit/AppKit
interop for pasteboard and other platform services. File selection uses the
native `fileImporter`, drag/drop uses the native SwiftUI drop destination, and
overlays use sheets, alerts and popovers. No WebView, React DOM or SelfUI Web
bundle is loaded.

Requirements:

- A Mac running a macOS version supported by the selected Xcode
- Full Xcode 16 or later with a Swift 6 toolchain
- Deployment targets: macOS 13 and iOS 16

```bash
cd native/apple
swift test
```

For an iOS or macOS application, open or import `Package.swift` in Xcode and add
the `SelfUI` library product.

Verification status is **source-unverified**. The catalogue checks verify source
coverage, not compilation. The Swift package tests and both Xcode preview builds
still need to run on macOS. Do not treat this package as compiled, signed or
store-ready.

## Showcase app and snapshot export

The preview Xcode project has `SelfUIPreviewMac` and `SelfUIPreviewiOS` schemes.
Both consume the local `SelfUI` Swift package directly (no WebView or Web
bundle) and provide a searchable `NavigationSplitView` Showcase across all 161
registered SwiftUI scenes with light/dark theme switching.

From the repository root on an authorized development Mac with Xcode 16+:

```bash
bash ci/check-apple-preview.sh
base="$PWD/native/apple/.build/website-preview"

# Run the standalone macOS Showcase app:
open "$base/macos/Build/Products/Release/SelfUIPreviewMac.app"

# Export offline Light/Dark macOS snapshots for the static Lab:
"$base/macos/Build/Products/Release/SelfUIPreviewMac.app/Contents/MacOS/SelfUIPreviewMac" \
  --export-snapshots apps/lab/public/native-previews/macos

# Export offline Light/Dark iOS snapshots using a dedicated booted Simulator:
xcrun simctl install "$PREVIEW_IOS_UDID" \
  "$base/ios/Build/Products/Release-iphonesimulator/SelfUIPreviewiOS.app"
SIMCTL_CHILD_SELFUI_EXPORT_SNAPSHOTS_DIR="$PWD/apps/lab/public/native-previews/ios" \
  xcrun simctl launch "$PREVIEW_IOS_UDID" dev.selfui.preview.ios

npm run native:snapshots:merge
npm run native:snapshots:check
```

### Automated GitHub Actions export (one-way Forgejo mirror)

When the Forgejo runner or deploy Mac runs an older macOS version without Xcode 16+,
enable automated Apple snapshots with one-way isolation (GitHub has zero Forgejo
URLs, tokens, or callbacks):

1. Create a private GitHub mirror repository for SelfUI (with Actions enabled).
2. In Forgejo **Settings -> Mirror Settings**, configure a Push Mirror of `main` to that GitHub repository.
3. In Forgejo **Settings -> Secrets**, add:
   - `SELFUI_APPLE_SNAPSHOTS_REPO`: `<owner>/<repo>`
   - `SELFUI_GITHUB_TOKEN`: fine-grained GitHub PAT scoped to that repository with `Contents: Read-only`

On `main` pushes that touch Apple files, `.github/workflows/export-apple-snapshots.yml`
exports `macos` + `ios` snapshots on `macos-15-intel` and publishes `apple-snapshots.tar.gz`
to the `apple-snapshots` prerelease. Forgejo CI (`ci/run.sh`) runs
`npm run native:snapshots:pull` to fetch, verify, extract and merge them into
`apps/lab/public/native-previews` (waiting up to 15 minutes only when `HEAD` changes
Apple-relevant paths, otherwise pulling the latest archive immediately or degrading
cleanly when secrets are unset).

Local Xcode builds, Simulator launches and offline snapshot export remain
**unverified** on the current Windows host until run on macOS.
