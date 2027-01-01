# 聊天组件 (`@selfui/application`)

> Package: `@selfui/application@1.2.0` · Capabilities: 69 (64 components, 5 hooks/utilities) · Exports: `@selfui/application`, `@selfui/application/styles.css`, `@selfui/application/data-workspace.css`

独立的对话布局、内容、工具过程、批准与输入组件。

## Chat Ownership Boundary

Chat components render semantic threads, turns, tool calls, command outputs, file diffs, approvals, voice state, and composers. They do not invoke LLMs, execute shell commands, upload files, or persist conversation history; host applications supply content, callbacks, permissions, and persistence.

## Capability Index

| Name | ID | Kind | Summary | Import |
| --- | --- | --- | --- | --- |
| ChatPage | `chat-page` | `component` | 对话页面的可组合根布局、侧栏插槽和局部主题。`appearance="agent"` 对齐本机 Codex App：46px 标题栏、48rem 阅读列和紧凑输入工具区。 | `import { ChatPage } from "@selfui/application";` |
| ChatHeader | `chat-header` | `component` | 对话标题、副标题和前后操作插槽。 | `import { ChatHeader } from "@selfui/application";` |
| ChatWorkspace | `chat-workspace` | `component` | 聊天区域与可选产物面板的布局容器。 | `import { ChatWorkspace } from "@selfui/application";` |
| ChatHeaderActions | `chat-header-actions` | `component` | 公共标题栏查找、文件审阅和更多操作；窄屏保留独立查找按钮。 | `import { ChatHeaderActions } from "@selfui/application";` |
| ChatUserMessage | `chat-user-message` | `component` | 用户消息、附件、可选时间、复制和行内编辑使用同一公共呈现；操作按 Codex App 顺序排列为时间、复制、编辑，编辑态采用灰底大圆角卡片，编辑区与取消/发送共用卡片边界。 | `import { ChatUserMessage } from "@selfui/application";` |
| ChatReplyActions | `chat-reply-actions` | `component` | 回复的复制、互斥反馈、重试、分支入口与可选时间。Chat 应用常规回复按 Codex 收敛为复制和「新聊天中分支」；历史回复操作默认悬浮或聚焦显示，最新回复常显。不向回复菜单混入恢复输入或查看更改，反馈与重试仍保留为宿主显式选项。 | `import { ChatReplyActions } from "@selfui/application";` |
| ChatProjectDialog | `chat-project-dialog` | `component` | 添加聊天项目的表单、即时校验和提交反馈，不访问文件系统。 | `import { ChatProjectDialog } from "@selfui/application";` |
| ChatCommandActivity | `chat-command-activity` | `component` | 运行时终端图标和命令文字随状态显示动效；结束后在原位置静止，折叠不重建 Shell。 | `import { ChatCommandActivity } from "@selfui/application";` |
| ChatImageActivity | `chat-image-activity` | `component` | 图像活动与紧凑画廊；加载中保留占位，失败仍可打开原图，缺少预览时不留空白。 | `import { ChatImageActivity } from "@selfui/application";` |
| ChatComposerSelect | `chat-composer-select` | `component` | 项目、执行位置和权限的公共单选菜单与图标；权限菜单支持标题、说明、勾选与警示态，具体选项由宿主提供。 | `import { ChatComposerSelect } from "@selfui/application";` |
| ChatPlanProposal | `chat-plan-proposal` | `component` | 助手的建议计划和可选实施动作。 | `import { ChatPlanProposal } from "@selfui/application";` |
| ChatThread | `chat-thread` | `component` | 尊重阅读位置的聊天记录和回到最新内容操作。 | `import { ChatThread } from "@selfui/application";` |
| ChatMessage | `chat-message` | `component` | 用户消息与助手消息的独立展示容器。 | `import { ChatMessage } from "@selfui/application";` |
| ChatContent | `chat-content` | `component` | 安全展示普通文本或 Markdown；流式助手回复只让新增词段淡入。 | `import { ChatContent } from "@selfui/application";` |
| ChatResponse | `chat-response` | `component` | 结构化富回复的公共排版容器。 | `import { ChatResponse } from "@selfui/application";` |
| ChatFollowUps | `chat-follow-ups` | `component` | 回复后的独立追问建议；只把选择交回宿主，不自动发送。 | `import { ChatFollowUps } from "@selfui/application";` |
| ChatThinking | `chat-thinking` | `component` | 等待回复时独立显示浅灰色“正在思考”，不带图标、用时或折叠按钮。 | `import { ChatThinking } from "@selfui/application";` |
| ChatActivity | `chat-activity` | `component` | 执行过程摘要、状态与独立折叠。 | `import { ChatActivity } from "@selfui/application";` |
| ChatTaskRun | `chat-task-run` | `component` | 按 Codex App 习惯展示任务用时、运行状态和可折叠的执行明细，桌面执行行使用紧凑行高。 | `import { ChatTaskRun } from "@selfui/application";` |
| ChatExecutionGroup | `chat-execution-group` | `component` | 把同一次活动摘要中的读取、命令、编辑或验证收进一条紧凑时间线；宽窄容器均保持 4px 工具摘要间距，混合动作可用公共图标类型。 | `import { ChatExecutionGroup } from "@selfui/application";` |
| ChatPlan | `chat-plan` | `component` | 可折叠的执行计划、步骤状态和完成进度。 | `import { ChatPlan } from "@selfui/application";` |
| ChatToolCall | `chat-tool-call` | `component` | 文件读取、命令、搜索、文件修改和工具调用的折叠行。 | `import { ChatToolCall } from "@selfui/application";` |
| ChatExploration | `chat-exploration` | `component` | 依原始顺序展示搜索和读取文件的步骤。 | `import { ChatExploration } from "@selfui/application";` |
| ChatToolDetails | `chat-tool-details` | `component` | 把工具的参数、返回和元信息放在同一详情区。 | `import { ChatToolDetails } from "@selfui/application";` |
| ChatCommandOutput | `chat-command-output` | `component` | 紧凑 Shell 卡片：只读命令与输出，退出状态对齐最后一行右侧，复制独立占位，不另设底栏。 | `import { ChatCommandOutput } from "@selfui/application";` |
| ChatFileDiff | `chat-file-diff` | `component` | 带行号、符号和独立滚动的文件差异。 | `import { ChatFileDiff } from "@selfui/application";` |
| ChatChangeSummary | `chat-change-summary` | `component` | 紧凑变更卡片：顶部摘要和审阅入口保持可见，长文件列表独立限高滚动。 | `import { ChatChangeSummary } from "@selfui/application";` |
| ChatFileReview | `chat-file-review` | `component` | 紧凑文件审阅：标签、增删统计和复制同排；支持差异/原文、空文件、无预览和长路径。 | `import { ChatFileReview } from "@selfui/application";` |
| ChatApproval | `chat-approval` | `component` | 转交用户明确决定并防止异步重复提交的批准界面。 | `import { ChatApproval } from "@selfui/application";` |
| ChatAttachments | `chat-attachments` | `component` | 横向图片缩略图，点击查看大图；普通文件保留名称和精确移除。 | `import { ChatAttachments } from "@selfui/application";` |
| ChatAttachmentPreview | `chat-attachment-preview` | `component` | 宿主控制选中图片的只读大图预览，支持上一张、下一张和键盘关闭。 | `import { ChatAttachmentPreview } from "@selfui/application";` |
| ChatVoiceSession | `chat-voice-session` | `component` | 完整语音聊天页：连接、转写、重连、额度/权限错误、静音、计时、结束和文字回退。 | `import { ChatVoiceSession } from "@selfui/application";` |
| ChatVoiceButton | `chat-voice-button` | `component` | 输入区或标题栏中的语音开始、取消、结束和重试按钮。 | `import { ChatVoiceButton } from "@selfui/application";` |
| ChatVoiceControls | `chat-voice-controls` | `component` | 语音通话中的麦克风、扬声器、计时、取消和结束控制。 | `import { ChatVoiceControls } from "@selfui/application";` |
| ChatVoiceWaveform | `chat-voice-waveform` | `component` | 无外部资源依赖的公共语音波形标记，可接收宿主音量等级。 | `import { ChatVoiceWaveform } from "@selfui/application";` |
| ChatComposerDictationButton | `chat-composer-dictation-button` | `component` | 输入区听写按钮：开始、停止、失败重试、忙碌与不可用状态。 | `import { ChatComposerDictationButton } from "@selfui/application";` |
| ChatComposerAttachmentsMenu | `chat-composer-attachments-menu` | `component` | 照片、文件与移动端拍照入口，可追加宿主提供的上下文来源。 | `import { ChatComposerAttachmentsMenu } from "@selfui/application";` |
| ChatComposerSpeedPicker | `chat-composer-speed-picker` | `component` | 可独立使用的标准、快速、极速响应档位；Chat 页面默认把它放在模型菜单顶部。 | `import { ChatComposerSpeedPicker } from "@selfui/application";` |
| ChatComposer | `chat-composer` | `component` | 提供固定两排面板和可在单行与多行间切换的输入框，保留编辑器身份和输入法状态。 | `import { ChatComposer } from "@selfui/application";` |
| ChatComposerMenu | `chat-composer-menu` | `component` | 聊天编辑区的轻量菜单，支持纯图标或图标加当前值，优先向上打开。 | `import { ChatComposerMenu } from "@selfui/application";` |
| ChatComposerModelPicker | `chat-composer-model-picker` | `component` | 模型触发器保持单行；浮层按本机 Codex App 源码使用 254px 宽度。快速模式位于左上角，悬浮说明使用视口级锚定浮层，上方空间不足时自动翻到按钮下方，不受菜单圆角裁切影响；推理强度使用带蓝色进度的滑块。浮层中央以推理强度为主标题、模型名和箭头为次标题，点击次标题进入独立的模型/最近组合视图，非活动视图不可交互，并以结构化说明显示上下文用量。 | `import { ChatComposerModelPicker } from "@selfui/application";` |
| ChatComposerRunActions | `chat-composer-run-actions` | `component` | 空草稿时由语音或自定义空态动作占用主操作位，有草稿时同一按钮变为发送；运行中切换为停止。 | `import { ChatComposerRunActions } from "@selfui/application";` |
| ChatMessageQueue | `chat-message-queue` | `component` | 可预览、编辑、删除、引导、重试及继续发送的受控消息队列。 | `import { ChatMessageQueue } from "@selfui/application";` |
| ChatInlineMessageEdit | `chat-inline-message-edit` | `component` | 用户消息原地编辑，不覆盖主输入框草稿。 | `import { ChatInlineMessageEdit } from "@selfui/application";` |
| ChatLanding | `chat-landing` | `component` | 在第一条消息之前显示欢迎文案和居中输入框。 | `import { ChatLanding } from "@selfui/application";` |
| ChatMessageActions | `chat-message-actions` | `component` | 回复操作的可访问分组与公共触点样式。 | `import { ChatMessageActions } from "@selfui/application";` |
| ChatArtifactPanel | `chat-artifact-panel` | `component` | 聊天产物和预览的独立展示面板。 | `import { ChatArtifactPanel } from "@selfui/application";` |
| SandboxPreview | `sandbox-preview` | `component` | 具有 opaque-origin 和默认禁用脚本的受限预览。 | `import { SandboxPreview } from "@selfui/application";` |
| ChatSessionNavigation | `chat-session-navigation` | `component` | 受控的紧凑会话分组、当前项和新建动作。 | `import { ChatSessionNavigation } from "@selfui/application";` |
| ChatHistorySidebar | `chat-history-sidebar` | `component` | 参考桌面编码应用的固定历史侧栏，以置顶和项目分组呈现紧凑会话列表。 | `import { ChatHistorySidebar } from "@selfui/application";` |
| ChatActivityViewButton | `chat-activity-view-button` | `component` | 用铃铛打开侧栏活动视图；待处理状态可独立于选中状态提示。 | `import { ChatActivityViewButton } from "@selfui/application";` |
| ChatConversationSidebar | `chat-conversation-sidebar` | `component` | 共享一份数据的活动、分组会话和搜索侧栏。项目/连接视图保留分组；列表和活动视图按本地自然日拆分「今天」「昨天」及实际星期名，侧栏使用 46px 标题、30px 行高、10px 行圆角与 13px 标签。 | `import { ChatConversationSidebar } from "@selfui/application";` |
| ChatRunNotice | `chat-run-notice` | `component` | 失败、停止和普通说明的独立反馈组件。 | `import { ChatRunNotice } from "@selfui/application";` |
| ChatFileList | `chat-file-list` | `component` | 文件探索结果和受控选择动作。 | `import { ChatFileList } from "@selfui/application";` |
| useChatVoiceSession | `use-chat-voice-session` | `hook` | 语音聊天公共状态机：开始、取消、结束、重试、重连、设备静音、计时、转写合并和文字回退。 | `import { useChatVoiceSession } from "@selfui/application";` |
| useChatDictation | `use-chat-dictation` | `hook` | 输入听写公共状态机：开始、监听、停止、忙碌、错误和部分/最终转写回调。 | `import { useChatDictation } from "@selfui/application";` |
| useChatComposerSuggestions | `use-chat-composer-suggestions` | `hook` | 输入框统一的 / 命令与 @ 文件、文件夹、Skill、App 提及触发器，负责过滤、键盘导航、插入和关闭。 | `import { useChatComposerSuggestions } from "@selfui/application";` |
| formatChatVoiceDuration | `format-chat-voice-duration` | `utility` | 把语音通话毫秒数格式化为 m:ss 或 h:mm:ss。 | `import { formatChatVoiceDuration } from "@selfui/application";` |
| formatChatTaskDuration | `format-chat-task-duration` | `utility` | 把任务毫秒数格式化为中文小时、分钟和秒，不含状态前缀。 | `import { formatChatTaskDuration } from "@selfui/application";` |
| ChatFloatingDock | `chat-floating-dock` | `component` | 参考 Codex App 小窗的三态悬浮对话容器：底部单行输入胶囊（pill）→ 顶部标题与预览条（peek）→ 原地向上展开完整对话卡片（expanded），保留全部 ChatTaskRun / ChatToolCall 细节，不加整页遮罩。 | `import { ChatFloatingDock } from "@selfui/application";` |
| ChatActivityIcon | `chat-activity-icon` | `component` | 标识对话活动的类型和运行状态。 | `import { ChatActivityIcon } from "@selfui/application";` |
| ChatComposerPlanButton | `chat-composer-plan-button` | `component` | 为输入区切换计划模式。 | `import { ChatComposerPlanButton } from "@selfui/application";` |
| ChatComposerReferences | `chat-composer-references` | `component` | 展示草稿附带的引用并逐项移除。 | `import { ChatComposerReferences } from "@selfui/application";` |
| ChatMarkdown | `chat-markdown` | `component` | 原生排版 Markdown 回复、表格、任务清单与代码，不加载远程图片。 | `import { ChatMarkdown } from "@selfui/application";` |
| ChatPageNotice | `chat-page-notice` | `component` | 在会话上下文中提供状态或错误说明。 | `import { ChatPageNotice } from "@selfui/application";` |
| ChatRetryButton | `chat-retry-button` | `component` | 请求宿主重试当前回复。 | `import { ChatRetryButton } from "@selfui/application";` |
| ChatSidebarToggle | `chat-sidebar-toggle` | `component` | 展开或收起会话导航。 | `import { ChatSidebarToggle } from "@selfui/application";` |
| ChatTurn | `chat-turn` | `component` | 将一轮会话的内容归在同一语义区域。 | `import { ChatTurn } from "@selfui/application";` |
| ChatVoiceStartIcon | `chat-voice-start-icon` | `component` | 展示语音入口图标，不访问麦克风。 | `import { ChatVoiceStartIcon } from "@selfui/application";` |

