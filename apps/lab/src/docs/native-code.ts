import type { ApplicationFeature } from "../applications/registry";
import type { PreviewPlatform } from "./preview-platforms";
import type { ComponentDoc } from "./types";

export interface NativeCodeSample {
  badge: string;
  language: string;
  importStatement: string;
  usage: string;
  isNativeUi: boolean;
}

export interface FeatureCodeSample {
  badge: string;
  language: string;
  note: string;
  usage: string;
}

const windowsOverrides: Record<string, string> = {
  button: `var primary = new SelfUIButton
{
    Text = "主要操作",
    Variant = SelfUIButtonVariant.Primary,
};
primary.Clicked += (_, _) => { /* 处理点击 */ };`,
  input: `var email = new SelfUIInput
{
    PlaceholderText = "demo@example.test",
};`,
  "text-field": `var field = new SelfUITextField
{
    Label = "工作区名称",
    Placeholder = "输入名称",
    IsRequired = true,
};`,
  switch: `var toggle = new SelfUISwitch
{
    Label = "自动保存",
    IsOn = true,
};`,
  select: `var select = new SelfUISelect
{
    Label = "运行区域",
    Options = { "亚太节点", "欧洲节点", "北美节点" },
    SelectedIndex = 0,
};`,
  checkbox: `var checkbox = new SelfUICheckbox
{
    Label = "启用同步",
    IsChecked = true,
};`,
  "checkbox-field": `var field = new SelfUICheckboxField
{
    Label = "同意服务条款",
    HelperText = "仅提交本地演示状态。",
    IsChecked = true,
};`,
  badge: `var badge = new SelfUIBadge
{
    Text = "在线",
    Tone = SelfUITone.Success,
};`,
  tag: `var tag = new SelfUITag
{
    Text = "设计系统",
    Tone = SelfUITone.Accent,
};`,
  card: `var card = new SelfUICard
{
    Title = "工作区摘要",
    Subtitle = "WinUI 3 原生渲染",
};`,
  dialog: `var dialog = new SelfUIDialog
{
    Title = "确认操作",
    Message = "将应用当前演示配置。",
    ConfirmText = "确认",
};`,
  "confirm-dialog": `var confirm = new SelfUIConfirmDialog
{
    Title = "确认重置",
    Message = "此操作仅作用于当前原生示例。",
    ConfirmText = "重置",
    CancelText = "取消",
};`,
  tabs: `var tabs = new SelfUITabs
{
    Items = { "概览", "配置", "日志" },
    SelectedIndex = 0,
};`,
  table: `var table = new SelfUITable();
// 通过 SelfUITable 组合列头与行内容，遵循 native/contracts 表格语义。`,
  "app-shell": `var shell = new SelfUIAppShell
{
    BrandName = "SelfUI",
    NavigationItems = { "工作区", "资源", "设置" },
};`,
  "auth-layout": `var layout = new SelfUIAuthLayout
{
    Title = "登录",
    Subtitle = "SelfUI · Windows 原生认证布局",
};`,
  "account-settings": `var settings = new SelfUIAccountSettings();
// 宿主注入资料读取、改密与 OAuth 回调，不将认证运行时放入 UI 包。`,
  "chat-page": `var chat = new SelfUIChatPage();
// 宿主注入会话列表、消息流与审批回调，UI 包只负责展示与交互边界。`,
};

