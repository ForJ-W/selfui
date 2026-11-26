# 编程聊天应用

应用功能与完整预览：`#/application/ai-agent/chat`；公共组件：`#/public/components/category/chat`。预览默认填满可用宽度，可在功能页内切换桌面、平板和手机，不另开页面。

公共能力必须先独立实现、文档化和验证，功能再引用；目录模型见 [catalog.md](./catalog.md)。`ChatWorkspace` 只是一项公共布局组件，不是整个应用。
画板「模板 → AI-Agent / Chat」也提供完整的内存态示例。

SelfUI Chat 的桌面聊天区参照已核对的桌面应用发布样式：46px 标题栏、48rem 阅读列和紧凑/展开输入布局。手机采用 Mac 上的 390px 参考页：64px 标题栏、16px 正文边距和适合触控的双行输入工具区；这不是官方移动端界面。两份参考都只用于对照，不嵌入页面、不拷贝应用产物。

## 桌面交互对照

交互以本机 Windows Codex App `OpenAI.Codex_26.1120.6357.0_x64__2p2nqsd0c76g0`、renderer `26.1120.50957` 的安装包界面资源及快捷键声明为参考。复刻范围是左侧会话导航、中央会话与语音页面；公共组件不绑定 Codex 应用或其数据。2026-11-25 再次核对聊天列表与聊天页：侧栏标题栏为 46px，会话行高 30px、圆角 10px、文字 13px，聊天区阅读列保持 48rem；最近聊天按本地自然日拆分为「今天」「昨天」和实际星期名，没有日期时归入「更早」。

| 区域       | SelfUI / Lab 的可操作流程                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 会话侧栏   | 活动与优先事项、置顶、定时任务状态、按自然日显示最近聊天；普通视图可按项目、连接或单列表组织，列表模式每天独立成组，日期标题依次使用「今天」「昨天」和实际星期名。支持排序、手动拖动/上移/下移、折叠项目分组和显示更多。                                                                                                                                                                                                                                                                                                                                                                                              |
| 会话管理   | 行右键或 `…` 打开菜单。可重命名、置顶、标记已读/未读、移至项目、归档与批量选择；永久删除须单独确认。活跃非临时会话可归档，已归档会话可恢复；归档项在独立「已归档」分组显示，Lab 默认提供一个可恢复的归档样例；也可在新窗口打开；侧栏选项可新建临时聊天。                                                                                                                                                                                                                                                                                                                     |
| 打开与查找 | 新会话先进入空白输入页，可选项目、执行位置；首次发送后才写入列表。侧栏搜索按钮或 `Ctrl/⌘+K` 搜索全部聊天；标题栏放大镜或 `Ctrl/⌘+F` 在当前已展开的记录内查找并跳到命中位置。侧栏也可收起，窄屏使用同一份数据的抽屉。                                                                                                                                                                                                                                                                                                                                                                                                            |
| 编辑与回复 | 草稿、附件、历史、队列和运行状态按会话隔离；后台运行不随切换暂停。行内编辑不会覆盖输入框草稿，重发旧消息会在确认后替换后续记录。可分支聊天或从某条回复分支、复制消息和导出 Markdown。                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| 输入与运行 | 粘贴、拖放或从 `+` 菜单选择照片和文件；移动端菜单首位提供“拍照”，桌面端不显示；附件菜单按内容收窄，其中“会话”子菜单使用 Codex App 同形会话气泡图标列出其他未归档会话，选择后留在当前会话并把目标作为可见引用加入输入框，不执行跳转；模型、推理强度、最近模型组合、计划模式、执行位置及权限选择。模型触发器只占一行，浮层按本机 Codex App 源码固定为 254px；快速模式位于左上角，悬浮说明使用视口级锚定浮层，上方空间不足时自动翻到按钮下方，不受菜单圆角裁切影响；推理强度使用带蓝色进度的滑块。浮层中央以推理强度为主标题、模型名和箭头为次标题，点击次标题进入不带额外返回栏的模型列表，非活动视图使用 `inert`。`Standard / Fast / Ultrafast` 速度不再占用独立工具栏按钮。`@` 可查找文件、文件夹、Skill 和 App，`/plan`、`/status`、`/rename` 等命令与普通发送分离；`Ctrl/⌘+Enter` 交给宿主后台提交，普通 Enter 仍走表单。可在运行中排队或向当前回复发送引导，排队消息可预览、编辑或删除。 |
| 语音与听写 | 公共语音页覆盖连接、实时转写、重连、麦克风/扬声器静音、计时、结束、权限/额度/远程项目不可用、错误重试和文字回退。输入区不另放语音或听写按钮：公共 `ChatComposerRunActions` 仍可由宿主用 `voice` 或 `emptyAction` 占用主操作位，但 Lab 输入区不再挂载听写 hook、独立麦克风或 `emptyAction`，空草稿时显示禁用的发送按钮。真实音频、认证、转写和额度仍由宿主 adapter 提供。                                                                                                                                                                                                                                                        |

