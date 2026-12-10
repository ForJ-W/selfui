# SelfUI Windows

Native WinUI 3 renderer for Windows 10 1809 and later.

```powershell
cd native/windows
dotnet build src/SelfUI.WinUI/SelfUI.WinUI.csproj
dotnet pack src/SelfUI.WinUI/SelfUI.WinUI.csproj --configuration Release
```

The project is pinned to .NET SDK 10.0.404 in `global.json` and Windows App SDK
2.7.0. Controls are native `Button`, `TextBox`, `ToggleSwitch`, `ComboBox` and
`CheckBox` wrappers.

The development package follows the workspace source version (`1.1.17`). This project has no NuGet publication, MSIX packaging or production signing yet.

## Staging the live website preview

Use a dedicated Windows host or VM logged in to a non-personal GUI session;
WinUI and its render surface must be able to start in that session. Do not run
the fixture as a headless Windows service or share a user desktop as a stream.
Install the .NET 10 SDK/runtime and provide an FFmpeg executable with the
`libvpx` VP8 encoder. The preview EXE is not the publishable NuGet library.

From the repository root in PowerShell 7:

```powershell
Push-Location native/windows
try {
    dotnet build preview/SelfUI.WinUI.Preview.csproj --configuration Release
    if ($LASTEXITCODE -ne 0) { throw 'WinUI preview build failed.' }
} finally { Pop-Location }
$env:SELFUI_WINDOWS_PREVIEW_APP = (Resolve-Path 'native/windows/preview/bin/Release/net10.0-windows10.0.26100.0/win-x64/SelfUI.WinUI.Preview.exe').Path
$env:SELFUI_WINDOWS_PREVIEW_SLOTS = '2'  # optional; default 1, maximum 4
$env:SELFUI_PREVIEW_FFMPEG = (Get-Command ffmpeg.exe).Source
$env:SELFUI_PREVIEW_ORIGIN = 'http://127.0.0.1:5190'
$env:SELFUI_PREVIEW_GATEWAY_PORT = '5191'
$env:SELFUI_PREVIEW_PROXY_TOKEN = [Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(32)).ToLowerInvariant()
npm run build
```

Start `npm run preview:gateway` and `npm run preview:staging` in separate
processes inheriting the same origin, port and token. If using a private worker
relay instead, forward the gateway's loopback port and do not run the website
process on the worker. See the [deployment notes](../../deploy/mac-selfui/README.md#原生预览接入预留).

Choose **Windows** in the right corner on **Button** or **SignIn**. Each lease
starts an independent WinUI process. Only its own XAML root is rendered and
only fixture input is handled. Verify that two sessions have independent
counts, reopen one to check that it resets, and in SignIn verify bad demo
credentials show native feedback, the password can be shown/hidden, and
corrected demo credentials reach the simulated workspace. These checks passed
on local staging; there is no public deployment or signed preview distribution.