const androidOverrides: Record<string, string> = {
  button: `SelfUITheme {
    SelfUIButton(
        text = "主要操作",
        variant = SelfUIButtonVariant.Primary,
        onClick = { /* 处理点击 */ },
    )
}`,
  input: `var value by remember { mutableStateOf("") }
SelfUITheme {
    SelfUIInput(
        value = value,
        onValueChange = { value = it },
        placeholder = "demo@example.test",
    )
}`,
  "text-field": `var value by remember { mutableStateOf("") }
SelfUITheme {
    SelfUITextField(
        label = "工作区名称",
        value = value,
        onValueChange = { value = it },
        required = true,
    )
}`,
  switch: `var checked by remember { mutableStateOf(true) }
SelfUITheme {
    SelfUISwitch(
        label = "自动保存",
        checked = checked,
        onCheckedChange = { checked = it },
    )
}`,
  select: `var selected by remember { mutableStateOf("ap") }
SelfUITheme {
    SelfUISelect(
        label = "运行区域",
        selectedValue = selected,
        onValueChange = { selected = it },
        options = listOf(
            SelfUISelectOption("ap", "亚太节点"),
            SelfUISelectOption("eu", "欧洲节点"),
        ),
    )
}`,
  checkbox: `var checked by remember { mutableStateOf(true) }
SelfUITheme {
    SelfUICheckbox(
        label = "启用同步",
        checked = checked,
        onCheckedChange = { checked = it },
    )
}`,
  "checkbox-field": `var checked by remember { mutableStateOf(true) }
SelfUITheme {
    SelfUICheckboxField(
        label = "同意服务条款",
        checked = checked,
        onCheckedChange = { checked = it },
    )
}`,
  badge: `SelfUITheme {
    SelfUIBadge(text = "在线", tone = SelfUITone.Success)
}`,
  tag: `SelfUITheme {
    SelfUITag(text = "设计系统", tone = SelfUITone.Accent)
}`,
  card: `SelfUITheme {
    SelfUICard(title = "工作区摘要", subtitle = "Jetpack Compose 原生渲染") {
        // 卡片正文内容
    }
}`,
  dialog: `SelfUITheme {
    SelfUIDialog(
        open = open,
        title = "确认操作",
        onDismiss = { open = false },
    )
}`,
  "confirm-dialog": `SelfUITheme {
    SelfUIConfirmDialog(
        open = open,
        title = "确认重置",
        message = "此操作仅作用于当前原生示例。",
        onConfirm = { open = false },
        onDismiss = { open = false },
    )
}`,
  tabs: `SelfUITheme {
    SelfUITabs(
        tabs = listOf("概览", "配置", "日志"),
        selectedIndex = selectedTab,
        onSelect = { selectedTab = it },
    )
}`,
  "app-shell": `SelfUITheme {
    SelfUIAppShell(brandName = "SelfUI") {
        // 应用主内容区域
    }
}`,
  "auth-layout": `SelfUITheme {
    SelfUIAuthLayout(title = "登录", subtitle = "SelfUI · Android 原生认证布局") {
        // 登录表单内容
    }
}`,
  "account-settings": `SelfUITheme {
    SelfUIAccountSettings(
        // 由宿主提供账户资料、改密与 OAuth 状态回调
    )
}`,
  "chat-page": `SelfUITheme {
    SelfUIChatPage(
        // 由宿主提供会话状态、发送与审批回调
    )
}`,
};

const appleOverrides: Record<string, string> = {
  button: `SelfUIThemeProvider {
    SelfUIButton("主要操作", variant: .primary) {
        // 处理点击
    }
}`,
  input: `@State var value = ""

SelfUIThemeProvider {
    SelfUIInput(text: $value, placeholder: "demo@example.test")
}`,
  "text-field": `@State var value = ""

SelfUIThemeProvider {
    SelfUITextField(label: "工作区名称", text: $value, isRequired: true)
}`,
  switch: `@State var isOn = true

SelfUIThemeProvider {
    SelfUISwitch(label: "自动保存", isOn: $isOn)
}`,
  select: `@State var selected = "ap"

SelfUIThemeProvider {
    SelfUISelect(
        label: "运行区域",
        selection: $selected,
        options: [
            .init(value: "ap", label: "亚太节点"),
            .init(value: "eu", label: "欧洲节点"),
        ]
    )
}`,
  checkbox: `@State var checked = true

SelfUIThemeProvider {
    SelfUICheckbox(label: "启用同步", isChecked: $checked)
}`,
  "checkbox-field": `@State var checked = true

SelfUIThemeProvider {
    SelfUICheckboxField(label: "同意服务条款", isChecked: $checked)
}`,
  badge: `SelfUIThemeProvider {
    SelfUIBadge("在线", tone: .success)
}`,
  tag: `SelfUIThemeProvider {
    SelfUITag("设计系统", tone: .accent)
}`,
  card: `SelfUIThemeProvider {
    SelfUICard(title: "工作区摘要", subtitle: "SwiftUI 原生渲染") {
        // 卡片正文内容
    }
}`,
  dialog: `SelfUIThemeProvider {
    SelfUIDialog(isPresented: $open, title: "确认操作") {
        // 弹窗内容
    }
}`,
  "confirm-dialog": `SelfUIThemeProvider {
    SelfUIConfirmDialog(
        isPresented: $open,
        title: "确认重置",
        message: "此操作仅作用于当前原生示例。"
    )
}`,
  tabs: `SelfUIThemeProvider {
    SelfUITabs(items: ["概览", "配置", "日志"], selection: $selectedTab)
}`,
  "app-shell": `SelfUIThemeProvider {
    SelfUIAppShell(brandName: "SelfUI") {
        // 应用主内容区域
    }
}`,
  "auth-layout": `SelfUIThemeProvider {
    SelfUIAuthLayout(title: "登录", subtitle: "SelfUI · SwiftUI 原生认证布局") {
        // 登录表单内容
    }
}`,
  "account-settings": `SelfUIThemeProvider {
    SelfUIAccountSettings(
        // 由宿主注入资料、改密与 OAuth 回调
    )
}`,
  "chat-page": `SelfUIThemeProvider {
    SelfUIChatPage(
        // 由宿主注入会话列表、消息与审批回调
    )
}`,
};

