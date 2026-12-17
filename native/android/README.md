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
Android lint pass. The development artifact follows workspace version `1.1.24`.
It is not yet published to Maven and has no production signing.

## Showcase app and snapshot export

`native/android/preview` builds the standalone **SelfUI Showcase** APK
featuring a searchable list of all 161 registered Jetpack Compose scenes,
light/dark theme switching, and an offline snapshot exporter.

From the repository root:

```powershell
.\native\android\gradlew.bat -p native/android :preview:assembleDebug
adb install -r native/android/preview/build/outputs/apk/debug/preview-debug.apk
```

To export offline Light/Dark PNG snapshots and `manifest-fragment.json` from an
attached device or emulator and merge them into the static Lab:

```powershell
adb shell am start -n dev.selfui.preview.live/dev.selfui.preview.PreviewActivity --ez exportSnapshots true --es snapshotVersion 1.1.41
adb pull /sdcard/Android/data/dev.selfui.preview.live/files/selfui-snapshots apps/lab/public/native-previews/android
npm run native:snapshots:merge
npm run native:snapshots:check
```

The preview APK is separate from the publishable Android library (`:selfui`).
