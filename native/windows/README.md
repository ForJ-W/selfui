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

The development package follows the workspace source version (`1.1.24`). This project has no NuGet publication, MSIX packaging or production signing yet.

## Showcase app and snapshot export

`native/windows/preview` builds a standalone WinUI 3 Showcase application with
search, light/dark theme switching and all 161 registered native scenes, plus
an offline batch PNG snapshot exporter for the static Lab website.

From the repository root:

```powershell
dotnet build native/windows/preview/SelfUI.WinUI.Preview.csproj --configuration Release
# Interactive standalone Showcase browser:
.\native\windows\preview\bin\Release\net10.0-windows10.0.26100.0\win-x64\SelfUI.WinUI.Preview.exe

# Export light/dark PNG snapshots + manifest-fragment.json for the static Lab:
.\native\windows\preview\bin\Release\net10.0-windows10.0.26100.0\win-x64\SelfUI.WinUI.Preview.exe --export-snapshots apps/lab/public/native-previews/windows
npm run native:snapshots:merge
npm run native:snapshots:check
```

The preview EXE is standalone development tooling for local interaction and
snapshot generation, separate from the publishable NuGet library.