## Capabilities

### ChatPage (`chat-page`)

ID: `chat-page` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-page

对话页面的可组合根布局、侧栏插槽和局部主题。`appearance="agent"` 对齐本机 Codex App：46px 标题栏、48rem 阅读列和紧凑输入工具区。

对话页面的可组合根布局、侧栏插槽和局部主题。`appearance="agent"` 对齐本机 Codex App：46px 标题栏、48rem 阅读列和紧凑输入工具区。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatPage } from "@selfui/application";
```

#### Usage

```tsx
<ChatPage
  appearance="agent"
  sidebar={<ChatHistorySidebar groups={groups} />}
  sidebarOpen={navigationOpen}
  onSidebarOpenChange={setNavigationOpen}
>
  {children}
</ChatPage>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `appearance` | `"agent"` | - | No | 显式启用编程对话外观，不传则保留现有外观。 |
| `sidebar` | `ReactNode` | - | No | 可选历史侧栏；宽屏固定，窄屏通过 sidebarOpen 切换为左侧抽屉。 |
| `sidebarOpen / onSidebarOpenChange` | `boolean / (open: boolean) => void` | - | No | 窄屏抽屉受控状态；支持遮罩点击与 Escape 关闭。 |
| `sidebarCloseLabel` | `string` | - | No | 遮罩按钮的无障碍关闭文案，默认“关闭会话导航”。 |
| `sidebarCollapsed / sidebarId` | `boolean / string` | - | No | 可选桌面折叠状态和供触发按钮引用的 ID，独立于窄屏抽屉。 |
| `children` | `ReactNode` | - | No | 组合标题、聊天记录和输入框。 |
| `notice` | `ReactNode` | - | No | ChatPageNotice 显示加载提示或错误，不改变侧栏布局。 |

#### Anatomy

- sidebar 承载会话导航。
- 主列承载标题、记录、运行提示和输入。
- 局部主题只影响聊天范围。

#### States

| State | Tone | Description |
| --- | --- | --- |
| 空会话 | `accent` | 展示 ChatLanding 或建议入口。 |
| 对话中 | `neutral` | 记录与输入保持稳定滚动边界。 |
| 运行中 | `warning` | 使用 RunNotice 或 Activity 说明状态。 |
| 失败 | `danger` | 保留会话内容并提供恢复路径。 |

#### Accessibility

- 侧栏开关和关闭动作有名称。
- 消息区域使用合适的阅读顺序。
- 窄屏抽屉关闭后焦点返回触发按钮。

#### Responsive

- 宽屏固定侧栏，窄屏通过 sidebarOpen 控制抽屉。
- 阅读列保持 48rem 左右，不把长文拉到超宽。

#### Tokens

`--surface`, `--line`, `48rem reading column`, `motion.fast`

#### Native Parity

| Platform | Toolkit | Status | Note |
| --- | --- | --- | --- |
| Web | React DOM | `verified` | ChatPage 的 TypeScript、Vitest 与生产构建由工作区门禁覆盖。 |
| Windows | WinUI 3 | `verified` | ChatPage 使用 WinUI 3 原生控件；渲染器 Release 构建与 NuGet pack 通过。 |
| Android | Jetpack Compose | `verified` | ChatPage 使用 Compose / Material 3；Kotlin、单测、AAR 与 lint 通过。 |
| macOS | SwiftUI | `source-unverified` | ChatPage 的 SwiftUI 源码已实现；当前 Windows 主机无法执行 Xcode 编译。 |
| iOS | SwiftUI | `source-unverified` | ChatPage 共享 Swift Package 源码；仍需模拟器、真机与签名验收。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。

#### Related

ChatThread (`chat-thread`), ChatComposer (`chat-composer`), ChatHistorySidebar (`chat-history-sidebar`)

### ChatHeader (`chat-header`)

ID: `chat-header` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-header

对话标题、副标题和前后操作插槽。

对话标题、副标题和前后操作插槽。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatHeader } from "@selfui/application";
```

#### Usage

```tsx
<ChatHeader title="当前会话" subtitle="project · main" leading={backButton} actions={menuButton} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `title` | `string` | - | Yes | 会话标题。 |
| `wideActions` | `ReactNode` | - | No | 宽视图操作；对话列小于 600px 时收起。 |
| `subtitle / status / leading / actions` | `ReactNode` | - | No | 副标题、状态、返回和菜单插槽。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。

### ChatWorkspace (`chat-workspace`)

ID: `chat-workspace` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-workspace

聊天区域与可选产物面板的布局容器。

聊天区域与可选产物面板的布局容器。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatWorkspace } from "@selfui/application";
```

#### Usage

```tsx
<ChatWorkspace artifactOpen>
  <section>对话</section>
  <ChatArtifactPanel>产物</ChatArtifactPanel>
</ChatWorkspace>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `artifactOpen` | `boolean` | - | No | 是否显示并排产物布局。 |
| `artifact` | `ReactNode` | - | No | 独立产物插槽；提供时将子内容包在稳定的会话列中。 |
| `children` | `ReactNode` | - | No | 内容和可选产物区域。 |
| `onFilesDrop` | `(files: readonly File[]) => void` | - | No | 接收会话区域内的文件拖放；已由输入框处理的文件不会重复交付。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。
- 它是布局组件，不是 AI-Agent → Chat 应用本身。useChatWorkspaceControls 将侧栏、查找、快捷键、焦点和审阅状态统一交给公共层。

### ChatHeaderActions (`chat-header-actions`)

ID: `chat-header-actions` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-header-actions

公共标题栏查找、文件审阅和更多操作；窄屏保留独立查找按钮。

公共标题栏查找、文件审阅和更多操作；窄屏保留独立查找按钮。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatHeaderActions } from "@selfui/application";
```

#### Usage

```tsx
<ChatHeader title={title}
  leading={<ChatSidebarToggle {...workspace.sidebarToggle} />}
  actions={<ChatHeaderActions find={workspace.findToggle} review={review} items={menu} />}
/>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `find / review` | `{ open: boolean; onToggle: () => void }` | - | No | 可选受控入口。审阅还接受 disabled 和 label。 |
| `items` | `readonly ActionMenuItem[]` | - | No | 共用会话菜单项；为空时隐藏三个点。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。
- 与 useChatWorkspaceControls、ChatThread.find 和 ChatFileReview 组合。侧栏全局搜索不在标题栏菜单中。

### ChatUserMessage (`chat-user-message`)

ID: `chat-user-message` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-user-message

用户消息、附件、可选时间、复制和行内编辑使用同一公共呈现；操作按 Codex App 顺序排列为时间、复制、编辑，编辑态采用灰底大圆角卡片，编辑区与取消/发送共用卡片边界。

用户消息、附件、可选时间、复制和行内编辑使用同一公共呈现；操作按 Codex App 顺序排列为时间、复制、编辑，编辑态采用灰底大圆角卡片，编辑区与取消/发送共用卡片边界。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatUserMessage } from "@selfui/application";
```

#### Usage

```tsx
<ChatUserMessage text={prompt} attachments={attachments} timestamp={{ label: "9:46" }} onEdit={replaceText} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `text` | `string` | - | Yes | 用户消息文本。 |
| `attachments` | `readonly ChatAttachment[]` | - | No | 关联的附件。 |
| `onEdit / allowEditing` | `((text: string) => void) / boolean` | - | No | 宿主确认并提交编辑；组件管理输入、取消与焦点。 |
| `steeringLabel` | `string` | - | No | 可选的引导消息标签。 |
| `timestamp` | `ChatReplyTimestamp` | - | No | 可选语义时间，排在复制和编辑操作之前；只展示，不读取系统时钟。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。
- ChatTurn 提供语义分组，包含用户消息、回复和执行过程。

### ChatReplyActions (`chat-reply-actions`)

ID: `chat-reply-actions` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-reply-actions