聊天操作菜单（标题栏、侧栏、回复及队列）采用独立的紧凑样式：桌面菜单最小宽度 140px、行高 28px、图标 14px，主菜单和通过 Portal 挂载的复制/项目子菜单保持一致。较长名称按内容扩展至 280px，受视口和可用高度限制；窄屏和粗指针设备保留 44px 触控行高。不修改通用 `ActionMenu` 的默认尺寸，模型与权限等专用选择器保持原布局。

`ChatConversationSidebar` 和标题栏可共享 `useChatConversationActions`。宿主把操作绑定到 `ChatConversationCommands`、传入最新会话和偏好；缺少宿主回调的变更不会出现。异步命令失败必须拒绝 Promise，组件保留入口显示错误。渲染 `actions.dialogs` 一次，独立菜单可复用 `actions.itemsFor(chat)`。「项目」「最近」独立折叠；用 `preferences.collapsedSections` 保存折叠状态，区内选项承载组织方式与排序。公共会话菜单为活跃非临时聊天提供「归档聊天」，为已归档聊天提供「恢复聊天」；多选菜单按所选会话的归档状态提供对应操作。操作反馈与多选只在需要时出现在工具栏，不占据侧栏底部。可选 `brandMenu` 接入宿主自己的视图切换。`ChatMessageQueue` 由宿主存储和分派；`onEditingChange` 通知宿主保留编辑中的队首，停止与引导不会自动执行其他项。`useChatComposerSuggestions(value, options)` 返回 `editorProps`（传给 `ChatComposer`）和 `picker`（放在 `before`），统一处理 `/` 命令与 `@` 文件、文件夹、Skill、App 提及，不要让选中项同时提交表单。`useChatVoiceSession` / `useChatDictation` 持有语音与听写状态机；`ChatVoiceSession`、`ChatVoiceButton`、`ChatVoiceControls` 和 `ChatVoiceWaveform` 只组合同一控制器；`ChatComposerDictationButton` 仍可作为独立公共控件使用，但 Lab 的输入区不再额外渲染它。`ChatComposerRunActions.voice` 和 `emptyAction` 共用发送按钮位置，有可提交文字时才让位给发送，避免出现并排的独立麦克风与发送按钮。

完整 Lab 内嵌预览使用浏览器 IndexedDB，仅保存本站点示例的文字、草稿、会话记录、队列和侧栏偏好，不导入本机 Codex 历史，也不上传或保存用户文件的字节。刷新后用户附件仅保留名称/详情，未结束的本地回放按中断恢复，排队消息不会自动发送；实例间检测到旧快照时不会覆盖已有记录。归档状态和归档时间随快照恢复；临时聊天仍使用同一预览会话结构，但公共侧栏将它标记为「临时」。下线的 `new-api` 样例会话不再显示，用户创建的会话和用户补充的消息、附件与草稿不受影响。显式场景和画板模板使用内存态。模型推理、工具执行、文件授权、真实工作树、SSH/云端交接、定时调度、原生窗口/IDE 集成均需宿主另行接入，当前 Lab 不执行这些动作。

## UI 归属

Lab 的实际 Chat 页只组合 `@selfui/application` 与 `@selfui/core`，不维护聊天专属样式或原生控件。公共包负责标题栏、侧栏切换与焦点、Ctrl/⌘ 快捷键、审阅选择、消息编辑和反馈、附件选择/拖放/粘贴、输入区选择器、菜单及项目弹窗。行内编辑态对齐 Codex App：灰底大圆角卡片包含编辑区和卡片内取消/发送。聊天行的三个点继承行表面，不单独绘制底色；菜单和键盘焦点仍可用。常规回复只显示复制与更多菜单，赞踩和重试保留为宿主显式启用能力。回复操作与本地 `H:mm` 时间共用一条页脚：只有最新回复常显，历史回复在悬浮、键盘聚焦或其菜单打开时显示；触屏环境保持常显，避免缺少 hover 能力。操作行通过透明度切换并保留占位，避免内容跳动。

`useChatWorkspaceControls` 返回 `pageProps`、`sidebarProps`、`sidebarToggle`、`find`、`reviewProps` 和 `composerRef`，分别连接布局、侧栏、标题栏、聊天记录、审阅与输入焦点。用 `reset()` 在切换会话时清理临时视图。`useChatConversationActions` 可选接收宿主的 `fork`、`canFork` 和 Markdown 文本提供方；公共层拥有菜单、剪贴板交互和反馈。`useChatAttachmentPicker` 负责浏览器选择动作，`ChatComposer.onFilesPaste/onFilesDrop` 与 `ChatWorkspace.onFilesDrop` 交付文件；`useChatAttachmentImages` 只管理传入的本地缩略图引用。宿主仍决定文件校验、上传、数据持久化、会话操作的权限和实际命令执行。

