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

## Staging the live website preview

The preview project has separate `SelfUIPreviewMac` and `SelfUIPreviewiOS`
schemes. Both consume the local Swift package, not the Web bundle. The website
shows only the live SwiftUI content view, not the host window, simulator chrome,
or a static screenshot. The captured view and the input bridge share the same
logical viewport; fitting it to the simulator display doesn't change that space.
Only the macOS app and the iOS simulator build are eligible for relayed previews.
Use a dedicated, logged-in macOS GUI account with full Xcode, a matching iOS
Simulator runtime, Node and FFmpeg with the `libvpx` VP8 encoder.

From the repository root on an authorized development Mac, run the build
check. It verifies the active Xcode and both SDKs, runs the Swift package
tests with that toolchain, and builds and checks both Release app bundles. It
does not install or start either app. Xcode builds and browser acceptance are
**unverified** on the current Windows host.

```bash
bash ci/check-apple-preview.sh
base="$PWD/native/apple/.build/website-preview"
```

The default build gate also exercises the macOS hosted SwiftUI form and composer.
To run those same XCTest cases on iOS, opt in **only on a development Mac**
after a dedicated simulator has already been booted. No other simulator is used
and parallel test clones are disabled:

```bash
bash ci/check-apple-preview.sh --simulator "${PREVIEW_IOS_UDID:?Set the dedicated simulator UUID}"
```

The iOS test runner installs its test bundle. The separate website check below
still needs both actual app streams; passing package tests does not enable them.

For the live preview, provision and boot a **dedicated** iOS simulator named
`SelfUI_Preview_<name>` (no personal state), then use its exact UUID:

```bash
xcrun simctl list devices booted
# Set PREVIEW_IOS_UDID to the chosen dedicated, booted simulator UUID first.
xcrun simctl bootstatus "${PREVIEW_IOS_UDID:?Set the dedicated simulator UUID}" -b
xcrun simctl install "$PREVIEW_IOS_UDID" \
  "$base/ios/Build/Products/Release-iphonesimulator/SelfUIPreviewiOS.app"
export SELFUI_IOS_PREVIEW_SIMULATORS="$PREVIEW_IOS_UDID"
```

There is one macOS slot per gateway and one iOS slot per configured simulator.
A comma-separated `SELFUI_IOS_PREVIEW_SIMULATORS` supports up to four dedicated
UUIDs; install the app in each. Leave the platform's environment setting unset
until that platform is ready to be staged. For a Mac-local smoke test only:

```bash
export SELFUI_MACOS_PREVIEW_APP="$base/macos/Build/Products/Release/SelfUIPreviewMac.app/Contents/MacOS/SelfUIPreviewMac"
export SELFUI_PREVIEW_FFMPEG="$(command -v ffmpeg)"
export SELFUI_PREVIEW_ORIGIN=http://127.0.0.1:5190
export SELFUI_PREVIEW_GATEWAY_PORT=5191
export SELFUI_PREVIEW_PROXY_TOKEN="$(openssl rand -hex 32)"
npm run build
```

Run `npm run preview:gateway` and `npm run preview:staging` in separate
processes inheriting those settings. For this isolated run, do not configure
non-Apple workers or relays. In a third process run:

```bash
node --experimental-strip-types apps/lab/preview-service/check-site.ts http://127.0.0.1:5190 --apple
```

`--apple` requires exactly the full macOS and iOS matrices (159 public
component pages + four applications each) at a loopback HTTP staging origin.
It opens each route, checks nonblank VP8 content in the region the site shows,
and clicks the real SwiftUI Button to verify a visible increment and reset on
both platforms. The check sends ordinary preview events; it doesn't expose
internal app state or write screenshots. For a mixed-platform staging site use
`--rendered` and `SELFUI_PREVIEW_ENABLED_TARGETS` instead.

These checks do not verify every control or replace browser acceptance. Still
required **on both Apple runtimes** before allowing public access:

- Switch the site's platform tab, check the view is inline, and click Button
  increment and reset. In SignIn, toggle password visibility, try a wrong
  value, correct it, then return to the signed-out form. Close and reopen the
  preview to verify instance cleanup.
- Select: change selection and verify the disabled choice cannot be picked.
  DateField: open the in-surface SwiftUI calendar, change the month, and
  verify selecting a day updates the field. ActionMenu: expand, choose a
  checkbox item and verify the result after the menu closes.
- FormDialog: submit empty, edit with Chinese input, toggle notification,
  commit and reopen. SecretDialog: reject the wrong value, accept `demo-secret`,
  and verify closing/reopening clears it. On Account Settings and the
  standalone dialogs test password validation (`selfui`, a replacement of eight
  or more characters), cancellation and local OAuth link/unlink. No real
  credentials are required and no provider is contacted.
- Chat: select, confirm and reopen a project; cancel a second selection without
  changing the committed project. Edit and cancel a Chinese message, exercise
  voice/attachment samples and switch conversation history. No actual model,
  shell, device permission or file operations are involved.
- Also check AppShell navigation, Dialog reopen, ConfirmDialog confirm/cancel,
  copy without touching the pasteboard, ScrollArea viewport drags and the
  SandboxPreview counter reset.

The [deployment notes](../../deploy/mac-selfui/README.md#原生预览接入预留)
explain how a private worker can later be connected to an authorized HTTPS
test site. A source coverage pass does not activate the Compose profile or
publish any routes.