回复的复制、互斥反馈、重试、分支入口与可选时间。Chat 应用常规回复按 Codex 收敛为复制和「新聊天中分支」；历史回复操作默认悬浮或聚焦显示，最新回复常显。不向回复菜单混入恢复输入或查看更改，反馈与重试仍保留为宿主显式选项。

回复的复制、互斥反馈、重试、分支入口与可选时间。Chat 应用常规回复按 Codex 收敛为复制和「新聊天中分支」；历史回复操作默认悬浮或聚焦显示，最新回复常显。不向回复菜单混入恢复输入或查看更改，反馈与重试仍保留为宿主显式选项。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatReplyActions } from "@selfui/application";
```

#### Usage

```tsx
<ChatReplyActions copy={reply} onFork={fork} timestamp={{ label: "9:46" }} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `copy` | `string` | - | No | 有内容才显示复制按钮。 |
| `allowFeedback / feedback / onFeedbackChange` | `boolean / ChatReplyFeedback / callback` | - | No | 可使用本地反馈状态，也可由宿主控制。 |
| `onRetry / onFork / onRestorePrompt / onReview` | `() => void` | - | No | 只显示已提供的动作；不会自行重试、分支或写入草稿。 |
| `revealOnHover` | `boolean` | - | No | 仅在回复悬浮或获得焦点时显示操作和时间；聊天页只为非最新回复启用。 |
| `timestamp` | `ChatReplyTimestamp` | - | No | 可选语义时间，支持 label、dateTime 与完整 title；只展示，不读取系统时钟。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。

### ChatProjectDialog (`chat-project-dialog`)

ID: `chat-project-dialog` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-project-dialog

添加聊天项目的表单、即时校验和提交反馈，不访问文件系统。

添加聊天项目的表单、即时校验和提交反馈，不访问文件系统。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatProjectDialog } from "@selfui/application";
```

#### Usage

```tsx
{open && <ChatProjectDialog onCreate={createProject} onClose={close} validate={validateName} />}
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `onCreate` | `(title: string) => void \| Promise<void>` | - | Yes | 宿主创建项目；拒绝 Promise 会保留输入并显示错误。 |
| `onClose` | `() => void` | - | Yes | 取消或成功时由宿主卸载弹窗。 |
| `validate / description` | `((title: string) => string \| undefined) / string` | - | No | 可选的宿主命名策略与说明。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。

### ChatCommandActivity (`chat-command-activity`)

ID: `chat-command-activity` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-command-activity

运行时终端图标和命令文字随状态显示动效；结束后在原位置静止，折叠不重建 Shell。

运行时终端图标和命令文字随状态显示动效；结束后在原位置静止，折叠不重建 Shell。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatCommandActivity } from "@selfui/application";
```

#### Usage

```tsx
<ChatCommandActivity command={command} output={output} status={status} durationMs={elapsed} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `command / output` | `string` | - | Yes | 命令和输出均只显示为文本。 |
| `status / durationMs / exitCode / directory` | `ChatActivityStatus / number / number / string` | - | No | 提供宿主事实，不执行命令；手动折叠优先于状态建议。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。

### ChatImageActivity (`chat-image-activity`)

ID: `chat-image-activity` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-image-activity

图像活动与紧凑画廊；加载中保留占位，失败仍可打开原图，缺少预览时不留空白。

图像活动与紧凑画廊；加载中保留占位，失败仍可打开原图，缺少预览时不留空白。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatImageActivity } from "@selfui/application";
```

#### Usage

```tsx
<ChatImageActivity
  items={images}
  status="complete"
  defaultOpen
/>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `items` | `readonly ChatAttachment[]` | - | Yes | 仅 image.src 非空的附件进入画廊。 |
| `imageCount` | `number` | - | No | 可选宿主计数；超出有效图片数量的部分显示占位，最多 4 个后汇总，不请求虚构 URL。 |
| `label` | `ReactNode` | - | No | 可选完整摘要；缺省生成“已查看 N 张图像”。 |
| `status` | `ChatActivityStatus` | - | No | 活动行状态，不触发工具或图片请求。 |
| `defaultOpen / open / onOpenChange` | `boolean / boolean / (open: boolean) => void` | - | No | 默认展开画廊；可显式折叠或受控，与其它活动行共用公开折叠语义。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。
- 画廊使用容器查询、横向右侧渐隐、隐藏滚动条和 80px 最大高度；未加载项绝对隐藏，加载后平滑揭示。图片 URL、预览生命周期和点击后的宿主行为由调用方提供。

### ChatComposerSelect (`chat-composer-select`)

ID: `chat-composer-select` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-composer-select

项目、执行位置和权限的公共单选菜单与图标；权限菜单支持标题、说明、勾选与警示态，具体选项由宿主提供。

项目、执行位置和权限的公共单选菜单与图标；权限菜单支持标题、说明、勾选与警示态，具体选项由宿主提供。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatComposerSelect } from "@selfui/application";
```

#### Usage

```tsx
<ChatComposerSelect label="选择项目" kind="project" value={id} options={choices} onValueChange={select} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `label / kind` | `string / project \| local \| worktree \| restricted \| full-access` | - | Yes | 只能选择外观与无障碍标签；不授予权限。 |
| `value / options / onValueChange` | `string / readonly ChatComposerChoice[] / callback` | - | Yes | 由宿主提供受控的当前值、可选项和回调。 |
| `summary / description / showChevron` | `ReactNode / string / boolean` | - | No | 可选的按钮摘要、菜单说明与显示策略。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。
- ChatComposerAttachmentsMenu 提供照片、文件、移动端拍照及宿主扩展项；ChatComposerPlanButton 提供计划模式状态和关闭操作。

### ChatPlanProposal (`chat-plan-proposal`)

ID: `chat-plan-proposal` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-plan-proposal

助手的建议计划和可选实施动作。

助手的建议计划和可选实施动作。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatPlanProposal } from "@selfui/application";
```

#### Usage

```tsx
<ChatPlanProposal items={plan} note={summary} onApply={requestImplementation} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `items` | `readonly ChatPlanItem[]` | - | Yes | 建议步骤。 |
| `note / onApply / applyDisabled` | `ReactNode / (() => void) / boolean` | - | No | 可选说明和由宿主管控的实施入口。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。

### ChatThread (`chat-thread`)

ID: `chat-thread` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-thread

尊重阅读位置的聊天记录和回到最新内容操作。

尊重阅读位置的聊天记录和回到最新内容操作。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatThread } from "@selfui/application";
```

#### Usage

```tsx
<ChatThread initialPosition="end">{messages}</ChatThread>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `children` | `ReactNode` | - | Yes | 消息内容。 |
| `initialPosition` | `"start" \| "end"` | - | No | 初次展示位置，默认 end。 |
| `find` | `{ open: boolean; onClose: () => void }` | - | No | 查找当前可见记录，标注命中并支持上下定位和 Escape。 |

#### Anatomy

- 消息按角色和顺序组织。
- 活动与回复共享阅读列但保持语义差异。
- 文件、批准和后续动作作为明确子项。

#### States

| State | Tone | Description |
| --- | --- | --- |
| 空 | `neutral` | 由 Landing 或引导内容承担。 |
| 流式回复 | `accent` | 内容追加时不破坏滚动位置。 |
| 活动中 | `warning` | 工具进度可读且不遮挡消息。 |
| 完成 | `success` | 结果、文件与后续动作可继续操作。 |

#### Accessibility

- 消息顺序与 DOM 顺序一致。
- 流式更新避免频繁抢焦点。
- 工具活动有可读状态，不只显示动画。

#### Responsive

- 阅读列限制最大宽度，长代码和文件列表局部滚动。
- 窄屏保持消息间距，不把操作按钮压成不可点区域。

#### Tokens

`--ink`, `--muted`, `48rem reading column`, `space.lg`

#### Native Parity

| Platform | Toolkit | Status | Note |
| --- | --- | --- | --- |
| Web | React DOM | `verified` | ChatThread 的 TypeScript、Vitest 与生产构建由工作区门禁覆盖。 |
| Windows | WinUI 3 | `verified` | ChatThread 使用 WinUI 3 原生控件；渲染器 Release 构建与 NuGet pack 通过。 |
| Android | Jetpack Compose | `verified` | ChatThread 使用 Compose / Material 3；Kotlin、单测、AAR 与 lint 通过。 |
| macOS | SwiftUI | `source-unverified` | ChatThread 的 SwiftUI 源码已实现；当前 Windows 主机无法执行 Xcode 编译。 |
| iOS | SwiftUI | `source-unverified` | ChatThread 共享 Swift Package 源码；仍需模拟器、真机与签名验收。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。
- 读者向上滚动后不强制跟随新增内容。

#### Related

ChatMessage (`chat-message`), ChatResponse (`chat-response`), ChatActivity (`chat-activity`), ChatPage (`chat-page`)

### ChatMessage (`chat-message`)

ID: `chat-message` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-message

用户消息与助手消息的独立展示容器。

用户消息与助手消息的独立展示容器。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatMessage } from "@selfui/application";
```

#### Usage

```tsx
<ChatMessage speaker="user">请检查布局</ChatMessage>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `speaker` | `"user" \| "assistant"` | - | Yes | 消息角色，只影响展示。 |
| `actions` | `ReactNode` | - | No | 可选的消息操作；用户消息操作呈现在气泡外。 |
| `children` | `ReactNode` | - | No | 消息内容。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。

### ChatContent (`chat-content`)

ID: `chat-content` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-content

安全展示普通文本或 Markdown；流式助手回复只让新增词段淡入。

安全展示普通文本或 Markdown；流式助手回复只让新增词段淡入。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatContent } from "@selfui/application";
```

#### Usage

```tsx
<ChatContent format="markdown" text={replyText} streaming={isReceiving} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `text` | `string` | - | Yes | 回复原文；代码围栏按代码块展示，不解释 HTML。 |
| `appearance` | `"agent"` | - | No | 按空行分段，并使用正文片段式代码块。 |
| `format` | `"text" \| "markdown"` | - | No | 默认按原文显示；助手回复可选择安全 Markdown/GFM。 |
| `streaming` | `boolean` | - | No | 传入累计 Markdown 正文，只有追加的文字淡入。完成、停止和历史回复不传。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。
- 默认不会解析用户输入。也可以直接使用 ChatMarkdown；宿主提供的 React 富内容使用 ChatResponse 组合。

### ChatResponse (`chat-response`)

ID: `chat-response` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-response

结构化富回复的公共排版容器。

结构化富回复的公共排版容器。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatResponse } from "@selfui/application";
```

#### Usage

```tsx
<ChatResponse>
  <h2>改动</h2><ul><li>保留编辑器节点</li></ul>
  <blockquote>等待人工确认</blockquote>
</ChatResponse>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `children` | `ReactNode` | - | Yes | 宿主提供的安全 React 富内容。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。
- 不使用原始 HTML 注入，不解析执行模型提供的代码。

### ChatFollowUps (`chat-follow-ups`)

ID: `chat-follow-ups` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-follow-ups

回复后的独立追问建议；只把选择交回宿主，不自动发送。

回复后的独立追问建议；只把选择交回宿主，不自动发送。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatFollowUps } from "@selfui/application";
```

#### Usage

```tsx
<ChatFollowUps items={suggestions} onSelect={(id) => fillDraft(id)} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `items` | `readonly ChatFollowUpItem[]` | - | Yes | 稳定 ID、标签、可选说明和图标。 |
| `onSelect` | `(id: string) => void` | - | Yes | 宿主决定填入草稿或执行其他操作。 |
| `label / className` | `string / string` | - | No | 分组标题和可选样式类。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。
- 不会自动提交、发送、执行命令或保存建议状态。

### ChatThinking (`chat-thinking`)

ID: `chat-thinking` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-thinking

