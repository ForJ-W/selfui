#!/usr/bin/env bash
# Local Apple build gate, run explicitly from a macOS development checkout.
# No deployment or simulator boot. Only --simulator runs tests on an already
# booted, dedicated iOS simulator (Xcode installs its test bundle there).
set -euo pipefail

if [[ $(uname -s) != Darwin ]]; then
  printf '%s\n' 'Apple preview build requires macOS with full Xcode.' >&2
  exit 1
fi
simulator=''
if [[ $# -eq 2 && $1 == --simulator && $2 =~ ^[[:xdigit:]]{8}(-[[:xdigit:]]{4}){3}-[[:xdigit:]]{12}$ ]]; then
  simulator=$2
elif [[ $# -ne 0 ]]; then
  printf '%s\n' 'Usage: bash ci/check-apple-preview.sh [--simulator DEDICATED_BOOTED_IOS_UDID]' >&2
  exit 2
fi

cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."
project=native/apple/preview/SelfUIPreview.xcodeproj
base="$PWD/native/apple/.build/website-preview"
if ! version="$(xcodebuild -version 2>&1)"; then
  printf 'Full Xcode 16 or later must be selected (Command Line Tools alone are insufficient):\n%s\n' "$version" >&2
  exit 1
fi
major="$(printf '%s\n' "$version" | sed -n 's/^Xcode \([0-9][0-9]*\).*/\1/p')"
if [[ -z "$major" || "$major" -lt 16 ]]; then
  printf 'Full Xcode 16 or later is required; found:\n%s\n' "$version" >&2
  exit 1
fi
for sdk in macosx iphonesimulator; do
  if ! xcrun --sdk "$sdk" --show-sdk-path >/dev/null; then
    printf 'The selected Xcode is missing the %s SDK.\n' "$sdk" >&2
    exit 1
  fi
done
if [[ -n "$simulator" ]]; then
  # Match the same dedicated-device allowlist as the website worker. Do not
  # boot, erase, reconfigure or choose a substitute device by model name.
  xcrun simctl list devices booted --json | python3 -c '
import json, re, sys
wanted = sys.argv[1].upper()
devices = json.load(sys.stdin)["devices"]
ok = any(d.get("udid", "").upper() == wanted and d.get("state") == "Booted" and d.get("isAvailable") is True
         and re.fullmatch(r"SelfUI_Preview_[A-Za-z0-9_.-]{1,48}", d.get("name", ""))
         for runtime, rows in devices.items() if runtime.startswith("com.apple.CoreSimulator.SimRuntime.iOS-") for d in rows)
if not ok: sys.exit("Expected an already booted, dedicated SelfUI iOS simulator")
' "$simulator"
fi
printf '%s\n' "$version"
extra_xcode_flags=()
if [[ "${SELFUI_APPLE_ACTIVE_ARCH_ONLY:-0}" == 1 ]]; then
  extra_xcode_flags+=(ONLY_ACTIVE_ARCH=YES)
fi
xcrun swift test --package-path native/apple
xcodebuild -project "$project" -scheme SelfUIPreviewMac -configuration Release \
  -destination 'platform=macOS' -derivedDataPath "$base/macos" \
  CODE_SIGN_IDENTITY=- ${extra_xcode_flags[@]+"${extra_xcode_flags[@]}"} build
xcodebuild -project "$project" -scheme SelfUIPreviewiOS -configuration Release \
  -destination 'generic/platform=iOS Simulator' -derivedDataPath "$base/ios" \
  CODE_SIGNING_ALLOWED=NO ${extra_xcode_flags[@]+"${extra_xcode_flags[@]}"} build

if [[ -n "$simulator" ]]; then
  (cd native/apple && xcodebuild -scheme SelfUI -destination "platform=iOS Simulator,id=$simulator" \
    -derivedDataPath "$base/ios-tests" -parallel-testing-enabled NO CODE_SIGNING_ALLOWED=NO test)
fi

macos_app="$base/macos/Build/Products/Release/SelfUIPreviewMac.app"
ios_app="$base/ios/Build/Products/Release-iphonesimulator/SelfUIPreviewiOS.app"
[[ -x "$macos_app/Contents/MacOS/SelfUIPreviewMac" && -x "$ios_app/SelfUIPreviewiOS" ]] || {
  printf '%s\n' 'Xcode did not produce both native preview executables.' >&2
  exit 1
}
plist=/usr/libexec/PlistBuddy
[[ $("$plist" -c 'Print :CFBundleIdentifier' "$macos_app/Contents/Info.plist") == dev.selfui.preview.macos &&
   $("$plist" -c 'Print :CFBundleIdentifier' "$ios_app/Info.plist") == dev.selfui.preview.ios ]] || {
  printf '%s\n' 'The built bundle identifiers do not match the preview launchers.' >&2
  exit 1
}
"$plist" -c 'Print :UIApplicationSceneManifest' "$ios_app/Info.plist" >/dev/null || {
  printf '%s\n' 'The iOS preview is missing its UIKit scene manifest.' >&2
  exit 1
}
printf 'Built native preview apps (runtime verification is separate):\n%s\n%s\n' "$macos_app" "$ios_app"