`npm run check:boundaries` 现在审计全部 `src/applications/**`：每个 JSX 模块必须引用运行时 `@selfui/*` 能力，并阻止私有样式、原生控件、本地剪贴板/预览实现以及相对或深层 package 源码路径回流。仅 `FeaturePreviewDocument`、其样式和 Chat 回放控制条作为精确的 Lab 测试壳排除；Lab 外层的设备、回放状态、示例数据、iframe 协议和存储不属于 Chat 公共交互。

## 样式对照

- 输入区：按本机 Windows 版的独立底板重做；浅色使用白底和细边线/阴影，agent 深色使用 `#282828`。宽视图短草稿可单行，换行或带附件时把编辑区移到工具行上方；附件在草稿上方，添加/权限在左，模型/推理与发送在右。新会话可在输入区下方提供项目和执行位置，现有会话不重复显示新建选项。
- 活动入口：使用铃铛和独立的待处理提示点，不是系统通知开关。未读、等待用户处理或失败时显示提示点；单纯运行仍在活动列表里，但不会点亮铃铛。选中状态只表示当前正在看活动视图。
- 工具行布局：`ChatTaskRun` 的用时折叠头不插入转圈。`ChatExecutionGroup` 用左侧连线串起子步骤。每行开头只有一个 16px 工具图标，与中文标签或等宽命令的 **22px 首行** 居中对齐；换行不改变图标位置，状态标记在标签之后。桌面工具行最小高度 22px，窄屏嵌套工具行 28px、任务折叠头 44px。Shell 卡片使用 8px 圆角、13px 等宽输出，短输出没有边缘遮罩。退出状态与最后一行输出同排靠右，不另设底部状态栏；输出、复制和状态分别占列，长行仍可独立滚动，不被控件遮挡。
- 思考等待：`ChatThinking` 独立显示浅灰色“正在思考”，不带工具图标、用时、任务折叠头或虚构推理。仅在允许动态效果时为文字提供轻微扫光，减少动态、强制颜色、根节点关闭动效或暂停时保持静态可读；暂停显示“已暂停思考”。宿主在工具开始、回复到达、失败或停止时移除此状态，思考阶段停止准确提示“尚未生成回复”，不补出工具或成功结果；组件本身不管理计时器或模型请求。
- 执行动效：参照本机 Codex 的运行态，本机参考的命令动效会在 `>_` 与输出线间切换；SelfUI 保留始终可辨的终端提示符，只让光标和右侧输出线变化，避免误看成文档。读取使用书本，运行时翻页；编辑使用纸张与笔，只让笔尖和新笔画运动；通用工具/混合执行组使用扳手，不再由图层图标覆盖。完成或停止后保留对应静态图形。搜索时放大镜轻移。Shell 的命令、输出复制各自按区域悬停/聚焦显示，不因悬停整张卡片而同时出现；粗指针保留直接操作入口。当前工具摘要和展开的命令有文字扫光；收起执行组后由组摘要提示进度，不让已完成步骤跟着动。暂停回放会冻结动效；系统减少动态、强制颜色或根节点 `data-motion="off"` 下直接显示静态文字和图标。折叠保留 DOM，但隐藏内容立即 `inert` / `aria-hidden`。
- 桌面回复正文：以本机 Windows Codex `26.1120.6357.0` 的 Markdown 展示为对照。14px 正文、1.625 行高；一级标题是正文的 1.5 倍，二、三级是 1.25 / 1.125 倍。分级列表标记、行内代码底色与跨行圆角、引用竖线、分隔线和表头分隔均在 agent 正文内生效。首尾不额外撑开活动区。沿用 SelfUI 字体与主题，手机仍用 15px / 1.85 的触屏排版。
- 流式输出：Lab 只把已收到的文字送入公共组件，不把“正在生成回复…”当成正文。新增中英文词段以约 700ms 的透明度渐入，突发片段只做短暂错峰，不逐字排队。代码与操作控件不闪动；减少动态效果或根节点 `data-motion="off"` 时直接显示。
- 代码块：桌面单行 48px、窄容器单行 44px（含边框）；`snippet` 明确排除 `panel` 的手机换行工具栏规则，语言标签和复制保持同一行。普通 `panel` 继续保留原有工具栏布局。窄容器默认只显示主要复制操作，不隐式增加下载。
- 工具详情使用结构化探索步骤、Shell 记录、文件差异、参数/响应卡，而不是把所有详情放进通用代码块。Shell 标题保留工作目录；工具状态选择器限定到所属行，外层运行不能把已完成/嵌套行也改成运行外观。摘要和耗时分别作为按钮名称与无障碍描述，计时更新不改变操作名称。样例状态和文案属于 Lab；组件不会调用外部工具。
- 任务执行参照 2026-11-25 核对的 Codex App `OpenAI.Codex_26.1120.6357.0_x64__2p2nqsd0c76g0` / renderer `26.1120.50957`：顶部是中文用时折叠头，内部按读取文件、运行命令、编辑和验证分别建组，工具行保持紧凑，Shell 输出仅在展开命令行时出现。`ChatPlan` 仍是可单独组合的计划组件，但不再作为回放任务的默认大面积面板。SelfUI 只接收宿主状态，不执行任务。追问建议采用回复后的独立建议区，点击只回调宿主或填入草稿，不自动提交。