等待回复时独立显示浅灰色“正在思考”，不带图标、用时或折叠按钮。

等待回复时独立显示浅灰色“正在思考”，不带图标、用时或折叠按钮。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatThinking } from "@selfui/application";
```

#### Usage

```tsx
<ChatThinking paused={paused} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `paused` | `boolean` | - | No | 暂停时显示暂停文案并停止文字动效；默认 false。 |
| `label / pausedLabel` | `string / string` | - | No | 默认“正在思考”/“已暂停思考”，可由宿主提供本地化文案。 |
| `className` | `string` | - | No | 可选附加样式类。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。
- 宿主在收到回复、开始工具执行、停止或失败时移除此状态；组件不会创建计时器、生成思考内容或请求模型。
- 使用礼貌的 status 公告；减少动态、强制颜色和关闭动效时保留静态可读文字。

### ChatActivity (`chat-activity`)

ID: `chat-activity` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-activity

执行过程摘要、状态与独立折叠。

执行过程摘要、状态与独立折叠。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatActivity } from "@selfui/application";
```

#### Usage

```tsx
<ChatActivity label="执行过程" status="running">{steps}</ChatActivity>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | - | Yes | 过程摘要。 |
| `meta` | `ReactNode` | - | No | 可选的用时等附加信息，独立作为折叠按钮的无障碍描述。 |
| `status` | `"running" \| "complete" \| "error" \| "waiting" \| "stopped"` | - | No | 状态事实由宿主提供。 |
| `defaultOpen` | `boolean` | - | No | 初始是否展开。 |
| `open / onOpenChange` | `boolean / (open: boolean) => void` | - | No | 可选受控展开；阶段切换可收起过程，不重建子工具。 |
| `children` | `ReactNode` | - | Yes | 过程内容。 |

#### Anatomy

- 活动标题说明动作。
- 状态和耗时提供进度上下文。
- 详情按需展开，默认不淹没回复正文。

#### States

| State | Tone | Description |
| --- | --- | --- |
| 等待 | `neutral` | 已排队但尚未开始。 |
| 运行中 | `accent` | 显示明确状态与可取消入口（若宿主支持）。 |
| 成功 | `success` | 结果可查看，状态不只靠绿色。 |
| 失败 | `danger` | 保留错误摘要和重试路径。 |

#### Accessibility

- 状态文本可被读取，展开按钮有名称。
- 频繁进度更新不要使用高优先级 live region。
- 活动详情关闭后焦点返回触发器。

#### Responsive

- 窄屏详情单列，命令输出局部横向滚动。
- 长文件名和 URL 允许断行。

#### Tokens

`--success`, `--danger`, `--warning`, `radius.panel`

#### Native Parity

| Platform | Toolkit | Status | Note |
| --- | --- | --- | --- |
| Web | React DOM | `verified` | ChatActivity 的 TypeScript、Vitest 与生产构建由工作区门禁覆盖。 |
| Windows | WinUI 3 | `verified` | ChatActivity 使用 WinUI 3 原生控件；渲染器 Release 构建与 NuGet pack 通过。 |
| Android | Jetpack Compose | `verified` | ChatActivity 使用 Compose / Material 3；Kotlin、单测、AAR 与 lint 通过。 |
| macOS | SwiftUI | `source-unverified` | ChatActivity 的 SwiftUI 源码已实现；当前 Windows 主机无法执行 Xcode 编译。 |
| iOS | SwiftUI | `source-unverified` | ChatActivity 共享 Swift Package 源码；仍需模拟器、真机与签名验收。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。

#### Related

ChatTaskRun (`chat-task-run`), ChatToolCall (`chat-tool-call`), ChatApproval (`chat-approval`)

### ChatTaskRun (`chat-task-run`)

ID: `chat-task-run` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-task-run

按 Codex App 习惯展示任务用时、运行状态和可折叠的执行明细，桌面执行行使用紧凑行高。

按 Codex App 习惯展示任务用时、运行状态和可折叠的执行明细，桌面执行行使用紧凑行高。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatTaskRun } from "@selfui/application";
```

#### Usage

```tsx
<ChatTaskRun durationMs={task.elapsedMs} status={task.status} defaultOpen>
  <p>{task.summary}</p>
  <ChatExecutionGroup label="已读取文件运行了命令">{steps}</ChatExecutionGroup>
</ChatTaskRun>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `durationMs` | `number` | - | No | 宿主测得的总用时；组件只格式化，不自行计时。 |
| `status` | `"running" \| "complete" \| "error" \| "waiting" \| "stopped"` | - | No | 决定默认状态文案；running 时显示等待指示。 |
| `label` | `ReactNode` | - | No | 可选完整摘要；缺省由状态与中文用时生成。 |
| `defaultOpen / open / onOpenChange` | `boolean / boolean / (open: boolean) => void` | - | No | 非受控初始展开或受控展开；不会重置已展开的任务内容。 |
| `children` | `ReactNode` | - | Yes | 叙述、执行分组和工具行。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。
- 任务状态、时钟和执行结果都由宿主提供；组件不会启动任务或访问工具。

### ChatExecutionGroup (`chat-execution-group`)

ID: `chat-execution-group` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-execution-group

把同一次活动摘要中的读取、命令、编辑或验证收进一条紧凑时间线；宽窄容器均保持 4px 工具摘要间距，混合动作可用公共图标类型。

把同一次活动摘要中的读取、命令、编辑或验证收进一条紧凑时间线；宽窄容器均保持 4px 工具摘要间距，混合动作可用公共图标类型。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatExecutionGroup } from "@selfui/application";
```

#### Usage

```tsx
<ChatExecutionGroup
  label="已读取文件运行了命令"
  status="running"
  kind="tool"
>
  <ChatCommandActivity command={command} output={output} status="complete" />
</ChatExecutionGroup>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `label` | `ReactNode` | - | Yes | 活动摘要，例如“已读取文件运行了命令”或“已编辑文件运行了验证”。 |
| `status` | `ChatActivityStatus` | - | No | 运行中显示加载状态，失败与等待状态沿时间线着色。 |
| `kind / icon` | `ChatToolKind / ReactNode` | - | No | 可选公共图标类型或宿主自定义图标；缺省混合组使用层叠图标。 |
| `defaultOpen / open / onOpenChange` | `boolean / boolean / (open: boolean) => void` | - | No | 控制时间线显示；子工具保持独立折叠。 |
| `children` | `ReactNode` | - | Yes | ChatToolCall、ChatCommandActivity 或说明内容。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。

### ChatPlan (`chat-plan`)

ID: `chat-plan` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-plan

可折叠的执行计划、步骤状态和完成进度。

可折叠的执行计划、步骤状态和完成进度。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatPlan } from "@selfui/application";
```

#### Usage

```tsx
<ChatPlan items={[{ id: "inspect", title: "检查输入布局", status: "running" }]} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `items` | `readonly ChatPlanItem[]` | - | Yes | 稳定 ID、标题、可选详情和 pending/running/complete/blocked 状态。 |
| `label` | `string` | - | No | 计划标题，默认“执行计划”。 |
| `defaultOpen / open / onOpenChange` | `boolean / boolean / (open: boolean) => void` | - | No | 非受控初始展开或受控展开，不重建计划项。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。
- 任务状态由宿主提供；组件不执行任务、不写文件，也不推断下一步。

### ChatToolCall (`chat-tool-call`)

ID: `chat-tool-call` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-tool-call

文件读取、命令、搜索、文件修改和工具调用的折叠行。

文件读取、命令、搜索、文件修改和工具调用的折叠行。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatToolCall } from "@selfui/application";
```

#### Usage

```tsx
<ChatToolCall label="运行测试" kind="command" status="complete">{output}</ChatToolCall>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `label` | `ReactNode` | - | Yes | 操作摘要。 |
| `expandedLabel` | `ReactNode` | - | No | 宽视图展开时可用简短摘要替代原始命令；窄视图保留原摘要。 |
| `patch / icon` | `readonly ChatDiffLine[] / ReactNode` | - | No | 可选变更计数和工具类型图标。 |
| `kind` | `"command" \| "file" \| "search" \| "edit" \| "tool" \| "network" \| "approval"` | - | No | 展示类型；command 使用终端，file 使用书本（运行时翻页），edit 使用纸张与笔，tool 使用扳手。 |
| `status / meta / defaultOpen` | `ChatActivityStatus / ReactNode / boolean` | - | No | 状态、紧跟摘要的附加描述与初始展开；状态只影响此工具，不覆盖子工具。 |
| `open / onOpenChange` | `boolean / (open: boolean) => void` | - | No | 可选受控展开。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。

### ChatExploration (`chat-exploration`)

ID: `chat-exploration` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-exploration

依原始顺序展示搜索和读取文件的步骤。

依原始顺序展示搜索和读取文件的步骤。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatExploration } from "@selfui/application";
```

#### Usage

```tsx
<ChatExploration steps={[{ kind: "search", query: "layout" }, { kind: "read", path: "src/example.ts" }]} onOpenFile={openFile} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `steps` | `readonly ChatExplorationStep[]` | - | Yes | 搜索词或只读文件路径。 |
| `onOpenFile` | `(path: string) => void` | - | No | 请求宿主展示选中的文件；组件不读磁盘。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。

### ChatToolDetails (`chat-tool-details`)

ID: `chat-tool-details` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-tool-details

把工具的参数、返回和元信息放在同一详情区。

把工具的参数、返回和元信息放在同一详情区。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatToolDetails } from "@selfui/application";
```

#### Usage

```tsx
<ChatToolDetails sections={[{ label: "参数", value: "{}", format: "code" }, { label: "结果", value: "2 matches" }]} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `sections` | `readonly ChatToolDetail[]` | - | Yes | 带标签的纯文本或预格式化文本字段。 |
| `metadata` | `readonly { label: string; value: string }[]` | - | No | 可选的服务名、工具名等元信息。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。

### ChatCommandOutput (`chat-command-output`)

ID: `chat-command-output` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-command-output

紧凑 Shell 卡片：只读命令与输出，退出状态对齐最后一行右侧，复制独立占位，不另设底栏。

紧凑 Shell 卡片：只读命令与输出，退出状态对齐最后一行右侧，复制独立占位，不另设底栏。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatCommandOutput } from "@selfui/application";
```

#### Usage

```tsx
<ChatCommandOutput command="npm test" output={output} directory={cwd} exitCode={1} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `command / output` | `string` | - | Yes | 传入命令和累计输出。只渐显运行期间新追加的小段文字；历史和替换文本直接显示，向上阅读时不抢滚动。 |
| `directory` | `string` | - | No | 可选工作目录，保存在 Shell 标题的提示中；不读取实际路径。 |
| `status` | `ChatActivityStatus` | - | No | 没有退出码时使用的状态。 |
| `exitCode` | `number` | - | No | 显式退出码；缺省时不显示任何退出码。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。

### ChatFileDiff (`chat-file-diff`)

ID: `chat-file-diff` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-file-diff

带行号、符号和独立滚动的文件差异。

带行号、符号和独立滚动的文件差异。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatFileDiff } from "@selfui/application";
```

#### Usage

```tsx
<ChatFileDiff filename="example.ts" lines={[{ kind: "add", text: "const ready = true;", newLine: 1 }]} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `filename` | `string` | - | Yes | 文件名。 |
| `lines` | `readonly ChatDiffLine[]` | - | Yes | context/add/remove 文本和可选行号。 |
| `onOpenFile` | `(filename: string) => void` | - | No | 提供时标题文件名可点击。 |
| `showHeader` | `boolean` | - | No | 嵌入其他带标题和计数的区域时可关闭。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。

### ChatChangeSummary (`chat-change-summary`)

ID: `chat-change-summary` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-change-summary

紧凑变更卡片：顶部摘要和审阅入口保持可见，长文件列表独立限高滚动。

