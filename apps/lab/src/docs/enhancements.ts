import type { ComponentDoc, NativeParityRow } from "./types";

/**
 * Optional editorial depth for high-frequency public capabilities. The base
 * registry remains the source of previews, imports and API rows; this file adds
 * usage judgment, states, accessibility, responsive behavior and native parity
 * without duplicating the canonical implementation metadata.
 */
function nativeParityFor(capability: string): NativeParityRow[] {
  return [
    {
      platform: "Web",
      toolkit: "React DOM",
      status: "verified",
      note: `${capability} 的 TypeScript、Vitest 与生产构建由工作区门禁覆盖。`,
    },
    {
      platform: "Windows",
      toolkit: "WinUI 3",
      status: "verified",
      note: `${capability} 使用 WinUI 3 原生控件；渲染器 Release 构建与 NuGet pack 通过。`,
    },
    {
      platform: "Android",
      toolkit: "Jetpack Compose",
      status: "verified",
      note: `${capability} 使用 Compose / Material 3；Kotlin、单测、AAR 与 lint 通过。`,
    },
    {
      platform: "macOS",
      toolkit: "SwiftUI",
      status: "source-unverified",
      note: `${capability} 的 SwiftUI 源码已实现；当前 Windows 主机无法执行 Xcode 编译。`,
    },
    {
      platform: "iOS",
      toolkit: "SwiftUI",
      status: "source-unverified",
      note: `${capability} 共享 Swift Package 源码；仍需模拟器、真机与签名验收。`,
    },
  ];
}