## 模块边界

- `packages/application/src/chat.tsx`：既有聊天布局、消息、安全文本/代码内容与输入框。新增能力均为可选参数；不传 `appearance` / `layout` 时保留既有调用与外观。
- `packages/application/src/chat-agent.css`、`chat-composer.css`：局部 agent 主题与独立的编辑底板、工具区和自适应布局，不修改宿主根主题。
- `packages/application/src/chat-composer-controls.tsx`：公共输入工具菜单、附件来源、速度档位和模型/推理/最近组合选择器；复用 `@selfui/core` 的 `ActionMenu` 自定义内容、单选组、结构化说明/尾部信息、文字触发器和定位。模型菜单左上角循环速度档，推理强度使用带无障碍数值文本的原生滑块。
- `packages/application/src/chat-activity-view-button.tsx`：受控活动入口和待处理提示点；高阶侧栏从会话状态计算提示，应用不需要重画图标。
- `packages/application/src/chat-activity.tsx`、`chat-activity.css`：公共过程/工具折叠、执行计划、只读终端、差异、批准、回复操作及跟随阅读位置的聊天记录。`chat-tool-motion.css` 管理工具动效，`chat-command-transcript.tsx` 处理终端增量文本和滚动跟随。
- `packages/application/src/chat-attachments.tsx`、`chat-attachments.css`：独立公共附件条与受控图片预览；图片横排无可见文件名，普通文件保留名称，资源 URL 由宿主管理。
- `packages/application/src/chat-parts.tsx`、`chat-parts.css`：独立的富回复容器、追问建议、会话导航、运行反馈和文件列表。
- `packages/application/src/chat-conversation-sidebar.tsx`、`chat-conversation-actions.tsx`：可复用的侧栏、搜索、排序及共用会话操作；不包含存储或权限运行时。
- `packages/application/src/chat-composer-interaction.tsx`、`chat-transcript-find.tsx`：受控队列、行内编辑、提交状态和当前记录搜索。
- `packages/application/src/chat-composer-suggestions.tsx`：`/` 命令与 `@` 文件/文件夹/Skill/App 的统一过滤、键盘导航、插入和焦点恢复。
- `packages/application/src/chat-voice.tsx`、`chat-voice.css`：语音页、语音控件、波形、听写按钮、语音/听写状态机，以及设备/传输 adapter 类型；不采集音频、不连接服务。
- `packages/application/src/chat-markdown.tsx`：可选安全 Markdown/GFM 解析，共用 `.sf-chat-prose` 与 SelfUI snippet 代码块；宿主通过 `ChatContent format="markdown"` 或 `ChatMarkdown` 选择。
- `packages/application/src/chat-streaming-text.tsx`：按累计原文的追加范围装饰可见词段，不改变 Markdown 语义或执行模型代码。挂载时已有的快照、非追加的修订和历史消息直接显示。
- `packages/application/src/chat-tool-details.tsx`：公共探索步骤、工具参数/响应和元信息展示。
- `packages/core/src/index.tsx`：既有 `CodeBlock` 增加独立 `snippet` 变体；通用 `panel` 模式不变。
- `packages/application/src/chat-review.tsx`：变更摘要和文件审阅；差异与源码共用同一份宿主数据，桌面可停靠，窄视口用对话框。
- `packages/application/src/chat-workspace-controls.tsx`、`chat-message-controls.tsx`、`chat-attachment-interaction.tsx`、`chat-project-dialog.tsx`：公共会话视图控制、消息动作、附件交互和项目弹窗。
- `apps/lab/src/applications/ai-agent/chat/ChatExample.tsx`、`ChatDemoTurn.tsx`：组合公共能力，传入草稿、附件元数据、演示状态、动作回调和示例内容。`chat-demo-voice.ts` 只模拟音频传输事件，所有语音/听写页面状态和控件仍来自 `@selfui/application`。
- `apps/lab/src/applications/ai-agent/chat/chat-demo.ts`：仅 Lab 的合成回放时钟；入口状态包括多文件与附件、大量文件、完成、完整过程、思考、命令、工具、流式、失败、批准、停止和丰富内容。大量文件只替换文件清单数据，沿用多文件的已完成展示，不改变回放时钟。完整过程按思考 → 探索 → 第一条命令 → 文件/工具 → 验证命令 → 流式 → 完成推进；单一虚拟毫秒时钟控制阶段、输出与各命令耗时，暂停/变速不会推进隐藏阶段，停止不会补出后续验证或成功码。
- `ChatSampleReply.tsx` / `chat-demo-reply.ts`：Lab 逐步送入同一份 Markdown/GFM 文本，经公共 `ChatMarkdown` 展示。流式、停止、完成和历史消息使用同一解析器与代码块组件，不从纯文本突然切换成另一套排版。Lab 时钟与文本都是合成示例，不是真正的模型流。
- `ChatPreviewControls.tsx` 位于 iframe 外的预览工具栏；`chat-preview-channel.ts` 仅在注册的同源父子预览间传递回放状态和有限控制消息，不传草稿或文件。切换状态、主题、设备和功能标签不重建 iframe；尺寸由全应用共享的预览工具决定。