紧凑变更卡片：顶部摘要和审阅入口保持可见，长文件列表独立限高滚动。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatChangeSummary } from "@selfui/application";
```

#### Usage

```tsx
<ChatChangeSummary files={changedFiles} onOpenFile={openFile} action={reviewButton} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `files` | `readonly ChatReviewFile[]` | - | Yes | 文件路径与差异；文件名和目录分层展示，完整路径作为行按钮的无障碍名称和提示。不读取磁盘。 |
| `onOpenFile` | `(path: string) => void` | - | No | 向宿主传递选中的路径。 |
| `label / action` | `ReactNode` | - | No | 顶部计数摘要和可选审阅按钮，不再占用文件列表宽度。 |
| `showCounts` | `boolean` | - | No | 默认在每行右侧显示增删行；false 仅隐藏行数，不隐藏目录或文件入口。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。
- 少量文件自然高度；列表上限为 16rem，窄容器为 13rem，且不超过视口高度的 40%。超出后可滚动到全部文件，标题与审阅入口不随列表滚动。

### ChatFileReview (`chat-file-review`)

ID: `chat-file-review` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-file-review

紧凑文件审阅：标签、增删统计和复制同排；支持差异/原文、空文件、无预览和长路径。

紧凑文件审阅：标签、增删统计和复制同排；支持差异/原文、空文件、无预览和长路径。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatFileReview } from "@selfui/application";
```

#### Usage

```tsx
<ChatFileReview file={selectedFile} onClose={() => setSelectedFile(null)} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `file` | `ChatReviewFile \| null` | - | Yes | 路径、差异行和可选原文；null 表示关闭。 |
| `onClose` | `() => void` | - | Yes | 请求宿主关闭审阅。 |
| `files / onSelectFile` | `readonly ChatReviewFile[] / (path: string) => void` | - | No | 可选多文件集合和选择回调；由宿主管理当前 file，不读取路径。 |
| `dock` | `boolean` | - | No | 在 agent 工作区中，视口至少 1024px 时停靠，否则使用对话框。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。
- 未修改的文件只显示原文，不显示空差异。打开文件不读磁盘。

### ChatApproval (`chat-approval`)

ID: `chat-approval` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-approval

转交用户明确决定并防止异步重复提交的批准界面。

转交用户明确决定并防止异步重复提交的批准界面。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatApproval } from "@selfui/application";
```

#### Usage

```tsx
<ChatApproval description="需要人工批准" command="git push" onDecision={hostDecision} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `command / description` | `string` | - | Yes | 操作及风险说明。 |
| `onDecision` | `(decision: "allow-once" \| "allow-session" \| "deny") => void \| Promise<void>` | - | Yes | 宿主收到用户决定后落实实际权限策略。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。
- 无默认批准、执行或持久化逻辑；失败不显示已获授权。

### ChatAttachments (`chat-attachments`)

ID: `chat-attachments` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-attachments

横向图片缩略图，点击查看大图；普通文件保留名称和精确移除。

横向图片缩略图，点击查看大图；普通文件保留名称和精确移除。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatAttachments } from "@selfui/application";
```

#### Usage

```tsx
<ChatAttachments items={[{ id: "a", name: "reference.png", image: { src: imageUrl, alt: "布局参考" } }]} onRemove={removeAttachment} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `items` | `readonly ChatAttachment[]` | - | Yes | 稳定 ID、名称、可选详情；image 提供 src、可选 thumbnailSrc / alt，thumbnail 可自定义缩略图。图片不显示文件名，但保留无障碍名称。 |
| `onRemove` | `(id: string) => void` | - | No | 仅回调选择项，不读文件或上传。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。
- 图片横向滚动、不换行，点击内置公共图片预览；移除与预览是独立按钮。URL / thumbnail 由宿主提供并管理生命周期，组件不读文件、不创建或回收 URL、不上传。

### ChatAttachmentPreview (`chat-attachment-preview`)

ID: `chat-attachment-preview` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-attachment-preview

宿主控制选中图片的只读大图预览，支持上一张、下一张和键盘关闭。

宿主控制选中图片的只读大图预览，支持上一张、下一张和键盘关闭。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatAttachmentPreview } from "@selfui/application";
```

#### Usage

```tsx
<ChatAttachmentPreview items={attachments} activeId={selectedId} onActiveIdChange={setSelectedId} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `items` | `readonly ChatAttachment[]` | - | Yes | 只预览具有 image.src 的图片，不读取路径。 |
| `activeId` | `string \| null` | - | Yes | 宿主选中的图片 ID；null 或无效 ID 不展示。 |
| `onActiveIdChange` | `(id: string \| null) => void` | - | Yes | 切换图片或请求关闭，null 表示关闭。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。
- 大图按比例容纳，左右方向键切图、Escape 关闭并恢复焦点；加载失败可显式重试，不自动重试、不下载或上传。

### ChatVoiceSession (`chat-voice-session`)

ID: `chat-voice-session` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-voice-session

完整语音聊天页：连接、转写、重连、额度/权限错误、静音、计时、结束和文字回退。

完整语音聊天页：连接、转写、重连、额度/权限错误、静音、计时、结束和文字回退。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatVoiceSession } from "@selfui/application";
```

#### Usage

```tsx
const voice = useChatVoiceSession({ transport });
<ChatVoiceSession voice={voice} title="语音聊天" onClose={close} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `voice` | `ChatVoiceSessionController` | - | Yes | 由 useChatVoiceSession 返回；组件不另建状态机。 |
| `title / subtitle` | `string / ReactNode` | - | No | 页面标题与当前项目、会话说明。 |
| `emptyTitle / emptyDescription` | `string` | - | No | 尚未产生转写时显示的空状态。 |
| `onClose` | `() => void` | - | No | 退出时先结束当前交互，再通知宿主回到聊天。 |
| `className` | `string` | - | No | 局部布局覆盖，不改变状态语义。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。
- 连接、转写、设备静音、错误、重连和文字发送都走公共 hook；宿主 adapter 只连接真实音频、认证与转写服务。
- 额度、远程项目、权限和浏览器不支持等状态使用明确的不可用页，不自行重试或伪造连接成功。

### ChatVoiceButton (`chat-voice-button`)

ID: `chat-voice-button` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-voice-button

输入区或标题栏中的语音开始、取消、结束和重试按钮。

输入区或标题栏中的语音开始、取消、结束和重试按钮。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatVoiceButton } from "@selfui/application";
```

#### Usage

```tsx
<ChatVoiceButton phase={voice.phase} onStart={voice.start} onRetry={voice.retry} onCancel={voice.cancel} onStop={voice.stop} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `phase` | `ChatVoicePhase` | - | Yes | 公开状态决定按钮文案、图标、忙碌和可用性。 |
| `onStart / onCancel / onStop / onRetry` | `() => void` | - | No | 宿主把受控语音控制器动作传入；错误阶段优先调用 onRetry。 |
| `showLabel / disabled` | `boolean` | - | No | 紧凑图标或带文案形态，及宿主附加禁用条件。 |
| `unavailableMessage` | `string` | - | No | 不可用时代替默认文案的宿主说明。 |
| `className` | `string` | - | No | 局部布局覆盖。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。

### ChatVoiceControls (`chat-voice-controls`)

ID: `chat-voice-controls` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-voice-controls

语音通话中的麦克风、扬声器、计时、取消和结束控制。

语音通话中的麦克风、扬声器、计时、取消和结束控制。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatVoiceControls } from "@selfui/application";
```

#### Usage

```tsx
<ChatVoiceControls
  phase={voice.phase}
  microphoneMuted={voice.microphoneMuted}
  speakersMuted={voice.speakersMuted}
  elapsedMs={voice.elapsedMs}
  onToggleMicrophone={voice.toggleMicrophone}
  onToggleSpeakers={voice.toggleSpeakers}
  onStop={voice.stop}
/>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `phase` | `ChatVoicePhase` | - | Yes | idle、不可用和错误阶段不渲染控制行。 |
| `microphoneMuted / speakersMuted` | `boolean` | - | Yes | 受控设备状态和 aria-pressed。 |
| `elapsedMs` | `number` | - | No | 宿主/公共 hook 提供的通话时长。 |
| `onToggleMicrophone / onToggleSpeakers / onCancel / onStop` | `() => void` | - | No | 仅调用宿主已接入的动作。 |
| `disabled / className` | `boolean / string` | - | No | 附加禁用和局部布局。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。

### ChatVoiceWaveform (`chat-voice-waveform`)

ID: `chat-voice-waveform` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-voice-waveform

无外部资源依赖的公共语音波形标记，可接收宿主音量等级。

无外部资源依赖的公共语音波形标记，可接收宿主音量等级。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatVoiceWaveform } from "@selfui/application";
```

#### Usage

```tsx
<ChatVoiceWaveform active={voice.active} level={microphoneLevel} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `active` | `boolean` | - | No | 默认 true；false 时停止动画。 |
| `level` | `number` | - | No | 可选 0–1 音量等级，内部夹取为可见范围。 |
| `className` | `string` | - | No | 局部布局覆盖。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。
- 波形只表示视觉状态，不采集音频、不计算音量，也不向宿主上报事件。

### ChatComposerDictationButton (`chat-composer-dictation-button`)

ID: `chat-composer-dictation-button` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-composer-dictation-button

输入区听写按钮：开始、停止、失败重试、忙碌与不可用状态。

输入区听写按钮：开始、停止、失败重试、忙碌与不可用状态。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatComposerDictationButton } from "@selfui/application";
```

#### Usage

```tsx
<ChatComposerDictationButton dictation={dictation} disabled={voice.phase !== "idle"} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `dictation` | `ReturnType<typeof useChatDictation>` | - | Yes | 由公共听写 hook 返回的受控状态与动作。 |
| `disabled` | `boolean` | - | No | 宿主附加禁用条件，例如语音通话进行中。 |
| `showLabel` | `boolean` | - | No | 默认 false 的图标形态；可切换带文案版本。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。
- 部分和最终转写通过 hook 的 onTranscript 交给宿主写入草稿，按钮不直接改输入框。

### ChatComposerAttachmentsMenu (`chat-composer-attachments-menu`)

ID: `chat-composer-attachments-menu` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-composer-attachments-menu

照片、文件与移动端拍照入口，可追加宿主提供的上下文来源。

照片、文件与移动端拍照入口，可追加宿主提供的上下文来源。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatComposerAttachmentsMenu } from "@selfui/application";
```

#### Usage

```tsx
<ChatComposerAttachmentsMenu
  onChoosePhotos={choosePhotos}
  onChooseFiles={chooseFiles}
  onTakePhoto={takePhoto}
  onChooseFolder={chooseFolder}
  onTakeScreenshot={takeScreenshot}
  onCaptureAppshot={captureAppshot}
  onChooseRemoteFiles={chooseRemoteFiles}