export const componentDocEnhancements: Record<string, Partial<ComponentDoc>> = {
  button: {
    whenToUse: [
      "提交表单、保存更改或进入一个明确的下一步。",
      "在同一区域建立主要、次要和危险操作层级。",
      "用 asChild 把按钮语义与链接样式合并到唯一子元素。",
    ],
    avoid: [
      "同一区域出现多个 primary 按钮；用户无法判断哪个才是下一步。",
      "只用禁用按钮解释原因；应在附近说明缺什么条件。",
      "纯图标按钮没有 aria-label，或危险操作只靠红色表达。",
    ],
    anatomy: [
      "variant 决定操作层级，size 决定密度，不改变动作含义。",
      "图标辅助识别，文字或可访问名称承担最终语义。",
      "busy 同时显示进度并锁定重复触发。",
      "focus-visible 使用高对比焦点环，不依赖 hover。",
    ],
    states: [
      { label: "默认", description: "可执行；secondary 是安全默认层级。" },
      {
        label: "悬停",
        description: "只增强反馈，不能成为唯一可发现路径。",
        tone: "neutral",
      },
      {
        label: "焦点",
        description: "键盘焦点清晰可见，Enter/Space 原生触发。",
        tone: "accent",
      },
      {
        label: "忙碌",
        description: "显示旋转图标、设置 aria-busy 并禁用重复提交。",
        tone: "warning",
      },
      {
        label: "禁用",
        description: "不响应操作；需要解释时使用周边说明。",
        tone: "neutral",
      },
      {
        label: "危险",
        description: "使用 danger 变体和明确动词，必要时先确认。",
        tone: "danger",
      },
    ],
    accessibility: [
      "使用原生 button 语义；asChild 时确保唯一子元素本身可操作。",
      "纯图标按钮必须提供 aria-label，图标标记 aria-hidden。",
      "busy 使用 aria-busy 且实际 disabled，避免辅助技术重复触发。",
      "移动端实际触点至少 44px，视觉尺寸可以更小。",
    ],
    responsive: [
      "按钮组允许换行；不要把长中文压成不可读的窄列。",
      "表单主操作在窄屏可以占满宽度，但同一屏只保留一个主操作。",
      "图标与文字间距保持 8px，触控场景不要依赖 hover。",
    ],
    nativeParity: nativeParityFor("Button"),
    related: ["input", "dialog", "action-menu", "page-header"],
    tokens: [
      "--accent",
      "--on-accent",
      "--radius",
      "--motion-fast",
      "44px touch target",
    ],
    recipes: [
      {
        title: "异步保存",
        description: "忙碌状态在按钮内可见，同时阻止重复提交。",
        code: `<Button variant="primary" busy={saving} onClick={save}>
  保存更改
</Button>`,
      },
    ],
  },
  input: {
    whenToUse: [
      "输入单行文本、邮箱、搜索词、数字或原生支持的 input 类型。",
      "需要保留浏览器自动填充、表单提交和原生输入法能力。",
    ],
    avoid: [
      "用 Input 模拟日期、下拉选择或多行编辑；使用对应公共控件。",
      "只靠 placeholder 说明字段用途，或在错误时移除标签。",
    ],
    anatomy: [
      "Field 提供可见标签、提示和错误关联。",
      "Input 保留 type、autoComplete、inputMode、required 和表单属性。",
      "错误状态使用 aria-invalid 与 aria-describedby。",
    ],
    states: [
      {
        label: "默认",
        description: "空白或已有值，边界清楚。",
        tone: "neutral",
      },
      {
        label: "聚焦",
        description: "边框与焦点环增强，输入法保持原生。",
        tone: "accent",
      },
      {
        label: "错误",
        description: "错误文本与 aria-invalid 同时出现。",
        tone: "danger",
      },
      {
        label: "禁用",
        description: "不接收输入；原因由宿主解释。",
        tone: "neutral",
      },
    ],
    accessibility: [
      "每个输入必须有 label 或等价可访问名称。",
      "错误和提示通过 aria-describedby 关联；错误使用 role=alert。",
      "移动端输入字号保持 16px，避免 iOS 自动缩放。",
      "不要阻止粘贴或输入法组合，除非有明确安全边界。",
    ],
    responsive: [
      "输入宽度跟随容器；避免固定 300px 导致窄屏溢出。",
      "数字、邮箱和搜索字段设置合适的 inputMode 与 autoComplete。",
      "长错误文本应换行，不覆盖输入内容。",
    ],
    nativeParity: nativeParityFor("Input"),
    related: ["field", "textarea", "select", "search-field"],
    tokens: [
      "--line-strong",
      "--surface",
      "--radius",
      "40px control",
      "16px mobile text",
    ],
  },
  textarea: {
    whenToUse: [
      "输入多行说明、备注、源码或较长的自然语言内容。",
      "需要 rows、ref、受控值和原生表单注册时。",
    ],
    avoid: [
      "短单行字段使用 Textarea，会制造不必要的高度。",
      "自动解析或转换用户内容；解析属于业务层。",
    ],
    anatomy: [
      "Field 提供标签与提示。",
      "Textarea 保留 rows 和原生输入行为。",
      "错误提示与字段边界保持稳定，不覆盖内容。",
    ],
    states: [
      { label: "默认", description: "显示可调整的多行区域。", tone: "neutral" },
      {
        label: "聚焦",
        description: "焦点环与输入光标清楚可见。",
        tone: "accent",
      },
      {
        label: "错误",
        description: "错误信息通过描述关系暴露。",
        tone: "danger",
      },
      { label: "禁用", description: "保留内容但不接收编辑。", tone: "neutral" },
    ],
    accessibility: [
      "提供可见 label；不要把 placeholder 当作唯一说明。",
      "说明最大长度、格式或错误时，使用持久文本而不是短暂 toast。",
      "支持原生键盘换行和输入法组合。",
    ],
    responsive: [
      "窄屏保持可用行高和触控尺寸。",
      "长内容在字段内部滚动，不把整页撑出横向滚动。",
    ],
    nativeParity: nativeParityFor("Textarea"),
    related: ["input", "field", "code-block"],
    tokens: ["--line-strong", "--radius", "16px mobile text"],
  },
  select: {
    whenToUse: [
      "从有限但较长的选项集合中选择一个值。",
      "需要原生表单提交、分组选项或键盘选择模型。",
    ],
    avoid: [
      "只有两三个互斥选项时，优先 SegmentedControl，减少弹层操作。",
      "需要多选或搜索型大数据集合时，使用专门的组合控件而不是硬塞 Select。",
    ],
    anatomy: [
      "Field 提供标签、提示与错误。",
      "Select 渲染可访问触发器，隐藏输入保留表单值。",
      "选项支持 optgroup 与禁用项。",
    ],
    states: [
      { label: "默认", description: "显示占位或当前值。", tone: "neutral" },
      {
        label: "打开",
        description: "Escape 只关闭选择框，不提交外层表单。",
        tone: "accent",
      },
      { label: "已选", description: "触发器持续显示当前值。", tone: "success" },
      {
        label: "禁用",
        description: "不能打开菜单，值仍可读。",
        tone: "neutral",
      },
    ],
    accessibility: [
      "触发器有可访问名称；打开后支持方向键、Enter、Escape。",
      "不要用视觉自定义替代原生选择语义。",
      "选项文字应可理解，不能只显示图标或缩写。",
    ],
    responsive: [
      "菜单宽度受视口约束，长选项换行或截断时有完整文本可访问。",
      "移动端保持至少 44px 触点。",
    ],
    nativeParity: nativeParityFor("Select"),
    related: ["field", "segmented-control", "input"],
    tokens: ["--line-strong", "--surface", "--radius", "44px touch target"],
  },
  field: {
    whenToUse: [
      "为一个输入控件提供可见标签、提示和错误文案。",
      "需要把 label、hint 和 error 的关联逻辑集中在一个公共结构里。",
    ],
    avoid: [
      "一个 Field 包裹多个互斥控件；使用 fieldset 或 CheckboxGroup。",
      "把错误只显示成 toast，或在字段附近重复堆叠多个相同错误。",
    ],
    anatomy: [
      "label 指向具体控件 id。",
      "hint 与 error 互斥显示并进入 aria-describedby。",
      "必填标记有视觉提示，同时保留原生 required 语义。",
    ],
    states: [
      { label: "提示", description: "解释格式、用途或预期。", tone: "neutral" },
      {
        label: "错误",
        description: "role=alert 并提供恢复方向。",
        tone: "danger",
      },
      {
        label: "必填",
        description: "标签可见星号，控件保留 required。",
        tone: "warning",
      },
    ],
    accessibility: [
      "htmlFor 必须指向真实控件。",
      "错误优先于提示进入描述关系。",
      "不要只依赖星号表达必填；辅助技术读取 required。",
    ],
    responsive: [
      "标签与控件垂直排列，窄屏不压缩。",
      "错误文本可换行，不覆盖后续控件。",
    ],
    nativeParity: nativeParityFor("Field"),
    related: ["input", "textarea", "checkbox-field", "form-dialog"],
    tokens: ["--danger", "--muted", "space.sm", "space.md"],
  },
  "checkbox-field": {
    whenToUse: [
      "收集需要提交的布尔选择，例如同意条款或启用某个选项。",
      "需要标题、说明和错误提示一起构成一个可访问字段。",
    ],
    avoid: [
      "立即生效的设置更适合 Switch；互斥选项应使用单选组。",
      "外层再包一个 label，造成重复点击目标或双重标签。",
    ],
    anatomy: [
      "可见标题与原生 checkbox 关联。",
      "说明和错误进入字段描述链。",
      "半选状态用于批量选择的父项。",
    ],
    states: [
      { label: "未选", description: "空框，标签可点击。", tone: "neutral" },
      {
        label: "已选",
        description: "勾选并保持原生输入语义。",
        tone: "success",
      },
      {
        label: "半选",
        description: "indeterminate 表示部分子项选中。",
        tone: "warning",
      },
      {
        label: "错误",
        description: "aria-invalid 与错误描述同时存在。",
        tone: "danger",
      },
    ],
    accessibility: [
      "点击标签可以切换复选框。",
      "不要把 indeterminate 当作第三种 checked 值。",
      "移动端触点至少 44px。",
    ],
    responsive: [
      "说明文字与控件保持同一列，长文本换行。",
      "批量操作列表在窄屏不要缩小触点。",
    ],
    nativeParity: nativeParityFor("CheckboxField"),
    related: ["checkbox", "switch", "checkbox-group", "field"],
    tokens: ["44px touch target", "space.sm", "--danger"],
  },
  switch: {
    whenToUse: [
      "设置会立即生效的二态偏好，例如通知开关或界面模式。",
      "用户不需要再点保存来提交状态。",
    ],
    avoid: [
      "提交型表单中的同意项；使用 CheckboxField。",
      "需要三个以上状态或互斥模式；使用 SegmentedControl。",
    ],
    anatomy: [
      "标签说明状态对象。",
      "开关轨道表达当前布尔值。",
      "禁用与忙碌状态保持可见但不误导。",
    ],
    states: [
      { label: "关闭", description: "当前值为 false。", tone: "neutral" },
      {
        label: "开启",
        description: "当前值为 true，并同步给辅助技术。",
        tone: "success",
      },
      {
        label: "禁用",
        description: "不能更改，仍显示当前值。",
        tone: "neutral",
      },
    ],
    accessibility: [
      "使用原生 switch 语义或正确的 role=switch。",
      "标签与开关关联，不能只显示轨道。",
      "切换后通过周边文案或 live region 说明结果。",
    ],
    responsive: [
      "触控目标至少 44px。",
      "开关与标签在窄屏可以换行，但顺序保持一致。",
    ],
    nativeParity: nativeParityFor("Switch"),
    related: ["checkbox-field", "field", "checkbox-group"],
    tokens: ["--accent", "--line", "44px touch target"],
  },
  "search-field": {
    whenToUse: [
      "在已知数据集合中按关键词缩小结果。",
      "需要清除、提交和结果计数等公共搜索行为。",
    ],
    avoid: [
      "把搜索框当全局导航；导航应由明确目录承担。",
      "没有空结果说明或清除入口。",
    ],
    anatomy: [
      "Field 提供搜索标签。",
      "输入与清除动作组成完整控件。",
      "结果计数和空状态由宿主提供。",
    ],
    states: [
      {
        label: "空",
        description: "显示搜索提示，不假装有结果。",
        tone: "neutral",
      },
      {
        label: "有值",
        description: "提供清除按钮和明确的提交时机。",
        tone: "accent",
      },
      {
        label: "无结果",
        description: "说明查询词并提供清除或建议。",
        tone: "warning",
      },
    ],
    accessibility: [
      "提供 label，而不是只依赖搜索图标。",
      "清除按钮有可访问名称。",
      "结果数量变化通过可见文本或 live region 更新。",
    ],
    responsive: [
      "窄屏搜索框占满可用宽度。",
      "结果计数放在搜索框下方或旁边，不遮挡输入。",
    ],
    nativeParity: nativeParityFor("SearchField"),
    related: ["input", "toolbar", "empty-state"],
    tokens: ["--surface", "--line-strong", "44px touch target"],
  },
  "empty-state": {
    whenToUse: [
      "查询成功但没有数据，或用户还没有创建第一条内容。",
      "需要给出清晰的下一步、清除筛选或返回入口。",
    ],
    avoid: [
      "把加载失败伪装成空状态；失败需要可重试错误。",
      "空状态只有一个“暂无数据”，没有下一步。",
    ],
    anatomy: [
      "图标或视觉锚点。",
      "标题说明当前没有内容。",
      "说明文字解释原因。",
      "一个明确动作。",
    ],
    states: [
      {
        label: "首次为空",
        description: "引导创建第一条内容。",
        tone: "accent",
      },
      {
        label: "筛选为空",
        description: "提供清除筛选或调整条件。",
        tone: "warning",
      },
      {
        label: "无权限",
        description: "说明权限边界和请求访问路径。",
        tone: "danger",
      },
    ],
    accessibility: [
      "标题使用可读的层级结构。",
      "动作是真实按钮或链接，不使用装饰性图标代替。",
      "说明文字不要只依赖颜色。",
    ],
    responsive: [
      "窄屏保持内容居中但允许文字换行。",
      "动作在触控场景下使用足够高度。",
    ],
    nativeParity: nativeParityFor("EmptyState"),
    related: ["load-state", "error-notice", "search-field"],
    tokens: ["--muted", "--surface-soft", "space.lg"],
  },
  dialog: {
    whenToUse: [
      "需要用户在当前上下文中完成一个聚焦任务。",
      "需要阻止背景操作，并在完成后返回原触发点。",
    ],
    avoid: [
      "承载长篇页面或嵌套多个弹层。",
      "用遮罩掩盖异步提交结果，或忙碌时允许误关闭。",
    ],
    anatomy: [
      "标题与说明提供上下文。",
      "正文承载表单或决策内容。",
      "footer 提供唯一主操作和退出路径。",
      "关闭按钮、遮罩与 Escape 共享 dismissible 约束。",
    ],
    states: [
      {
        label: "打开",
        description: "焦点进入弹层，背景不可操作。",
        tone: "accent",
      },
      {
        label: "忙碌",
        description: "锁定关闭与重复提交，保留当前内容。",
        tone: "warning",
      },
      {
        label: "错误",
        description: "错误留在弹层内，并提供重试或修正。",
        tone: "danger",
      },
      {
        label: "关闭",
        description: "焦点返回触发元素，临时状态按宿主策略清理。",
        tone: "neutral",
      },
    ],
    accessibility: [
      "使用 dialog/alertdialog 语义并关联标题说明。",
      "打开后焦点进入，Tab 不逃逸到背景。",
      "Escape 和关闭按钮受 dismissible 控制。",
      "关闭后返回原触发元素。",
    ],
    responsive: [
      "窄屏使用 sheet 或接近全宽布局，底部操作保持可达。",
      "正文在视口内滚动，避免弹层高度超出屏幕。",
    ],
    nativeParity: nativeParityFor("Dialog"),
    related: ["confirm-dialog", "form-dialog", "secret-dialog", "action-menu"],
    tokens: ["--shadow", "radius.dialog", "motion.base", "focus.width"],
    recipes: [
      {
        title: "聚焦任务",
        description: "把主操作放在 footer，并让忙碌状态锁定关闭。",
        code: `<Dialog
  open={open}
  onOpenChange={setOpen}
  title="编辑资料"
  busy={saving}
  footer={<Button variant="primary" busy={saving}>保存</Button>}
>
  <ProfileFields value={draft} onChange={setDraft} />
</Dialog>`,
      },
    ],
  },
  "confirm-dialog": {
    whenToUse: [
      "删除、覆盖、解绑或其他不可逆动作。",
      "需要明确说明后果，并让用户主动确认。",
    ],
    avoid: [
      "每次保存都要求确认，造成确认疲劳。",
      "确认失败后关闭弹层，丢失错误上下文。",
    ],
    anatomy: [
      "标题指出对象和动作。",
      "说明文字描述不可逆影响。",
      "确认按钮使用危险文案，取消是安全出口。",
    ],
    states: [
      {
        label: "等待确认",
        description: "焦点和阅读顺序从影响说明到操作。",
        tone: "warning",
      },
      { label: "提交中", description: "锁定重复提交和关闭。", tone: "warning" },
      {
        label: "失败",
        description: "保留弹层、错误和重试入口。",
        tone: "danger",
      },
    ],
    accessibility: [
      "使用 alertdialog 语义。",
      "默认焦点不落在危险确认按钮上。",
      "确认与取消都有清晰可读名称。",
    ],
    responsive: [
      "窄屏保留完整影响说明和两个动作。",
      "动作可以纵向排列，但不能隐藏取消路径。",
    ],
    nativeParity: nativeParityFor("ConfirmDialog"),
    related: ["dialog", "account-oauth-dialog", "secret-dialog"],
    tokens: ["--danger", "--danger-soft", "focus.width"],
  },
  "action-menu": {
    whenToUse: [
      "收纳卡片或工具栏中的次要操作。",
      "需要复选项、单选组或带说明的菜单项。",
    ],
    avoid: ["把唯一主操作藏进菜单。", "用菜单替代一组需要同时比较的筛选器。"],
    anatomy: [
      "触发器有明确名称。",
      "菜单项按动作、状态和分组组织。",
      "分隔线与说明帮助理解，不制造层级噪音。",
    ],
    states: [
      {
        label: "关闭",
        description: "触发器保持可见和可聚焦。",
        tone: "neutral",
      },
      {
        label: "打开",
        description: "焦点进入菜单，方向键导航。",
        tone: "accent",
      },
      {
        label: "选中",
        description: "复选或单选状态可被辅助技术读取。",
        tone: "success",
      },
    ],
    accessibility: [
      "使用 menu/menuitem 语义。",
      "Escape 关闭并返回触发器。",
      "图标项必须有文字或可访问名称。",
    ],
    responsive: [
      "窄屏菜单不超出视口，长项允许换行。",
      "触控项保持 44px 目标。",
    ],
    nativeParity: nativeParityFor("ActionMenu"),
    related: ["button", "tabs", "dialog"],
    tokens: ["--surface", "--shadow", "radius.control"],
  },
  tabs: {
    whenToUse: [
      "在同一上下文中切换对等视图或内容面板。",
      "标签数量可控，用户可以快速比较几个视图。",
    ],
    avoid: [
      "把页面导航伪装成标签页；导航应使用链接与当前路径。",
      "承载步骤流程或大量不可预测的标签。",
    ],
    anatomy: [
      "tablist 提供整体名称。",
      "每个 tab 关联一个 panel。",
      "激活态同时表达视觉和 aria-selected。",
    ],
    states: [
      {
        label: "选中",
        description: "当前面板可见，tab 获得选中语义。",
        tone: "accent",
      },
      {
        label: "悬停",
        description: "只增强可发现性，不改变选中值。",
        tone: "neutral",
      },
      {
        label: "焦点",
        description: "方向键在 tab 间移动，焦点环清楚。",
        tone: "accent",
      },
      {
        label: "禁用",
        description: "不能切换，仍有可读标签。",
        tone: "neutral",
      },
    ],
    accessibility: [
      "使用 tablist、tab、tabpanel 语义。",
      "方向键切换，Home/End 跳到首尾。",
      "只有当前 panel 进入阅读顺序。",
    ],
    responsive: [
      "标签可横向滚动或换行，不能压缩到不可读。",
      "切换后内容高度变化要稳定，避免页面跳动。",
    ],
    nativeParity: nativeParityFor("Tabs"),
    related: ["segmented-control", "action-menu", "page-header"],
    tokens: ["--accent", "--accent-soft", "--line", "motion.fast"],
  },
  table: {
    whenToUse: [
      "展示需要按列比较的结构化数据。",
      "需要保留原生 table 的行列语义和表头关联。",
    ],
    avoid: [
      "把表格用于纯卡片浏览或单列列表。",
      "在窄屏强行压缩列，导致文字无法阅读。",
    ],
    anatomy: [
      "caption 描述表格目的。",
      "TableHead 通过 scope 关联列或行。",
      "TableCell 保留 colSpan、rowSpan 和 aria 属性。",
    ],
    states: [
      {
        label: "有数据",
        description: "表头稳定，行悬停只作为增强。",
        tone: "neutral",
      },
      {
        label: "空",
        description: "由 EmptyState 说明结果为空和下一步。",
        tone: "warning",
      },
      {
        label: "加载",
        description: "使用 LoadingRows，避免整页跳动。",
        tone: "accent",
      },
      {
        label: "错误",
        description: "使用 ErrorNotice 提供重试。",
        tone: "danger",
      },
    ],
    accessibility: [
      "提供 caption 或可访问名称。",
      "表头使用正确的 scope，避免只有视觉加粗。",
      "排序和筛选状态要同时可读，不只显示箭头颜色。",
    ],
    responsive: [
      "宽表放入 ScrollArea，保留局部横向滚动。",
      "如果比较关系在窄屏失效，改用 ResourceList 或摘要行。",
    ],
    nativeParity: nativeParityFor("Table"),
    related: ["resource-list", "pagination", "empty-state", "scroll-area"],
    tokens: ["--surface-soft", "--line", "--muted", "space.sm"],
  },
  "app-shell": {
    whenToUse: [
      "构建产品级应用外壳，统一侧栏、顶部区域和主内容。",
      "需要跨页面复用导航、账号入口和内容边界。",
    ],
    avoid: [
      "认证页或单页任务也套完整应用外壳。",
      "把路由策略、权限判断和业务导航数据写进公共壳。",
    ],
    anatomy: [
      "侧栏承载产品级导航。",
      "主区域承载页面标题、内容和滚动。",
      "账号与退出动作由宿主注入。",
    ],
    states: [
      {
        label: "展开",
        description: "宽屏显示完整导航与上下文。",
        tone: "accent",
      },
      {
        label: "窄屏",
        description: "导航进入 sheet，主路径保持可达。",
        tone: "warning",
      },
      {
        label: "加载",
        description: "内容边界保留，不重排整个外壳。",
        tone: "neutral",
      },
    ],
    accessibility: [
      "导航和主内容使用明确的 landmark 与名称。",
      "移动菜单关闭后焦点返回触发器。",
      "当前路径使用 aria-current。",
    ],
    responsive: [
      "宽屏固定侧栏，窄屏使用可关闭的 sheet。",
      "内容区独立滚动，避免整页滚动锁丢失。",
    ],
    nativeParity: nativeParityFor("AppShell"),
    related: ["page-header", "nav-group", "auth-layout"],
    tokens: ["--canvas", "--surface", "--line", "44px touch target"],
  },
  "form-dialog": {
    whenToUse: [
      "用字段定义创建或编辑一项结构化资源。",
      "需要表单校验、错误聚焦、异步提交和可选评审步骤。",
    ],
    avoid: [
      "只有一个字段的轻量操作，可直接在页面内完成。",
      "超长、需要多阶段导航的业务流程，应使用独立页面。",
    ],
    anatomy: [
      "字段描述驱动字段渲染。",
      "提交按钮表达唯一主操作。",
      "校验失败聚焦第一个无效字段。",
      "review 模式在提交前展示摘要。",
    ],
    states: [
      {
        label: "编辑",
        description: "字段可修改，错误按字段就地显示。",
        tone: "accent",
      },
      {
        label: "校验失败",
        description: "保留输入并聚焦首个错误。",
        tone: "danger",
      },
      { label: "提交中", description: "锁定重复提交和关闭。", tone: "warning" },
      {
        label: "成功",
        description: "由宿主决定关闭并刷新数据。",
        tone: "success",
      },
    ],
    accessibility: [
      "每个字段有可见标签和描述关系。",
      "错误出现后不丢焦点，不重排到页面顶部。",
      "弹层关闭后返回触发点。",
    ],
    responsive: [
      "窄屏字段单列，底部主操作保持可见。",
      "长表单在弹层内部滚动，标题和提交路径不消失。",
    ],
    nativeParity: nativeParityFor("FormDialog"),
    related: ["dialog", "field", "select", "button"],
    tokens: ["--danger", "--line", "radius.dialog", "motion.base"],
  },
  "auth-layout": {
    whenToUse: [
      "登录、注册或身份服务跳转等待页面。",
      "需要把产品说明、主表单和辅助入口放在可信布局中。",
    ],
    avoid: [
      "账户设置页使用认证落地布局。",
      "把 OAuth 客户端、会话恢复或重定向逻辑塞进展示组件。",
    ],
    anatomy: [
      "品牌或产品上下文由宿主提供。",
      "表单与进度状态占据主内容。",
      "辅助认证方式和错误回退保持清晰。",
    ],
    states: [
      {
        label: "表单",
        description: "主操作明确，辅助方式不抢层级。",
        tone: "accent",
      },
      {
        label: "连接中",
        description: "锁定重复提交，说明正在连接。",
        tone: "warning",
      },
      {
        label: "失败",
        description: "提供重试和本地密码回退。",
        tone: "danger",
      },
    ],
    accessibility: [
      "页面有一个清晰主标题。",
      "错误使用可听见的状态语义。",
      "密码显示按钮和回退动作有明确名称。",
    ],
    responsive: [
      "窄屏保持单列和足够触控目标。",
      "装饰背景不能降低表单文字对比度。",
    ],
    nativeParity: nativeParityFor("AuthLayout"),
    related: [
      "password-input",
      "auth-progress",
      "auth-error",
      "authentication-settings",
    ],
    tokens: [
      "--surface",
      "--accent-soft",
      "radius.dialog",
      "44px touch target",
    ],
  },
  "account-settings": {
    whenToUse: [
      "展示当前账户资料、访问方式和安全操作。",
      "需要把密码、OAuth、API Key 和退出动作组合在一个页面。",
    ],
    avoid: [
      "把身份运行时、令牌存储或权限判断写进组件。",
      "资料未就绪时推断绑定状态或开放敏感操作。",
    ],
    anatomy: [
      "资料区显示身份与当前访问方式。",
      "安全区承载改密、绑定和解绑。",
      "退出动作独立且需要忙碌状态。",
    ],
    states: [
      {
        label: "就绪",
        description: "显示资料与可用安全操作。",
        tone: "success",
      },
      { label: "加载", description: "资料区显示稳定骨架。", tone: "accent" },
      { label: "错误", description: "保留错误并提供重试。", tone: "danger" },
      {
        label: "敏感操作",
        description: "确认、忙碌与失败都留在当前弹层。",
        tone: "warning",
      },
    ],
    accessibility: [
      "安全操作使用明确标题和影响说明。",
      "状态变化不只靠颜色。",
      "弹层关闭后焦点返回对应操作。",
    ],
    responsive: [
      "资料行在窄屏换行，操作不压缩成图标。",
      "长邮箱和身份服务名称允许断行。",
    ],
    nativeParity: nativeParityFor("AccountSettings"),
    related: ["account-password-dialog", "account-oauth-dialog", "auth-layout"],
    tokens: ["--line", "--danger", "space.lg", "44px touch target"],
  },
  "chat-page": {
    whenToUse: [
      "组合对话历史、消息记录和输入框的完整页面外壳。",
      "需要宽屏侧栏与窄屏抽屉的统一聊天布局。",
    ],
    avoid: [
      "把模型调用、工具执行、上传或持久化逻辑放进页面组件。",
      "在对话页面里复制已有 ChatThread 或 ChatComposer。",
    ],
    anatomy: [
      "sidebar 承载会话导航。",
      "主列承载标题、记录、运行提示和输入。",
      "局部主题只影响聊天范围。",
    ],
    states: [
      {
        label: "空会话",
        description: "展示 ChatLanding 或建议入口。",
        tone: "accent",
      },
      {
        label: "对话中",
        description: "记录与输入保持稳定滚动边界。",
        tone: "neutral",
      },
      {
        label: "运行中",
        description: "使用 RunNotice 或 Activity 说明状态。",
        tone: "warning",
      },
      {
        label: "失败",
        description: "保留会话内容并提供恢复路径。",
        tone: "danger",
      },
    ],
    accessibility: [
      "侧栏开关和关闭动作有名称。",
      "消息区域使用合适的阅读顺序。",
      "窄屏抽屉关闭后焦点返回触发按钮。",
    ],
    responsive: [
      "宽屏固定侧栏，窄屏通过 sidebarOpen 控制抽屉。",
      "阅读列保持 48rem 左右，不把长文拉到超宽。",
    ],
    nativeParity: nativeParityFor("ChatPage"),
    related: ["chat-thread", "chat-composer", "chat-history-sidebar"],
    tokens: ["--surface", "--line", "48rem reading column", "motion.fast"],
  },
  "chat-composer": {
    whenToUse: [
      "输入消息、附加文件或语音，并触发一次对话发送。",
      "需要把输入、工具选择和运行动作组合在同一个编辑区。",
    ],
    avoid: [
      "把真实上传、转写、模型调用和权限判断写进展示组件。",
      "让输入框在错误或运行中悄悄清空用户草稿。",
    ],
    anatomy: [
      "可编辑输入区承载草稿。",
      "附件、模型和语音等工具保持可达但不抢主操作。",
      "发送与停止动作表达当前运行状态。",
    ],
    states: [
      {
        label: "空",
        description: "发送不可用或给出清晰提示。",
        tone: "neutral",
      },
      {
        label: "编辑",
        description: "草稿保留，工具入口可访问。",
        tone: "accent",
      },
      {
        label: "运行中",
        description: "提供停止或排队反馈，锁定冲突动作。",
        tone: "warning",
      },
      {
        label: "错误",
        description: "错误贴近输入，不清空草稿。",
        tone: "danger",
      },
    ],
    accessibility: [
      "输入区有可访问名称和发送快捷键说明。",
      "附件、语音和模型选择按钮不能只靠图标。",
      "运行状态通过文本和 live region 表达。",
    ],
    responsive: [
      "窄屏工具区换行或收起，输入仍保留足够宽度。",
      "软键盘出现时发送动作和输入不被遮挡。",
    ],
    nativeParity: nativeParityFor("ChatComposer"),
    related: [
      "chat-attachments",
      "chat-voice-button",
      "chat-composer-run-actions",
      "chat-page",
    ],
    tokens: [
      "--line-strong",
      "--surface",
      "radius.control",
      "44px touch target",
    ],
    recipes: [
      {
        title: "保持草稿与运行状态分离",
        description: "发送中不清空草稿；只有宿主确认接收后才更新会话记录。",
        code: `<ChatComposer
  value={draft}
  onChange={setDraft}
  busy={sending}
  attachments={attachments}
  onSubmit={async () => {
    await send(draft);
    setDraft("");
  }}
/>`,
      },
    ],
  },
  "chat-thread": {
    whenToUse: [
      "按顺序呈现用户消息、助手回复、工具活动和批准状态。",
      "需要把不同类型内容放在统一阅读列中。",
    ],
    avoid: [
      "把工具原始日志直接倾倒给用户。",
      "用静态 transcript 假装它是可交互的聊天运行时。",
    ],
    anatomy: [
      "消息按角色和顺序组织。",
      "活动与回复共享阅读列但保持语义差异。",
      "文件、批准和后续动作作为明确子项。",
    ],
    states: [
      {
        label: "空",
        description: "由 Landing 或引导内容承担。",
        tone: "neutral",
      },
      {
        label: "流式回复",
        description: "内容追加时不破坏滚动位置。",
        tone: "accent",
      },
      {
        label: "活动中",
        description: "工具进度可读且不遮挡消息。",
        tone: "warning",
      },
      {
        label: "完成",
        description: "结果、文件与后续动作可继续操作。",
        tone: "success",
      },
    ],
    accessibility: [
      "消息顺序与 DOM 顺序一致。",
      "流式更新避免频繁抢焦点。",
      "工具活动有可读状态，不只显示动画。",
    ],
    responsive: [
      "阅读列限制最大宽度，长代码和文件列表局部滚动。",
      "窄屏保持消息间距，不把操作按钮压成不可点区域。",
    ],
    nativeParity: nativeParityFor("ChatThread"),
    related: ["chat-message", "chat-response", "chat-activity", "chat-page"],
    tokens: ["--ink", "--muted", "48rem reading column", "space.lg"],
  },
  "chat-activity": {
    whenToUse: [
      "表达工具执行、计划步骤、探索和命令输出等过程状态。",
      "需要让用户理解系统正在做什么，而不是只显示一个旋转图标。",
    ],
    avoid: [
      "展示内部堆栈、密钥或未经整理的命令输出。",
      "把失败的活动伪装成已完成。",
    ],
    anatomy: [
      "活动标题说明动作。",
      "状态和耗时提供进度上下文。",
      "详情按需展开，默认不淹没回复正文。",
    ],
    states: [
      { label: "等待", description: "已排队但尚未开始。", tone: "neutral" },
      {
        label: "运行中",
        description: "显示明确状态与可取消入口（若宿主支持）。",
        tone: "accent",
      },
      {
        label: "成功",
        description: "结果可查看，状态不只靠绿色。",
        tone: "success",
      },
      {
        label: "失败",
        description: "保留错误摘要和重试路径。",
        tone: "danger",
      },
    ],
    accessibility: [
      "状态文本可被读取，展开按钮有名称。",
      "频繁进度更新不要使用高优先级 live region。",
      "活动详情关闭后焦点返回触发器。",
    ],
    responsive: [
      "窄屏详情单列，命令输出局部横向滚动。",
      "长文件名和 URL 允许断行。",
    ],
    nativeParity: nativeParityFor("ChatActivity"),
    related: ["chat-task-run", "chat-tool-call", "chat-approval"],
    tokens: ["--success", "--danger", "--warning", "radius.panel"],
  },
  "load-state": {
    whenToUse: [
      "把查询的 pending、error、refetch 和成功内容收敛为一致状态边界。",
      "页面需要稳定的加载骨架与可重试错误。",
    ],
    avoid: [
      "在公共组件里创建查询客户端或缓存。",
      "把空结果与错误混为同一种状态。",
    ],
    anatomy: [
      "isPending 显示 LoadingRows。",
      "isError 显示可重试 ErrorNotice。",
      "成功时渲染宿主内容。",
    ],
    states: [
      { label: "加载", description: "骨架保持布局稳定。", tone: "accent" },
      { label: "失败", description: "错误可读，提供重试。", tone: "danger" },
      { label: "成功", description: "渲染真实内容或空状态。", tone: "success" },
    ],
    accessibility: [
      "加载状态有可读标签。",
      "错误使用 alert 语义，重试按钮可聚焦。",
      "重试中锁定重复点击。",
    ],
    responsive: [
      "加载骨架和错误卡片随容器宽度变化。",
      "错误动作在窄屏纵向排列，不隐藏恢复路径。",
    ],
    nativeParity: nativeParityFor("LoadState"),
    related: ["error-notice", "loading-rows", "empty-state"],
    tokens: ["--surface-soft", "--danger", "space.lg"],
  },
};