模型 SDK、SSE/WebSocket 与 WebRTC 协议、音频采集/播放、真实转写、真正的工具执行、OAuth、会话存储、上传、执行批准策略及商业授权全部由宿主负责。组件没有网络或存储运行时。`react-markdown` 和 `remark-gfm` 是 application 的精确版本依赖；没有原始 HTML 执行或远程图片请求。

## 组合方式

```tsx
import {
  ChatPage,
  ChatHeader,
  ChatThread,
  ChatMessage,
  ChatActivity,
  ChatToolCall,
  ChatCommandOutput,
  ChatComposer,
  ChatComposerRunActions,
} from "@selfui/application";
import "@selfui/application/styles.css";

<ChatPage appearance="agent" data-theme="light">
  <ChatHeader title="当前会话" subtitle="project · branch" />
  <ChatThread>
    <ChatMessage speaker="user">请检查输入框</ChatMessage>
    <ChatMessage speaker="assistant">
      <ChatActivity label="执行过程" status={status}>
        <ChatToolCall label="测试" kind="command">
          <ChatCommandOutput
            command="npm test"
            output={output}
            exitCode={exitCode}
          />
        </ChatToolCall>
      </ChatActivity>
    </ChatMessage>
  </ChatThread>
  <ChatComposer
    layout="panel"
    aria-label="消息"
    value={draft}
    onValueChange={setDraft}
    onSubmit={send}
    submitDisabled={busy || !draft.trim()}
    trailing={
      <ChatComposerRunActions canSubmit={!busy && Boolean(draft.trim())} />
    }
  />
</ChatPage>;
```

父容器必须有可用高度。`ChatThread` 默认从末尾展示；`initialPosition="start"` 适用于文档预览。只有读者在末尾时才自动跟随更新；向上滚动会保留位置，并显示「回到最新内容」。不要给不断更新的整段流式文字加 `aria-live`。

接入流式回复时，为每条助手消息保留稳定的 `key`，从空文本开始传入**累计**内容，例如 `<ChatMarkdown key={message.id} text={message.text} streaming={message.receiving} />`。停止、完成或恢复历史时将 `streaming` 设为 `false` 即可；不必等待动效或切换渲染器。若宿主首帧已带正文，那部分作为快照直接显示。

`ChatContent` 默认仍是普通文本/代码。只有明确对助手回复使用 `format="markdown"` 才走共享 Markdown/GFM 渲染；用户消息应保持文本模式。`ChatMarkdown` 可直接展示 `text` 字符串，适合已经由宿主按消息边界存储的回复。渲染器禁用原始 HTML，链接只允许 HTTP(S)、mailto 与相对地址，拒绝控制字符、反斜线、凭据和其它协议；图片只展示替代文本，不会加载远程资源。流式未闭合代码围栏仍以同一渲染器显示。GFM 表格保留原生表格语义；agent 外观按内容分配列宽，窄屏宽表只在独立、可键盘聚焦的横向滚动区域内滚动，不挤压整条消息或固定输入区。

`ChatHeader` 提供可选 `leading`、`actions`、`subtitle` 和 `wideActions`，原 `status` 保留。用 `ChatWorkspace` 的 `artifact` 插槽放审阅面板；不因打开审阅而重建聊天列。应用若保留 `AppShell` 侧栏，可用函数形式的 `children` 把 `mobileNavigation` 放进 `ChatHeader.leading`：窄屏省去单独的品牌顶栏，仍由同一个 AppShell 管理导航抽屉、账户和焦点；宽屏保留侧栏。使用普通节点作为 `children` 的宿主不变。
`ChatComposer` 提供 `attachments`、`leading`、`options`、`trailing`、`footer`、`wideOptions`、`footerContext`。在 `leading` 放 `ChatComposerAttachmentsMenu`，在 `options` 放 `ChatComposerSpeedPicker`、`ChatComposerModelPicker` 和 `ChatVoiceButton`，在 `trailing` 放 `ChatComposerDictationButton` 与 `ChatComposerRunActions`；这些操作都可以由宿主的普通控件替代，但状态和行为仍应复用公共 hook。`layout="panel"` 始终把文字和控件分成两排，草稿增高时保留同一个编辑器。`queue={<ChatMessageQueue layout="dock" … />}` 将队列贴在编辑卡上缘，支持附件缩略图、引导及直接删除；`before` 继续放命令建议。有建议时不重叠。`layout="adaptive"` 仍可按实际可用宽度折行，窄视图或有附件时展开。`onFilesDrop` 可接收落在表单任意位置的本地文件，文件类型校验、预览、上传等均由宿主决定。接收文件不等于提交消息，选择菜单和停止也不会触发表单提交。输入法组合及 Shift+Enter 不提交，Enter 与表单提交共同受 `submitDisabled` 约束；提供 `onBackgroundSubmit` 时，`Ctrl/⌘+Enter` 走该宿主回调而不触发表单提交。编辑器及其 ref 不因换行、附件或外观切换而重建。

