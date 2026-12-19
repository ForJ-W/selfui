# SelfUI 4 端最小客户端 Starter 指南

本文档提供 **Web (React)**、**Windows (WinUI 3)**、**Android (Jetpack Compose)** 与 **Apple (SwiftUI)** 的最小可用客户端起步骨架。所有示例仅包含产品中立的占位回调与黑白极简浅/深色主题初始化；业务 API、路由、认证运行时与权限策略由宿主项目负责。

> [!NOTE]
> 发布状态说明：目前 Web 端 `@selfui/*` 已可通过 Forgejo npm registry 安装；Windows / Android / Apple 原生包（NuGet / Maven / Swift Package）已在各自工程完成元数据与打包配置，待独立原生发布流水线启用后供外部消费仓库通过精确正式版本依赖。

---

## 1. Web（React DOM）

- **包坐标**：`@selfui/utils`、`@selfui/core`、`@selfui/application`、`@selfui/auth`、`@selfui/account`
- **样式引入顺序**：先导入基础样式，再按需导入应用/认证/账户样式；通过 `<html data-mode="light" | "dark">` 切换黑白极简浅/深色模式。

```tsx
import "@selfui/core/styles.css";
import "@selfui/application/styles.css";
import "@selfui/auth/styles.css";
import "@selfui/account/styles.css";

import { useState } from "react";
import { Button, ThemeModeButton } from "@selfui/core";
import { AppShell } from "@selfui/application";
import { AuthLayout } from "@selfui/auth";
import { AccountSettings } from "@selfui/account";

export function StarterApp() {
  const [mode, setMode] = useState<"light" | "dark">("light");
  const [route, setRoute] = useState<"home" | "account" | "sign-in">("home");

  const toggleMode = () => {
    const next = mode === "light" ? "dark" : "light";
    setMode(next);
    document.documentElement.dataset.mode = next;
  };

  if (route === "sign-in") {
    return (
      <AuthLayout brandName="Example" title="登录 Example" description="请接入宿主认证回调">
        <Button variant="primary" onClick={() => setRoute("home")}>
          继续进入工作台
        </Button>
      </AuthLayout>
    );
  }

  return (
    <AppShell
      brandName="Example"
      activeId={route}
      onNavigate={(id) => setRoute(id as "home" | "account")}
      navItems={[
        { id: "home", label: "工作台" },
        { id: "account", label: "账户" },
      ]}
      headerActions={<ThemeModeButton mode={mode} onToggle={toggleMode} />}
    >
      {route === "account" ? (
        <AccountSettings
          user={{ name: "Example User", email: "user@example.test", role: "成员" }}
          onChangePassword={() => {}}
          onSignOut={() => setRoute("sign-in")}
        />
      ) : (
        <Button variant="primary" onClick={() => setRoute("account")}>
          打开账户设置
        </Button>
      )}
    </AppShell>
  );
}
```

- **响应与可访问性**：桌面侧栏固定，窄屏自动折叠为抽屉；弹窗与菜单支持键盘 `Escape` 关闭与焦点归还。

---

## 2. Windows（WinUI 3）

- **工程坐标**：`PackageId`: `SelfUI.WinUI`（`net10.0-windows10.0.26100.0`，MinVersion `10.0.17763.0`）
- **工程文件**：[SelfUI.WinUI.csproj](../native/windows/src/SelfUI.WinUI/SelfUI.WinUI.csproj)

```csharp
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using SelfUI.WinUI;

public sealed class StarterWindow : Window
{
    public StarterWindow()
    {
        Title = "Example";
        SelfUITheme.Current = SelfUITheme.Create(dark: false);
        SelfUITheme.CurrentAgent = SelfUITheme.CreateAgent(dark: false);

        var shell = new SelfUIAppShell
        {
            BrandName = "Example",
            Body = new SelfUIChatPage
            {
                Title = "工作台",
                Subtitle = "example · main",
                Composer = new SelfUIChatComposer { Placeholder = "输入消息…" },
            },
        };
        shell.NavItems.Add(new SelfUINavItem("home", "工作台", SelfUIIconKind.LayoutDashboard));
        shell.NavItems.Add(new SelfUINavItem("account", "账户", SelfUIIconKind.Users));

        var root = new Grid { Children = { shell } };
        Content = root;
    }

    public void SetDarkMode(bool dark)
    {
        SelfUITheme.Current = SelfUITheme.Create(dark);
        SelfUITheme.CurrentAgent = SelfUITheme.CreateAgent(dark);
        if (Content is FrameworkElement fe)
        {
            fe.RequestedTheme = dark ? ElementTheme.Dark : ElementTheme.Light;
        }
    }
}
```

