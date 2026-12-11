# SelfUI Android

Native Jetpack Compose renderer for SelfUI. The module implements the complete
159-entry shared catalogue: 70 Core, 16 Application, 7 Auth, 3 Account and 63
Chat capabilities.

The renderer uses Material 3 buttons, text fields, switches, sliders, radio and
checkbox controls, chips, exposed dropdown menus, date pickers, drawers, tabs,
native dialogs, document selection and the Compose clipboard APIs. It does not
load a WebView, React DOM or the SelfUI Web bundle.

Requirements:

- JDK 17
- Android SDK Platform 36
- Gradle 8.14.3 through the included wrapper

```powershell
cd native/android
.\gradlew.bat :selfui:compileDebugKotlin
.\gradlew.bat :selfui:testDebugUnitTest
.\gradlew.bat :selfui:assembleDebug
.\gradlew.bat :selfui:assembleRelease
.\gradlew.bat :selfui:lintDebug
```

Local verification: Kotlin compilation, unit tests, Debug/Release AAR builds and
Android lint pass. The development artifact follows workspace version `1.1.23`.
It is not yet published to Maven and has no production signing.

## Staging the live website preview

Use dedicated Android emulators (not phones or personal-use AVDs), with SDK 36
and a VP8 encoder. Create independently named AVDs with names beginning with
`SelfUI_Preview_`; start each on its own emulator port, using no Google account
or other personal state. Each slot belongs exclusively to one preview gateway.
The preview APK is separate from the publishable Android library.

From the SelfUI workspace root:

```powershell
$slots = [ordered]@{
    'emulator-5584' = 'SelfUI_Preview_Stage_A'
    'emulator-5586' = 'SelfUI_Preview_Stage_B'
}
$env:SELFUI_ANDROID_PREVIEW_WORKERS = ($slots.Keys | ForEach-Object { "$_=$($slots[$_])" }) -join ','
# Optional: $env:SELFUI_ANDROID_PREVIEW_ADB = 'C:\Android\Sdk\platform-tools\adb.exe'
$adb = if ($env:SELFUI_ANDROID_PREVIEW_ADB) { $env:SELFUI_ANDROID_PREVIEW_ADB } else { 'adb' }
.\native\android\gradlew.bat -p native/android :preview:assembleDebug
if ($LASTEXITCODE -ne 0) { throw 'Preview APK build failed.' }
foreach ($serial in $slots.Keys) {
    $avd = & $adb -s $serial emu avd name
    if ($LASTEXITCODE -ne 0 -or $avd[0].Trim() -ne $slots[$serial]) {
        throw "Expected dedicated preview emulator on $serial."
    }
    & $adb -s $serial install -r native/android/preview/build/outputs/apk/debug/preview-debug.apk
    if ($LASTEXITCODE -ne 0) { throw "Preview APK install failed on $serial." }
}
npm run build
$env:SELFUI_PREVIEW_ORIGIN = 'http://127.0.0.1:5190'
$env:SELFUI_PREVIEW_GATEWAY_PORT = '5191'
$env:SELFUI_PREVIEW_PROXY_TOKEN = [Convert]::ToHexString([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(32)).ToLowerInvariant()
```

The token-generation line uses PowerShell 7. Start `npm run preview:gateway`
and `npm run preview:staging` in separate processes inheriting the same
environment (in particular, use the same proxy token in both; don't put the
token in a URL or the browser build). Both bind to loopback. The site on **5190**
serves built static files and proxies only `/__selfui/native-preview/`; the
gateway on **5191** owns the worker leases. Vite is not used by either runtime
process.

In a browser with VP8 WebCodecs support, choose **Android** on
**Public / Button** and **Applications / Authentication / SignIn**. Button shows
an interactive count. SignIn uses the demo values printed in the fixture and
never connects to an identity service. In two tabs, clicking only one Button
must leave the other at zero. Close one tab or switch its platform, reopen, and
verify the new fixture starts with no previous state. A third session while
both slots are busy must not steal either slot. The streamed canvas does not
forward the native accessibility tree.

If the gateway is absent or cannot find the requested runtime, the site shows
**未接入**. The runner does not capture the emulator's main framebuffer, accept
Android system keys or enable shell commands from the browser. The preview APK
requires API 29+ to enumerate its own windows on the private display (the
library minimum remains API 26). Window-local pointer and text routing covers
both the preview surface and its native menus/dialogs. The staging
harness is intentionally loopback-only. When using Android on a separate
preview host, run only `npm run preview:gateway` there with the same public
origin and a distinct private-hop token. The
[site deployment notes](../../deploy/mac-selfui/README.md#原生预览接入预留) show
how to connect it to the aggregate gateway without exposing ADB or developer
loopback addresses to visitors.