## 状态与安全语义

- `ChatActivity` / `ChatToolCall` / `ChatExecutionGroup`：`status` 为 `running | complete | error | waiting | stopped`，`defaultOpen` 只控制初始展开，`open` / `onOpenChange` 可选受控；通过按钮的 `aria-expanded` / `aria-controls` 管理独立折叠。工具行由自身 `status` 驱动 `ChatActivityIcon`，宿主不必传图标或启动动画定时器。
- `ChatCommandOutput`：宿主传入累计的 `output` 和 `status`。短输出按内容自然撑开；超过 8 行（窄视图 10 行）后在输出区内滚动，退出状态在滚动区下方。运行时只渐显新追加的小段文字；恢复历史、整段替换、退出或停止均直接显示原文。停留在底部时跟随新输出，向上阅读后不抢滚动。复制保留原文，不执行字符串、不解释 HTML；目录只进入 Shell 标题的 title，未给退出码时不显示退出码。
- `ChatImageActivity`：按宿主附件生成“已查看 N 张图像”活动行；画廊默认展开，缩略图外框在加载、完成及失败时均固定为 112×80px，图片填充框内且保留原始比例，不再依赖内联尺寸容器与 SVG 自然尺寸的循环计算；缓存图片完成时同步加载状态，避免等待错过的加载事件。可显式折叠或使用受控展开状态。缩略图失败后保留入口，仍可打开宿主原图；源地址变化会重置加载状态。`imageCount` 多于有效图片时显示“暂无预览”占位，最多 4 个后汇总，不制造 URL 或请求；没有图片时明确显示空状态。Lab 使用随包 SVG 示例，不依赖外部图片服务。
- `ChatFileDiff`：接收带 `kind`、文本及可选新旧行号的行数组；增删同时有符号标记，不仅依赖颜色，长行在独立滚动区内展示。
- `ChatChangeSummary`、`ChatFileReview`：基于宿主提供的差异计算增删行；无差异的只读文件不显示虚构的 `+0 / −0`。审阅采用 42px 紧凑标题，长路径单行省略；标签、增删统计和 26px 复制按钮同排，键盘顺序为标签 → 操作 → 内容。复用公共 `Tabs.actions`，操作不放进 `tablist`。可用 `files / onSelectFile` 切换文件；`source: ""` 明确表示空文件，未提供源文和差异则显示“暂无可预览的内容”且不提供虚假复制操作。源文件和长差异限制实际滚动 viewport 的高度，不裁掉外框之外的内容。仅展示和复制文本，不读取路径、不应用补丁、不提交更改。
- 聊天内查找：桌面为 26px 输入和紧凑浮条，触控设备保留至少 32px 控件。计数与上/下一处不挤占正文；无匹配时明确反馈并禁用跳转。工具折叠导致 `aria-hidden` / `inert` 变化时重新计算结果，避免跳转到已经关闭的详情。
- `ChatApproval`：`onDecision` 只转交 `allow-once | allow-session | deny`。`allowSession={false}` 可隐藏会话级授权；`disabled` 控制全部动作，`allowOnceDisabled` 只禁用允许动作而保留拒绝，`allowOnceLabel` 与 `details` 支持宿主保留一次性确认、快照复核和业务详情。等待异步结果时禁用全部动作并防重入；失败明确说明未确认允许执行，允许重试。成功后是否撤销卡片、持久化批准及真正执行由宿主决定；组件不生成“已获授权”的运行时事实。
- `ChatAttachments`：单行横向附件条，超宽只在附件区横向滚动，不拉宽页面。图片通过 `image: { src, thumbnailSrc?, alt? }` 传入，缩略图不显示文件名，点击内置公共图片预览；普通文件及旧 `thumbnail` 插槽仍保留名称。移除与预览为独立按钮，均不触发表单提交；`name` 保留在无障碍标签中。URL 由宿主创建与回收，公共组件不接收 File、不读取文件或上传。
- `ChatAttachmentPreview`：可独立使用的受控图片对话框，`activeId / onActiveIdChange` 由宿主管理。只遍历有 image.src 的图片，大图保持比例；上一张/下一张、左右键、Escape 和焦点返回共用公共能力。失败保留附件并提供显式重试；不自动重试、不下载、不执行图片内的内容。
- `ChatChangeSummary`：顶部一行显示文件数和可选审阅入口，下方文件列表独占全宽。每行把图标、文件名、目录和右侧增删数组成一个按钮，点击行内任意位置或使用 Enter / Space 都只向宿主传递原始路径；不提交外层表单。长文件名/目录分别省略，完整路径用于无障碍名称及 title；同名文件可用目录区分。以组件自身宽度响应，窄容器将目录放到文件名下方，行高至少 44px；公共独立预览和 Chat 应用共用同一布局。`showCounts={false}` 只隐藏行数，不改文件列表结构。列表复用公共 `ScrollArea`，少量文件自然高度，超过宽容器 16rem / 窄容器 13rem（且至多视口高度的 40%）才纵向滚动，顶部数量和审阅入口不进入滚动区。保留原生滚动链；不截断文件数组，全部条目可达。只读列表可用键盘聚焦滚动，交互列表直接通过行按钮导航。
- `ChatMessageActions`：中性消息操作容器，复制/反馈/重试和可选语义时间由宿主明确提供。用户消息页脚按 Codex App 顺序显示“时间、复制、编辑”，整体相对气泡内缩 4px；回复页脚左对齐并向左做 4px 光学补偿。`ChatReplyActions.revealOnHover` 只控制回复页脚显隐，聊天页仅为非最新回复启用。
- `SandboxPreview` 的 opaque-origin、CSP 和显式执行同意边界不变。