- **桌面高 DPI 与缩放**：所有间距、圆角与字号均派生自生成的 `SelfUITokens`，切换主题时同时更新 `SelfUITheme.Current`、`SelfUITheme.CurrentAgent` 与窗口根节点 `RequestedTheme`。弹窗使用 `ContentDialog` 时若需自定义宽内容，请显式设置 `dialog.Resources["ContentDialogMaxWidth"]`。

---

## 3. Android（Jetpack Compose）

- **工程坐标**：`dev.selfui:selfui-android`（`compileSdk = 36`、`minSdk = 26`、`Java 17`）
- **工程文件**：[build.gradle.kts](../native/android/selfui/build.gradle.kts)

```kotlin
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import dev.selfui.core.SelfUIAppShell
import dev.selfui.core.SelfUIChatComposer
import dev.selfui.core.SelfUIChatPage
import dev.selfui.core.SelfUITheme
import dev.selfui.core.SelfUIThemeMode

@Composable
fun StarterApp() {
    var dark by remember { mutableStateOf(false) }
    var draft by remember { mutableStateOf("") }

    SelfUITheme(mode = if (dark) SelfUIThemeMode.DARK else SelfUIThemeMode.LIGHT) {
        SelfUIAppShell(
            brandName = "Example",
            modifier = Modifier.safeDrawingPadding().imePadding(),
        ) {
            SelfUIChatPage(
                title = "工作台",
                subtitle = "example · main",
                composer = {
                    SelfUIChatComposer(
                        value = draft,
                        onValueChange = { draft = it },
                        onSend = { draft = "" },
                        placeholder = "输入消息…",
                    )
                },
            ) {
                // 宿主页面主体
            }
        }
    }
}
```

- **移动端适配要点**：
  - 在宿主根容器挂载 `.safeDrawingPadding()` 处理状态栏 / 刘海 / 底部手势条安全区；
  - 含输入框的页面（如 `Chat` 或表单）务必保留 `.imePadding()`，确保软键盘弹出时不遮挡 `SelfUIChatComposer`；
  - 所有触控目标遵循 `SelfUITokens.sizeTouchTarget`（`44.dp`）。

---

## 4. Apple（SwiftUI · macOS / iOS）

- **工程坐标**：Swift Package `SelfUI`
- **工程文件**：[Package.swift](../native/apple/Package.swift)

```swift
import SwiftUI
import SelfUI

@main
struct StarterApp: App {
    @State private var isDark = false
    @State private var draft = ""

    var body: some Scene {
        WindowGroup {
            SelfUIAppShell(brandName: "Example") {
                SelfUIChatPage(title: "工作台", subtitle: "example · main") {
                    // 宿主页面主体
                } composer: {
                    SelfUIChatComposer(text: $draft, placeholder: "输入消息…") {
                        draft = ""
                    }
                }
            }
            .environment(\.selfUITheme, isDark ? .dark : .light)
            .preferredColorScheme(isDark ? .dark : .light)
        }
    }
}
```

- **平台适配要点**：
  - iOS 上由 SwiftUI 默认管理安全区与键盘避让，底部固定输入栏避免使用 `.ignoresSafeArea(.keyboard)`；
  - macOS 上建议在 `WindowGroup` 指定合理 `.defaultSize(width: 1160, height: 720)` 以匹配桌面导航与双栏布局；
  - Apple 端当前已通过 `tree-sitter-swift` 静态语法与重复类型检查，首次在 macOS Xcode runner 上执行编译与 [export-apple-snapshots.yml](../.github/workflows/export-apple-snapshots.yml) 快照导出即可完成最终实机闭环。

---

## 5. 日常维护与自检命令

- 修改任意颜色/间距/圆角后：`npm run native:generate && npm run llms:generate`
- 核对契约、依赖边界、类型、单测与构建：`npm run verify`
- 巡检原生快照完整性与深浅色亮度：`npm run native:audit`
- 检查发布包完整性：`npm run release:check`