export function nativeCodeForDoc(
  doc: ComponentDoc,
  platform: PreviewPlatform,
): NativeCodeSample {
  if (platform === "web") {
    return {
      badge: "Web · TSX",
      language: "tsx",
      importStatement: doc.importStatement,
      usage: doc.usage,
      isNativeUi: true,
    };
  }

  if (doc.kind !== "component") {
    const platformName =
      platform === "windows"
        ? "Windows (WinUI 3)"
        : platform === "android"
          ? "Android (Jetpack Compose)"
          : platform === "macos"
            ? "macOS (SwiftUI)"
            : "iOS (SwiftUI)";
    return {
      badge: "Web 专用能力",
      language: "text",
      importStatement: doc.importStatement,
      usage: `// ${doc.name} 属于 Web ${doc.kind === "hook" ? "React Hook" : "工具函数"}，${platformName} 直接使用平台原生状态与标准库能力。`,
      isNativeUi: false,
    };
  }

  const nativeSymbol = `SelfUI${doc.name}`;

  if (platform === "windows") {
    return {
      badge: "WinUI 3 · C#",
      language: "csharp",
      importStatement: `using SelfUI.WinUI; // ${nativeSymbol}`,
      usage:
        windowsOverrides[doc.id] ??
        `// ${doc.summary}\nvar component = new ${nativeSymbol}();\n// 在 WinUI 3 页面中挂载 component；完整交互示例见 native/windows/preview。`,
      isNativeUi: true,
    };
  }

  if (platform === "android") {
    return {
      badge: "Compose · Kotlin",
      language: "kotlin",
      importStatement: `import dev.selfui.core.${nativeSymbol}`,
      usage:
        androidOverrides[doc.id] ??
        `// ${doc.summary}\nSelfUITheme {\n    ${nativeSymbol}(\n        // 传入 ${doc.name} 对应的状态与回调，示例见 native/android/preview\n    )\n}`,
      isNativeUi: true,
    };
  }

  return {
    badge: platform === "macos" ? "macOS · SwiftUI" : "iOS · SwiftUI",
    language: "swift",
    importStatement: `import SelfUI // ${nativeSymbol}`,
    usage:
      appleOverrides[doc.id] ??
      `// ${doc.summary}\nSelfUIThemeProvider {\n    ${nativeSymbol}(\n        // 传入 ${doc.name} 对应的绑定与回调，示例见 native/apple/preview\n    )\n}`,
    isNativeUi: true,
  };
}

export function nativeCodeForFeature(
  feature: ApplicationFeature,
  platform: PreviewPlatform,
): FeatureCodeSample {
  if (platform === "web") {
    return {
      badge: "Web · TSX",
      language: "tsx",
      note: "Web（TSX）示例只展示公共组件的组合关系；请求、权限和持久化必须由宿主明确提供。",
      usage: feature.composition,
    };
  }

  const nativeSymbols = feature.componentIds.map(
    (id) =>
      `SelfUI${id
        .split("-")
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join("")}`,
  );
  const symbolPreview = nativeSymbols.slice(0, 8).join(", ");
  const hasMore = nativeSymbols.length > 8 ? ` 等共 ${nativeSymbols.length} 个原生组件` : "";

  if (platform === "windows") {
    return {
      badge: "WinUI 3 · C#",
      language: "csharp",
      note: "WinUI 3 原生组合示例：宿主负责权限、网络与会话持久化，SelfUI 只提供公共原生控件。",
      usage: `using SelfUI.WinUI;\n\n// 组合使用的公开原生能力：${symbolPreview}${hasMore}\n// 完整可运行场景位于 native/windows/preview/ShowcaseWindow.cs`,
    };
  }

  if (platform === "android") {
    return {
      badge: "Compose · Kotlin",
      language: "kotlin",
      note: "Jetpack Compose 原生组合示例：宿主负责导航、权限与数据存储，SelfUI 只提供无业务依赖的 Compose 组件。",
      usage: `import dev.selfui.core.*\n\n@Composable\nfun ${feature.name.replace(/[^A-Za-z0-9]/g, "")}Screen() {\n    SelfUITheme {\n        // 组合使用的公开原生能力：${symbolPreview}${hasMore}\n        // 完整可运行场景位于 native/android/preview\n    }\n}`,
    };
  }

  return {
    badge: platform === "macos" ? "macOS · SwiftUI" : "iOS · SwiftUI",
    language: "swift",
    note: "SwiftUI 原生组合示例：macOS 与 iOS 共享同一套 SelfUI Swift Package 语义与主题环境。",
    usage: `import SelfUI\nimport SwiftUI\n\nstruct ${feature.name.replace(/[^A-Za-z0-9]/g, "")}Screen: View {\n    var body: some View {\n        SelfUIThemeProvider {\n            // 组合使用的公开原生能力：${symbolPreview}${hasMore}\n            // 完整可运行场景位于 native/apple/preview\n        }\n    }\n}`,
  };
}