完整 Chat 内联预览在没有已保存记录时默认进入「多文件与附件」，直接显示 4 个各有独立差异、目录和增删数的示例文件与 2 张缩略图附件；顶部同名按钮可恢复此场景；状态下拉的「大量文件（32）」复用同一文件摘要与审阅数据，验证限高滚动。公共 ChatChangeSummary 预览也可切换 4 / 32 个文件。不新增独立预览页。公共 ChatAttachments / ChatChangeSummary 文档也各自展示多个条目，应用直接引用相同公共组件。切换设备/外观/演示状态不替换用户草稿；恢复示例附件以稳定 ID 追加，不覆盖已有本地附件。

默认示例使用仓库内置的合成 SVG。Lab 宿主调用公共 `useChatAttachmentImages` 为用户主动选择的本地图片创建 blob: URL，仅用于本地缩略图/大图展示，不上传、不送入模型；普通文件只展示名称/大小。资源在草稿、当前消息和历史消息之间转移时保留，仅在最后引用移除、重置或卸载后回收；资源生成失败明确显示预览不可用。公共 hook 只管理预览资源的生命周期；附件选择、保留及业务处理由宿主决定。批准卡片不会调用 Git。回放暂停/停止会取消后续计时，停止保留已产生的文本，也不会补造尚未发生的工具或成功退出码。任意输入仍由固定的本地合成回复驱动；界面不显示演示免责声明，宿主需自行约束非生产运行边界。

## 回归与维护接入点

共享源码只在 `index.tsx` 导出、`styles.css` 导入；既有 `chat.tsx` 的改动是新增可选槽位与键盘/高度行为，不整份复制处理器。Lab 只增加薄路由、文档/预览/模板注册；回放不进入 npm 包。

修改后检查所有新增文件及未跟踪文件，并验证：

1. 原有 `patterns.test.tsx` 与全部包测试，版本/依赖方向检查、TypeScript、Lab 生产构建。
2. 折叠的键盘语义、计划进度/状态、追问建议只回调不发送、文本转义、失败退出码、批准异步防重/失败恢复、附件回调。
3. 输入法、换行、提交禁用、编辑器/ref 保留、自动滚动与向上阅读。
4. 本地回放暂停/变速、探索和两条命令的阶段顺序、单命令耗时、停止保留文本、不伪造后续结果、多轮草稿与附件；流式转完成保留标题/列表/代码 DOM 和代码换行选择，丰富历史不退化成纯文本。
5. 预览控件与浏览上下文分离、验证消息来源和载荷、设备/状态切换保持草稿。
6. 内置浏览器中的 320 / 390 / 768 / 1440 响应式、主题、长行、菜单和实际点击。
7. 行菜单、重命名、标题栏内查找、批量删除确认、空聊首次发送才出现、后台切换、消息队列编辑/引导/中断、分支与历史编辑、刷新快照还原。
8. 语音 start/cancel/stop/retry/reconnect，连接事件时序、流式转写合并、设备静音、权限/额度/远程项目不可用、文字回退；听写部分/最终回调、互斥禁用和卸载停止。
9. `/` 与 `@` 的过滤、方向键/Enter/Tab/Escape、IME、插入后光标和“选中不发送”；速度档与最近模型组合只更新设置。
10. 主动归档、批量归档/恢复、已归档分组与恢复、临时聊天入口、新窗口意图及刷新后的归档恢复。

样式契约回归检查桌面/窄容器规则和选择器归属，不把 jsdom 当成浏览器测量。

### 2026-11-06 内置浏览器验收

内置浏览器控制已恢复，本轮直接在功能页的内联预览中验证，没有使用外部浏览器或新增独立预览入口。截图及 DOM 几何数据位于 `.validation/chat-browser-20261106/`。

