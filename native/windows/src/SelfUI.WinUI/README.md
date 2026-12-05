# SelfUI.WinUI

Native WinUI 3 renderer for the SelfUI design system. The package implements the
157-entry shared catalogue: 69 Core, 16 Application, 7 Auth, 3 Account
and 62 Chat capabilities.

The implementation is built only from WinUI 3 and Windows App SDK primitives,
including `Button`, `TextBox`, `PasswordBox`, `ToggleSwitch`, `ComboBox`,
`CalendarDatePicker`, `NavigationView`, `TabView`, `Expander`, `ContentDialog`,
native file pickers, drag/drop and clipboard APIs. It does not load a WebView,
React DOM or the SelfUI Web bundle.

Build prerequisites:

- Windows 10 1809 or later
- .NET 10 SDK
- Windows App SDK 2.7 build dependencies

```powershell
cd native/windows
dotnet build src/SelfUI.WinUI/SelfUI.WinUI.csproj --configuration Release
dotnet pack src/SelfUI.WinUI/SelfUI.WinUI.csproj --configuration Release
```

Local verification: Release build passes with 0 warnings / 0 errors and NuGet
pack succeeds for version `1.1.12`. NuGet publication is not enabled yet.