/>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `onChoosePhotos` | `() => void` | - | No | 照片选择入口；未提供时兼容回退到 onChooseFiles。 |
| `onChooseFiles` | `() => void` | - | Yes | 通用文件选择入口，必填。 |
| `onTakePhoto` | `() => void` | - | No | 宿主拍照入口；仅在 767px 以下或粗指针设备显示为第一项。 |
| `onChooseFolder / onTakeScreenshot / onCaptureAppshot / onChooseRemoteFiles` | `() => void` | - | No | 可选原生能力；未提供时对应菜单项不出现。 |
| `items` | `readonly ActionMenuItem[]` | - | No | 追加宿主菜单项，例如真实会话切换或计划模式。 |
| `disabled` | `boolean` | - | No | 禁用整个附件菜单。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。
- 只发出意图；媒体选择、相机、系统截屏、远程连接和权限都由宿主实现。Lab 主聊天页使用三个真实浏览器输入：照片限定 image/*、文件不限类型、拍照使用 image/* 与 capture=environment；桌面端不渲染拍照项。Lab 还通过 items 注入“会话”子菜单，只列出其他未归档会话；选择后保留当前会话，并把目标标题作为可移除引用加入输入框。不会暴露未实现的文件夹、截屏、应用窗口或远程文件入口。

### ChatComposerSpeedPicker (`chat-composer-speed-picker`)

ID: `chat-composer-speed-picker` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-composer-speed-picker

可独立使用的标准、快速、极速响应档位；Chat 页面默认把它放在模型菜单顶部。

可独立使用的标准、快速、极速响应档位；Chat 页面默认把它放在模型菜单顶部。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatComposerSpeedPicker } from "@selfui/application";
```

#### Usage

```tsx
<ChatComposerSpeedPicker speeds={speeds} value={speed} onValueChange={setSpeed} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `speeds` | `readonly ChatComposerSpeedChoice[]` | - | Yes | 宿主给出的档位、说明和禁用状态。 |
| `value` | `string` | - | Yes | 当前受控速度。 |
| `onValueChange` | `(value: string) => void` | - | Yes | 只更新设置，不提交草稿。 |
| `label / disabled` | `string / boolean` | - | No | 可访问名称和附加禁用。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。

### ChatComposer (`chat-composer`)

ID: `chat-composer` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-composer

提供固定两排面板和可在单行与多行间切换的输入框，保留编辑器身份和输入法状态。

提供固定两排面板和可在单行与多行间切换的输入框，保留编辑器身份和输入法状态。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatComposer } from "@selfui/application";
```

#### Usage

```tsx
<ChatComposer layout="panel" aria-label="消息" value={draft} onValueChange={setDraft} onSubmit={send} submitDisabled={busy} trailing={sendButton} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `value / onValueChange` | `string / (value: string) => void` | - | Yes | 草稿由宿主控制。 |
| `onSubmit` | `FormEventHandler<HTMLFormElement>` | - | Yes | 普通 Enter/表单提交回调。 |
| `onBackgroundSubmit` | `() => void` | - | No | 可选；Ctrl/⌘+Enter 直接交给宿主的后台提交动作，不触发表单提交。 |
| `layout` | `"stacked" \| "adaptive" \| "panel"` | - | No | panel 固定上方编辑、下方操作；adaptive 按实际折行、宽度与附件切换单行和展开形态。 |
| `submitDisabled` | `boolean` | - | No | 阻止 Enter 和表单提交，不清除下一条草稿。 |
| `attachments / leading / options / trailing / footer` | `ReactNode` | - | No | 附件在编辑区上方；展开时前置操作在左，选项在右，主操作在最右。 |
| `wideOptions / footerContext` | `ReactNode` | - | No | 窄视图省略的附加选择项和工作上下文。 |
| `queue` | `ReactNode` | - | No | 在表单外组合队列。panel 搭配 ChatMessageQueue 的 dock 形态贴在编辑区上缘。 |
| `before` | `ReactNode` | - | No | 表单上方的命令建议或其他上下文。 |
| `onFilesDrop / onFilesPaste` | `(files: readonly File[]) => void` | - | No | 接收拖放或粘贴的附件；混合粘贴保留文字，文件验证和使用由宿主负责。 |

#### Anatomy

- 可编辑输入区承载草稿。
- 附件、模型和语音等工具保持可达但不抢主操作。
- 发送与停止动作表达当前运行状态。

#### States

| State | Tone | Description |
| --- | --- | --- |
| 空 | `neutral` | 发送不可用或给出清晰提示。 |
| 编辑 | `accent` | 草稿保留，工具入口可访问。 |
| 运行中 | `warning` | 提供停止或排队反馈，锁定冲突动作。 |
| 错误 | `danger` | 错误贴近输入，不清空草稿。 |

#### Recipes

**保持草稿与运行状态分离** — 发送中不清空草稿；只有宿主确认接收后才更新会话记录。

```tsx
<ChatComposer
  value={draft}
  onChange={setDraft}
  busy={sending}
  attachments={attachments}
  onSubmit={async () => {
    await send(draft);
    setDraft("");
  }}
/>
```

#### Accessibility

- 输入区有可访问名称和发送快捷键说明。
- 附件、语音和模型选择按钮不能只靠图标。
- 运行状态通过文本和 live region 表达。

#### Responsive

- 窄屏工具区换行或收起，输入仍保留足够宽度。
- 软键盘出现时发送动作和输入不被遮挡。

#### Tokens

`--line-strong`, `--surface`, `radius.control`, `44px touch target`

#### Native Parity

| Platform | Toolkit | Status | Note |
| --- | --- | --- | --- |
| Web | React DOM | `verified` | ChatComposer 的 TypeScript、Vitest 与生产构建由工作区门禁覆盖。 |
| Windows | WinUI 3 | `verified` | ChatComposer 使用 WinUI 3 原生控件；渲染器 Release 构建与 NuGet pack 通过。 |
| Android | Jetpack Compose | `verified` | ChatComposer 使用 Compose / Material 3；Kotlin、单测、AAR 与 lint 通过。 |
| macOS | SwiftUI | `source-unverified` | ChatComposer 的 SwiftUI 源码已实现；当前 Windows 主机无法执行 Xcode 编译。 |
| iOS | SwiftUI | `source-unverified` | ChatComposer 共享 Swift Package 源码；仍需模拟器、真机与签名验收。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。

#### Related

ChatAttachments (`chat-attachments`), ChatVoiceButton (`chat-voice-button`), ChatComposerRunActions (`chat-composer-run-actions`), ChatPage (`chat-page`)

### ChatComposerMenu (`chat-composer-menu`)

ID: `chat-composer-menu` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-composer-menu

聊天编辑区的轻量菜单，支持纯图标或图标加当前值，优先向上打开。

聊天编辑区的轻量菜单，支持纯图标或图标加当前值，优先向上打开。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatComposerMenu } from "@selfui/application";
```

#### Usage

```tsx
<ChatComposerMenu label="选择环境" icon={<Folder />} summary="本机" items={environmentActions} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | - | Yes | 按钮的可访问名称。 |
| `items` | `readonly ActionMenuItem[]` | - | Yes | 宿主提供菜单选项和动作。 |
| `icon / summary` | `ReactNode` | - | No | 可选图标和当前值；窄输入区优先保留图标。 |
| `tone / showChevron` | `"default" \| "warning" / boolean` | - | No | 可选警示色和下拉箭头；不会更改权限或提交草稿。 |
| `open / onOpenChange` | `boolean / (open: boolean) => void` | - | No | 可选受控开关。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。

### ChatComposerModelPicker (`chat-composer-model-picker`)

ID: `chat-composer-model-picker` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-composer-model-picker

模型触发器保持单行；浮层按本机 Codex App 源码使用 254px 宽度。快速模式位于左上角，悬浮说明使用视口级锚定浮层，上方空间不足时自动翻到按钮下方，不受菜单圆角裁切影响；推理强度使用带蓝色进度的滑块。浮层中央以推理强度为主标题、模型名和箭头为次标题，点击次标题进入独立的模型/最近组合视图，非活动视图不可交互，并以结构化说明显示上下文用量。

模型触发器保持单行；浮层按本机 Codex App 源码使用 254px 宽度。快速模式位于左上角，悬浮说明使用视口级锚定浮层，上方空间不足时自动翻到按钮下方，不受菜单圆角裁切影响；推理强度使用带蓝色进度的滑块。浮层中央以推理强度为主标题、模型名和箭头为次标题，点击次标题进入独立的模型/最近组合视图，非活动视图不可交互，并以结构化说明显示上下文用量。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatComposerModelPicker } from "@selfui/application";
```

#### Usage

```tsx
<ChatComposerModelPicker
  models={models}
  efforts={efforts}
  model={model}
  effort={effort}
  speeds={speeds}
  speed={speed}
  speedLabel={speedLabel}
  presets={recentPresets}
  onModelChange={setModel}
  onEffortChange={setEffort}
/>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `models / efforts` | `readonly ChatComposerChoice[]` | - | Yes | 宿主给定可选模型和推理强度。 |
| `model / effort` | `string` | - | Yes | 当前选中值。 |
| `speeds / speed / speedLabel` | `readonly ChatComposerSpeedChoice[] / string / string` | - | No | 可选速度档位、当前值和摘要；与模型同菜单显示。 |
| `presets / presetLabel` | `readonly ChatComposerModelPreset[] / string` | - | No | 最近使用的模型、强度、速度组合；每项只回调宿主。 |
| `contextUsage` | `{ used: number; limit: number; label?: string }` | - | No | 可选的上下文用量环。数值来自宿主；没有有效统计时不显示。 |
| `onSpeedChange / onModelChange / onEffortChange` | `(value: string) => void` | - | Yes | 只更新选择，不提交草稿。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。

### ChatComposerRunActions (`chat-composer-run-actions`)

ID: `chat-composer-run-actions` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-composer-run-actions

空草稿时由语音或自定义空态动作占用主操作位，有草稿时同一按钮变为发送；运行中切换为停止。

空草稿时由语音或自定义空态动作占用主操作位，有草稿时同一按钮变为发送；运行中切换为停止。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatComposerRunActions } from "@selfui/application";
```

#### Usage

```tsx
<ChatComposer
  trailing={
    <ChatComposerRunActions
      mode={action}
      canSubmit={hasDraft}
      onStop={running ? stop : undefined}
      emptyAction={dictationAction}
    />
  }
/>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `mode` | `"send" \| "queue" \| "steer"` | - | No | 决定提交动作名称；实际提交仍由表单宿主处理。 |
| `canSubmit` | `boolean` | - | Yes | 是否可提交当前草稿。 |
| `voice` | `ChatComposerVoiceAction` | - | No | 可选语音阶段和 start/cancel/stop/retry 意图；空输入、无运行任务时使用同一主按钮启动语音。 |
| `emptyAction` | `ChatComposerEmptyAction` | - | No | 可选听写等非发送动作；没有活动语音时接管空草稿主按钮，有文字后自动让位给发送。 |
| `onStop` | `() => void` | - | No | 仅有可中断的运行时提供。停止不会提交表单。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。
- `voice` 与 `emptyAction` 不应同时承担空态主操作；活动语音优先。独立 `ChatComposerDictationButton` 仍可公开使用，但 Lab 输入区不再额外渲染。

### ChatMessageQueue (`chat-message-queue`)

ID: `chat-message-queue` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-message-queue

可预览、编辑、删除、引导、重试及继续发送的受控消息队列。

可预览、编辑、删除、引导、重试及继续发送的受控消息队列。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatMessageQueue } from "@selfui/application";
```

#### Usage

```tsx
<ChatMessageQueue items={pending} paused={paused} onResume={resume} onEdit={edit} onRemove={remove} onSteer={steer} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `items` | `readonly ChatQueuedMessage[]` | - | Yes | 消息文本、附件和发送状态；previewAttachment 可为 dock 行提供缩略图。 |
| `layout` | `"inline" \| "dock"` | - | No | dock 展示直接删除和紧凑行布局；可放在 ChatComposer.queue。 |
| `paused / onResume` | `boolean / () => void` | - | No | 宿主管理中断和恢复；界面不会自动出队。 |
| `onEdit / onRemove / onSteer / onRetry` | `callbacks` | - | No | 只展示宿主已接入的队列动作。 |
| `onEditingChange` | `(id: string \| null) => void` | - | No | 用稳定回调暂停正在编辑的条目，关闭编辑器后释放。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。

### ChatInlineMessageEdit (`chat-inline-message-edit`)

ID: `chat-inline-message-edit` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-inline-message-edit

用户消息原地编辑，不覆盖主输入框草稿。

用户消息原地编辑，不覆盖主输入框草稿。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatInlineMessageEdit } from "@selfui/application";
```

#### Usage

```tsx
<ChatInlineMessageEdit initialValue={original} onCancel={cancelEdit} onSubmit={replaceMessage} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `initialValue` | `string` | - | Yes | 待编辑消息的原始文本；用消息 ID 作为 React key。 |
| `onCancel / onSubmit` | `() => void / (text: string) => void` | - | Yes | 取消或确认修改；宿主管理历史、冲突和重新执行。 |
| `allowEmpty / confirmLabel / children` | `boolean / string / ReactNode` | - | No | 可允许只保留附件的消息、设置确认文案和显示关联内容。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。

### ChatLanding (`chat-landing`)

ID: `chat-landing` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-landing

在第一条消息之前显示欢迎文案和居中输入框。

在第一条消息之前显示欢迎文案和居中输入框。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatLanding } from "@selfui/application";
```

#### Usage

```tsx
<ChatLanding title="接下来要做什么？">{composer}</ChatLanding>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `title / description` | `string / ReactNode` | - | Yes | 欢迎标题和可选说明。 |
| `children` | `ReactNode` | - | Yes | 输入框及项目、执行位置等上下文。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。

### ChatMessageActions (`chat-message-actions`)

ID: `chat-message-actions` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-message-actions

回复操作的可访问分组与公共触点样式。

回复操作的可访问分组与公共触点样式。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatMessageActions } from "@selfui/application";
```

#### Usage

```tsx
<ChatMessageActions>{copyButton}{feedbackButtons}</ChatMessageActions>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `children` | `ReactNode` | - | Yes | 复制、反馈、重试等明确回调的操作。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。

### ChatArtifactPanel (`chat-artifact-panel`)

ID: `chat-artifact-panel` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-artifact-panel

聊天产物和预览的独立展示面板。

聊天产物和预览的独立展示面板。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatArtifactPanel } from "@selfui/application";
```

#### Usage

```tsx
<ChatArtifactPanel aria-label="产物">{artifact}</ChatArtifactPanel>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `children` | `ReactNode` | - | Yes | 宿主提供的产物、代码或预览。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。

### SandboxPreview (`sandbox-preview`)

ID: `sandbox-preview` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/sandbox-preview

具有 opaque-origin 和默认禁用脚本的受限预览。

具有 opaque-origin 和默认禁用脚本的受限预览。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { SandboxPreview } from "@selfui/application";
```

#### Usage

```tsx
<SandboxPreview title="静态预览" srcDoc={cspBoundDocument} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `srcDoc / title` | `string` | - | Yes | 宿主提供 CSP 约束后的页面与可访问标题。 |
| `executable` | `boolean` | - | No | 默认 false；脚本须有宿主显式同意与安全策略。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。
- 不得添加 allow-same-origin；CSP 和内容验证仍由宿主负责。

### ChatSessionNavigation (`chat-session-navigation`)

ID: `chat-session-navigation` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-session-navigation

受控的紧凑会话分组、当前项和新建动作。

受控的紧凑会话分组、当前项和新建动作。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatSessionNavigation } from "@selfui/application";
```

#### Usage

```tsx
<ChatSessionNavigation groups={groups} onSelect={selectSession} onCreate={createSession} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `items / groups` | `readonly ChatSessionItem[] / ChatSessionGroup[]` | - | No | 二选一。分组可承载优先事项、项目、右侧动作、空状态和折叠状态；条目支持 description、context、current、unread、leading 和 trailing。 |
| `onSelect` | `(id: string) => void` | - | Yes | 选择会话。 |
| `onCreate / createLabel` | `() => void / string` | - | No | 可选创建入口及文本，不持久化会话。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。

### ChatHistorySidebar (`chat-history-sidebar`)

ID: `chat-history-sidebar` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-history-sidebar

参考桌面编码应用的固定历史侧栏，以置顶和项目分组呈现紧凑会话列表。

参考桌面编码应用的固定历史侧栏，以置顶和项目分组呈现紧凑会话列表。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatHistorySidebar } from "@selfui/application";
```

#### Usage

```tsx
<ChatHistorySidebar groups={groups} onSelect={selectSession} onCreate={createSession} createLabel="新聊天" />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `items / groups` | `readonly ChatSessionItem[] / ChatSessionGroup[]` | - | No | 二选一。groups 用于优先事项、置顶、项目和自定义会话分区，并支持子分组、折叠、折叠状态摘要及区内操作。 |
| `onSelect` | `(id: string) => void` | - | Yes | 选择会话。 |
| `onCreate / createLabel` | `() => void / string` | - | No | 紧凑的新建对话入口。 |
| `title / brand / footer` | `string / ReactNode / ReactNode` | - | No | 无障碍标题、顶部品牌位和可选底部内容。 |
| `brandMenu` | `{ label: string; items: readonly ActionMenuItem[] }` | - | No | 宿主提供可切换的视图时，把纯文字或非交互品牌节点作为菜单触发内容。 |
| `headerActions / toolbar` | `ReactNode / ReactNode` | - | No | 顶部活动视图、搜索与关闭动作，以及可选工具栏。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。
- 作为 ChatPage.sidebar 使用；窄屏复用同一分组数据打开左侧抽屉，搜索由宿主提供为独立命令面板。
- 组件只呈现宿主提供的标题、摘要、上下文、未读状态和回调，不读取本机会话。

### ChatActivityViewButton (`chat-activity-view-button`)

ID: `chat-activity-view-button` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-activity-view-button

用铃铛打开侧栏活动视图；待处理状态可独立于选中状态提示。

用铃铛打开侧栏活动视图；待处理状态可独立于选中状态提示。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatActivityViewButton } from "@selfui/application";
```

#### Usage

```tsx
<ChatActivityViewButton active={showActivity} needsAttention={hasUnread} onActiveChange={setShowActivity} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `active` | `boolean` | - | Yes | 当前是否显示活动视图。 |
| `needsAttention` | `boolean` | - | No | 显示提示点与无障碍状态；不请求系统通知权限。 |
| `onActiveChange` | `(active: boolean) => void` | - | Yes | 由宿主切换视图。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。

### ChatConversationSidebar (`chat-conversation-sidebar`)

ID: `chat-conversation-sidebar` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-conversation-sidebar

共享一份数据的活动、分组会话和搜索侧栏。项目/连接视图保留分组；列表和活动视图按本地自然日拆分「今天」「昨天」及实际星期名，侧栏使用 46px 标题、30px 行高、10px 行圆角与 13px 标签。

共享一份数据的活动、分组会话和搜索侧栏。项目/连接视图保留分组；列表和活动视图按本地自然日拆分「今天」「昨天」及实际星期名，侧栏使用 46px 标题、30px 行高、10px 行圆角与 13px 标签。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatConversationSidebar } from "@selfui/application";
```

#### Usage

```tsx
const actions = useChatConversationActions({ conversations, projects, commands });
<ChatConversationSidebar
  conversations={conversations} projects={projects} actions={actions} currentId={activeId}
  preferences={preferences} onPreferencesChange={setPreferences}
  onSelect={select} onCreate={create} searchOpen={searchOpen} onSearchOpenChange={setSearchOpen}
/>
{actions.dialogs}
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `conversations / projects / currentId` | `ChatConversation[] / ChatConversationProject[] / string` | - | Yes | 按稳定 ID 识别聊天、项目和当前会话。 |
| `actions` | `ChatConversationActions` | - | Yes | 与标题栏共享可选命令、归档/恢复、复制、重命名和删除确认弹层。 |
| `viewSwitcherLabel` | `string` | - | No | 启用公共的项目/列表切换入口；自定义 brandMenu 优先。 |
| `preferences / onPreferencesChange` | `ChatHistoryPreferences / (next) => void` | - | Yes | 受控活动视图、分组、排序和折叠状态。 |
| `onSelect / onCreate / onCreateTemporary / onAddProject` | `callbacks` | - | No | 选择、普通新建、临时新建，以及进入宿主的项目添加流程。 |
| `searchOpen / onSearchOpenChange` | `boolean / (open: boolean) => void` | - | Yes | 可连接宿主快捷键，搜索标题、摘要、项目和可选 searchText。 |
| `extraActions` | `(chat) => readonly ActionMenuItem[]` | - | No | 宿主自己的分支、复制、打开窗口等动作。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。
- 普通列表排除 archived；「已归档」独立分组并受 showArchived 偏好控制。公共会话菜单为活跃非临时聊天提供归档，为已归档聊天提供恢复；批量操作按所选会话状态提供归档或恢复。临时聊天使用可访问标签区分且不可归档。
- setArchived、openInNewWindow 仍是可选宿主命令；只有宿主提供 setArchived 时才显示归档与恢复入口。组件不发送请求、不写入存储、不读取本机 Codex 聊天。

### ChatRunNotice (`chat-run-notice`)

ID: `chat-run-notice` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-run-notice

失败、停止和普通说明的独立反馈组件。

失败、停止和普通说明的独立反馈组件。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatRunNotice } from "@selfui/application";
```

#### Usage

```tsx
<ChatRunNotice status="error" action={retryButton}>执行失败，未自动重试。</ChatRunNotice>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `status` | `"info" \| "error" \| "stopped"` | - | No | 决定反馈语义，不补造运行结果。 |
| `children / action` | `ReactNode` | - | No | 说明和可选重试动作。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。

### ChatFileList (`chat-file-list`)

ID: `chat-file-list` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-file-list

文件探索结果和受控选择动作。

文件探索结果和受控选择动作。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatFileList } from "@selfui/application";
```

#### Usage

```tsx
<ChatFileList items={[{ path: "src/example.ts", detail: "已检查" }]} onSelect={openFile} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `items` | `readonly ChatFileItem[]` | - | Yes | 文件路径与可选详情。 |
| `onSelect` | `(path: string) => void` | - | No | 可选文件选择回调；未提供时为只读列表。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。

### useChatVoiceSession (`use-chat-voice-session`)

ID: `use-chat-voice-session` · Kind: `hook` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/tools/use-chat-voice-session

语音聊天公共状态机：开始、取消、结束、重试、重连、设备静音、计时、转写合并和文字回退。

语音聊天公共状态机：开始、取消、结束、重试、重连、设备静音、计时、转写合并和文字回退。 由公共包拥有交互状态与派生逻辑；传输、设备、存储和权限仍由宿主提供。

#### Import

```tsx
import { useChatVoiceSession } from "@selfui/application";
```

#### Usage

```tsx
const voice = useChatVoiceSession({
  transport,
  availability: voiceAvailability,
  initialTranscript,
  autoStopOnUnmount: true,
});
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `transport` | `ChatVoiceTransport \| null` | - | Yes | 宿主适配真实 WebRTC、认证、设备与转写；null 表示当前没有实现。 |
| `availability` | `{ available; code?; message?; resetAt? }` | - | No | 权限、额度、远程项目、不支持和未知不可用状态。 |
| `initialPhase / initialElapsedMs / initialTranscript` | `ChatVoicePhase / number / ChatVoiceTranscriptItem[]` | - | No | 可恢复的宿主状态；不计入持久化运行时。 |
| `autoStopOnUnmount` | `boolean` | - | No | 默认 true；卸载活动会话时调用 transport.stop。 |
| `返回` | `ChatVoiceSessionController` | - | No | phase、transcript、error、busy、elapsedMs、设备状态、动作和 dismiss。 |

#### Notes

- 这是公共能力的唯一文档，应用只组合它，不维护同功能副本。
- 用操作序号隔离过期的异步回调；重连保留转写，显式重试才清空旧转写。连接、结束和错误以 adapter 事件为准。

### useChatDictation (`use-chat-dictation`)

ID: `use-chat-dictation` · Kind: `hook` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/tools/use-chat-dictation

输入听写公共状态机：开始、监听、停止、忙碌、错误和部分/最终转写回调。

输入听写公共状态机：开始、监听、停止、忙碌、错误和部分/最终转写回调。 由公共包拥有交互状态与派生逻辑；传输、设备、存储和权限仍由宿主提供。

#### Import

```tsx
import { useChatDictation } from "@selfui/application";
```

#### Usage

```tsx
const dictation = useChatDictation({
  transport,
  unavailable: voice.phase !== "idle",
  onTranscript: (text, { final }) => appendDraft(text, final),
});
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `transport` | `ChatDictationTransport \| null` | - | Yes | 宿主适配麦克风、权限和语音识别。 |
| `onTranscript` | `(text: string, options: { final: boolean }) => void` | - | No | 部分与最终文字交给宿主决定如何写入草稿。 |
| `unavailable` | `boolean` | - | No | 宿主附加的互斥条件，例如语音通话中。 |
| `返回` | `{ phase; error; available; listening; busy; start; stop; toggle }` | - | No | 受控听写控制器。 |

#### Notes

- 这是公共能力的唯一文档，应用只组合它，不维护同功能副本。

### useChatComposerSuggestions (`use-chat-composer-suggestions`)

ID: `use-chat-composer-suggestions` · Kind: `hook` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/tools/use-chat-composer-suggestions

输入框统一的 / 命令与 @ 文件、文件夹、Skill、App 提及触发器，负责过滤、键盘导航、插入和关闭。

输入框统一的 / 命令与 @ 文件、文件夹、Skill、App 提及触发器，负责过滤、键盘导航、插入和关闭。 由公共包拥有交互状态与派生逻辑；传输、设备、存储和权限仍由宿主提供。

#### Import

```tsx
import { useChatComposerSuggestions } from "@selfui/application";
```

#### Usage

```tsx
const suggestions = useChatComposerSuggestions({
  value: draft,
  onValueChange: setDraft,
  editorRef,
  commands,
  mentions,
});
<ChatComposer {...suggestions.editorProps} before={suggestions.picker} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `value / onValueChange` | `string / (value: string) => void` | - | Yes | 受控草稿。 |
| `editorRef` | `RefObject<HTMLTextAreaElement \| null>` | - | No | 用于光标位置、focus 和插入后 selection 恢复。 |
| `commands / mentions` | `ChatComposerCommand[] / ChatComposerMention[]` | - | No | 宿主提供命令与上下文候选。 |
| `onMentionSelect` | `(mention) => void` | - | No | 宿主可记录上下文引用；插入文本已完成。 |
| `maxResults` | `number` | - | No | 默认 10。 |
| `返回` | `{ open; kind; index; picker; reset; editorProps }` | - | No | editorProps 必须传给 ChatComposer/textarea，picker 放在 before。 |

#### Notes

- 这是公共能力的唯一文档，应用只组合它，不维护同功能副本。
- 方向键循环、Enter/Tab 选择、Escape 关闭，并遵守 IME composing 状态；选中命令或提及不会自动提交表单。

### formatChatVoiceDuration (`format-chat-voice-duration`)

ID: `format-chat-voice-duration` · Kind: `utility` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/tools/format-chat-voice-duration

把语音通话毫秒数格式化为 m:ss 或 h:mm:ss。

把语音通话毫秒数格式化为 m:ss 或 h:mm:ss。 由公共包拥有交互状态与派生逻辑；传输、设备、存储和权限仍由宿主提供。

#### Import

```tsx
import { formatChatVoiceDuration } from "@selfui/application";
```

#### Usage

```tsx
const label = formatChatVoiceDuration(voice.elapsedMs);
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `durationMs` | `number` | - | Yes | 非有限值不会由本函数隐式修正；负数按 0 处理。 |

#### Notes

- 这是公共能力的唯一文档，应用只组合它，不维护同功能副本。
- 纯函数，无时钟、无本地化副作用，供语音页和自定义宿主控制共用。

### formatChatTaskDuration (`format-chat-task-duration`)

ID: `format-chat-task-duration` · Kind: `utility` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/tools/format-chat-task-duration

把任务毫秒数格式化为中文小时、分钟和秒，不含状态前缀。

把任务毫秒数格式化为中文小时、分钟和秒，不含状态前缀。 由公共包拥有交互状态与派生逻辑；传输、设备、存储和权限仍由宿主提供。

#### Import

```tsx
import { formatChatTaskDuration } from "@selfui/application";
```

#### Usage

```tsx
const label = `用时 ${formatChatTaskDuration(task.elapsedMs)}`;
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `durationMs` | `number` | - | Yes | 非有限值按 0 处理；负数按 0 处理。 |

#### Notes

- 这是公共能力的唯一文档，应用只组合它，不维护同功能副本。
- 纯函数；ChatTaskRun 使用同一格式化结果，宿主可复用于状态栏或导出。

### ChatFloatingDock (`chat-floating-dock`)

ID: `chat-floating-dock` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-floating-dock

参考 Codex App 小窗的三态悬浮对话容器：底部单行输入胶囊（pill）→ 顶部标题与预览条（peek）→ 原地向上展开完整对话卡片（expanded），保留全部 ChatTaskRun / ChatToolCall 细节，不加整页遮罩。

参考 Codex App 小窗的三态悬浮对话容器：底部单行输入胶囊（pill）→ 顶部标题与预览条（peek）→ 原地向上展开完整对话卡片（expanded），保留全部 ChatTaskRun / ChatToolCall 细节，不加整页遮罩。 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。

#### Import

```tsx
import { ChatFloatingDock } from "@selfui/application";
```

#### Usage

```tsx
<ChatFloatingDock
  mode={mode}
  onModeChange={setMode}
  placement="overlay"
  title="检查桌面状态"
  status="running"
  statusLabel="执行中"
  peekContent={<span>正在分析画面...</span>}
  composer={<ChatComposer layout="panel" value={draft} onValueChange={setDraft} onSubmit={submit} />}
>
  <ChatThread>{turns}</ChatThread>
</ChatFloatingDock>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `mode / defaultMode / onModeChange` | `"pill" \| "peek" \| "expanded"` | - | No | 受控或非受控三态切换：单行胶囊、预览条、向上展开对话卡片。 |
| `collapseTo` | `"pill" \| "peek"` | - | No | 从展开态收起时回退的目标形态；存在 title 或 peekContent 时默认 peek。 |
| `placement` | `"overlay" \| "inline"` | - | No | overlay 固定于相对定位舞台底部居中；inline 按常规文档流排列。 |
| `title / subtitle` | `ReactNode` | - | No | 顶部可点击标题与辅助信息；点击在 peek 与 expanded 之间切换。 |
| `status / statusLabel` | `"idle" \| "running" \| "complete" \| "error" / string` | - | No | 头部右侧状态指示（running 使用 Spinner，complete/error 使用状态点）。 |
| `headerActions` | `ReactNode` | - | No | 头部右侧最小化按钮前的附加操作插槽。 |
| `peekContent` | `ReactNode` | - | No | peek 状态下展示在输入框上方的紧凑预览内容。 |
| `banner` | `ReactNode` | - | No | expanded 状态下固定在对话正文与输入框之间的审批或提示横幅。 |
| `children` | `ReactNode` | - | No | expanded 状态下渲染的可滚动对话正文（例如包含完整步骤细节的 ChatThread）。 |
| `composer` | `ReactNode` | - | Yes | 三态共享的底部输入区插槽，嵌套时自动去重阴影并采用同心圆角。 |
| `expandLabel / collapseLabel / minimizeLabel` | `string` | - | No | 展开、收起与最小化按钮的无障碍标签。 |

#### Notes

- 这是公共组件的唯一文档，应用只引用此条目，不维护副本。
- expanded 态下按 Escape（且焦点不在 menu/listbox/dialog 内）自动收起到 collapseTo。

### ChatActivityIcon (`chat-activity-icon`)

ID: `chat-activity-icon` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-activity-icon

标识对话活动的类型和运行状态。

标识对话活动的类型和运行状态。

#### Import

```tsx
import { ChatActivityIcon } from "@selfui/application";
```

#### Usage

```tsx
<ChatActivityIcon kind="tool" active />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `active` | `boolean` | - | No | 标识对话活动的类型和运行状态。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### ChatComposerPlanButton (`chat-composer-plan-button`)

ID: `chat-composer-plan-button` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-composer-plan-button

为输入区切换计划模式。

为输入区切换计划模式。

#### Import

```tsx
import { ChatComposerPlanButton } from "@selfui/application";
```

#### Usage

```tsx
<ChatComposerPlanButton active={plan} onActiveChange={setPlan} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `onActiveChange` | `(active: boolean) => void` | - | No | 为输入区切换计划模式。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### ChatComposerReferences (`chat-composer-references`)

ID: `chat-composer-references` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-composer-references

展示草稿附带的引用并逐项移除。

展示草稿附带的引用并逐项移除。

#### Import

```tsx
import { ChatComposerReferences } from "@selfui/application";
```

#### Usage

```tsx
<ChatComposerReferences items={refs} onRemove={remove} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `items` | `ChatComposerReference[]` | - | No | 展示草稿附带的引用并逐项移除。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### ChatMarkdown (`chat-markdown`)

ID: `chat-markdown` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-markdown

原生排版 Markdown 回复、表格、任务清单与代码，不加载远程图片。

原生排版 Markdown 回复、表格、任务清单与代码，不加载远程图片。

#### Import

```tsx
import { ChatMarkdown } from "@selfui/application";
```

#### Usage

```tsx
<ChatMarkdown text={reply} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `text` | `string` | - | No | 原生排版 Markdown 回复、表格、任务清单与代码，不加载远程图片。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### ChatPageNotice (`chat-page-notice`)

ID: `chat-page-notice` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-page-notice

在会话上下文中提供状态或错误说明。

在会话上下文中提供状态或错误说明。

#### Import

```tsx
import { ChatPageNotice } from "@selfui/application";
```

#### Usage

```tsx
<ChatPageNotice>只使用本地示例。</ChatPageNotice>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `children` | `ReactNode` | - | No | 在会话上下文中提供状态或错误说明。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### ChatRetryButton (`chat-retry-button`)

ID: `chat-retry-button` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-retry-button

请求宿主重试当前回复。

请求宿主重试当前回复。

#### Import

```tsx
import { ChatRetryButton } from "@selfui/application";
```

#### Usage

```tsx
<ChatRetryButton onRetry={retry} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `onRetry` | `() => void` | - | No | 请求宿主重试当前回复。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### ChatSidebarToggle (`chat-sidebar-toggle`)

ID: `chat-sidebar-toggle` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-sidebar-toggle

展开或收起会话导航。

展开或收起会话导航。

#### Import

```tsx
import { ChatSidebarToggle } from "@selfui/application";
```

#### Usage

```tsx
<ChatSidebarToggle sidebarId="sessions" open={open} onToggle={toggle} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `open` | `boolean` | - | No | 展开或收起会话导航。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### ChatTurn (`chat-turn`)

ID: `chat-turn` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-turn

将一轮会话的内容归在同一语义区域。

将一轮会话的内容归在同一语义区域。

#### Import

```tsx
import { ChatTurn } from "@selfui/application";
```

#### Usage

```tsx
<ChatTurn label="演示对话">{reply}</ChatTurn>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | - | No | 将一轮会话的内容归在同一语义区域。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### ChatVoiceStartIcon (`chat-voice-start-icon`)

ID: `chat-voice-start-icon` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/chat-voice-start-icon

展示语音入口图标，不访问麦克风。

展示语音入口图标，不访问麦克风。

#### Import

```tsx
import { ChatVoiceStartIcon } from "@selfui/application";
```

#### Usage

```tsx
<ChatVoiceStartIcon />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `className` | `string` | - | No | 展示语音入口图标，不访问麦克风。 |

#### Notes

- 示例使用本地数据，不连接业务服务。