| 聊天 CSS 视口 | 阅读列宽 | 正文字号 / 行高 | 代码头部高度 | 页面横向溢出 |
| ------------- | -------- | --------------- | ------------ | ------------ |
| 1440 × 900    | 768px    | 14px / 22.75px  | 48px         | 无           |
| 768 × 1024    | 704px    | 14px / 22.75px  | 48px         | 无           |
| 390 × 844     | 358px    | 15px / 27.75px  | 44px         | 无           |
| 自适应 320px  | 288px    | 15px / 27.75px  | 44px         | 无           |

另检验 320px 宿主页面（内联自适应聊天实际为 282px），目录和预览控件换行且无页面横向溢出。以上是浏览器 CSS viewport，不是截图缩放后的显示宽度，也不是实体设备屏幕尺寸。

实测覆盖浅/深色、工具折叠与命令输出/工作目录、手机菜单与文件审阅、表格/引用、代码长行的独立滚动、输入框多行、切设备和功能标签后保留草稿，以及代码换行设置跨设备保留。回放完成、思考和命令阶段暂停、暂停中变速、停止、失败退出码 1、批准示例拒绝后停止均已实际操作；暂停不提前展示后续步骤，停止不补出成功退出码。手机工具行实测至少 44px。验收发现代码复制按钮原触控范围为 36 × 43px，修复在公共 `CodeBlock` 的窄容器规则中，将其扩大到 44 × 44px，同时保持头部总高度 44px；普通 `panel` 不受影响。

这不是全量逐像素比对或实体手机/Safari/软键盘/安全区验收，也不把合成回放当成真实模型、工具命令或上传链路的验收。

构建和 Lab 回归不是模型接口、真实终端、上传后端或生产批准策略的验收。消费者更新前仍须先获得独立发布授权并发布正式 npm 版本，再以官方 registry 的同一精确稳定版本接入；没有源码目录联调例外。

### 2026-11-07 尺寸观察回路修复

切换内联 Chat 的手机/桌面预览可复现浏览器 `ResizeObserver loop completed with undelivered notifications`。`ChatComposer` 原先在观察 form 和操作槽位的回调内同步测量、改写 textarea 高度并切换布局，反过来改变被观察节点的尺寸。

修复归属仍在公共 `packages/application/src/chat.tsx`：观察通知只安排下一帧测量，同一帧合并通知；退出 adaptive 或卸载时取消待执行帧并恢复宿主高度。输入值/附件变化的同步 layout effect、无 ResizeObserver 时的窗口 resize 回退、IME/发送保护及编辑器节点/ref 不变。不在 Lab 或消费者另写输入框补丁，也不屏蔽全局错误。

回归先在旧代码失败，再验证通知阶段不立即改布局、帧 ID 为 0 时也只安排一次、正常测量/草稿保留、退出 adaptive 及卸载时断开观察并取消待执行帧。内置浏览器修复前 4 次设备切换新增 2 条同类错误，修复后连续 11 次切换无新增；390/768/1440 及自适应 CSS 视口下两行草稿保持。干净安装并冷启动后另测 6 次空草稿切换，紧凑/展开布局正常且新日志零错误。完整日志、几何与回归结果保存在本轮忽略的 `.validation/dependency-audit-20261107/`，不把该合成预览验收外推为实体手机或真实模型链路保证。

## 场景覆盖与边界

Lab 回放菜单提供 20 个直接入口；下列场景共享公共组件，不是截图或产品私有实现：

| 范围 | 预览入口 / 验证内容 |
| --- | --- |
| 会话与回复 | 新建会话、完成回复、流式回复、丰富内容；新建入口保留原会话历史和草稿 |
| 执行生命周期 | 完整过程、正在思考、命令执行中、工具与文件、执行失败、主动停止；暂停与减少动态效果 |
| 执行确认 | 等待批准、批准已拒绝；允许一次/会话级允许沿原流程演示，拒绝明确保留“未执行”记录且暂停待发队列 |
| 图像 | 多文件与附件、图像与预览、图像加载与失败；真实随包缩略图、加载占位、坏缩略图/坏原图、缺少 URL、键盘翻页及重试 |
| 文件审阅 | 多文件与附件、大量文件（32）、文件审阅边界；修改、新增、删除、空文件、仅原文、无预览、长路径和长行；对话框/桌面停靠复用同一工具栏 |
| 计划与扩展工具 | 计划提案、代码搜索与读取、网页与 MCP 工具；计划未经点击不运行，工具参数/结果保持惰性文本 |

对照本机已安装 Codex App 的图像活动、分组、网页/MCP 工具摘要与确认状态，保留紧凑工具行、可展开详情和停止/失败/拒绝的区别。SelfUI 额外保留可见图片占位和空文件提示，避免在没有原生文件服务的网页宿主里出现空白区域。UI 用例覆盖明暗主题与窄/宽容器契约；样式契约与 jsdom 测试不等于浏览器像素验收。认证、真实工具/MCP/网络请求、执行确认落库、文件系统和音频仍由宿主提供，Lab 只演示内存态数据。
