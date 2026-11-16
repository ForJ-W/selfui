# 编程聊天应用

应用功能与完整预览：`#/application/ai-agent/chat`；公共组件：`#/public/components/category/chat`。预览默认填满可用宽度，可在功能页内切换桌面、平板和手机，不另开页面。

公共能力必须先独立实现、文档化和验证，功能再引用；目录模型见 [catalog.md](./catalog.md)。`ChatWorkspace` 只是一项公共布局组件，不是整个应用。
画板「模板 → AI-Agent / Chat」也提供完整的内存态示例。

SelfUI Chat 的桌面聊天区参照已核对的桌面应用发布样式：46px 标题栏、48rem 阅读列和紧凑/展开输入布局。手机采用 Mac 上的 390px 参考页：64px 标题栏、16px 正文边距和适合触控的双行输入工具区；这不是官方移动端界面。两份参考都只用于对照，不嵌入页面、不拷贝应用产物。

## 样式对照

- 桌面：核对安装包 renderer 的 `getw`/`XSEO` 活动分隔、`BI7J`/`hCjf` 工具摘要、`tHoD` 分组间距、`O3Io` 命令摘要和 `PuGl` Shell 卡片。桌面摘要按内容宽度布局，耗时与箭头紧跟摘要，展开命令后不在宽视图重复完整命令；分组间隔 4px。
- 桌面正文：参照 `11e93e921fb1.css` 的 Markdown 节奏（14px 字号、1.625 行高、标题行高 7 个排版单位、列表后段落 2 个单位间距），而不是对所有子元素统一加 gap。正文建立块格式化上下文，避免首尾 margin 穿透活动区。手机继续以 Mac 参考页为准，正文 15px / 1.85，工具行按触控尺寸。
- 代码块：桌面单行 48px、窄容器单行 44px（含边框）；`snippet` 明确排除 `panel` 的手机换行工具栏规则，语言标签和复制保持同一行。普通 `panel` 继续保留原有工具栏布局。窄容器默认只显示主要复制操作，不隐式增加下载。
- 工具详情使用结构化探索步骤、Shell 记录、文件差异、参数/响应卡，而不是把所有详情放进通用代码块。Shell 标题保留工作目录；工具状态选择器限定到所属行，外层运行不能把已完成/嵌套行也改成运行外观。摘要和耗时分别作为按钮名称与无障碍描述，计时更新不改变操作名称。样例状态和文案属于 Lab；组件不会调用外部工具。
- 执行计划参照 2026-11-16 核对的 Codex `26.1111.2228.0` renderer 中纵向计划/任务组的连接线、状态节点与完成进度；SelfUI 只接收宿主状态，不执行任务。追问建议采用回复后的独立建议区，点击只回调宿主或填入草稿，不自动提交。

## 模块边界

- `packages/application/src/chat.tsx`：既有聊天布局、消息、安全文本/代码内容与输入框。新增能力均为可选参数；不传 `appearance` / `layout` 时保留既有调用与外观。
- `packages/application/src/chat-agent.css`：独立的 agent 外观、阅读宽度、响应式标题/操作栏和输入框排版；仅在选用 agent 外观或 adaptive 输入时生效。局部浅/深色 token 不修改宿主根主题。
- `packages/application/src/chat-activity.tsx`、`chat-activity.css`：公共过程/工具折叠、执行计划、只读终端、差异、批准、回复操作及跟随阅读位置的聊天记录。
- `packages/application/src/chat-attachments.tsx`、`chat-attachments.css`：独立公共附件条与受控图片预览；图片横排无可见文件名，普通文件保留名称，资源 URL 由宿主管理。
- `packages/application/src/chat-parts.tsx`、`chat-parts.css`：独立的富回复容器、追问建议、会话导航、运行反馈和文件列表。
- `packages/application/src/chat-markdown.tsx`：可选安全 Markdown/GFM 解析，共用 `.sf-chat-prose` 与 SelfUI snippet 代码块；宿主通过 `ChatContent format="markdown"` 或 `ChatMarkdown` 选择。
- `packages/application/src/chat-tool-details.tsx`：公共探索步骤、工具参数/响应和元信息展示。
- `packages/core/src/index.tsx`：既有 `CodeBlock` 增加独立 `snippet` 变体；通用 `panel` 模式不变。
- `packages/application/src/chat-review.tsx`：变更摘要和文件审阅；差异与源码共用同一份宿主数据，桌面可停靠，窄视口用对话框。
- `apps/lab/src/applications/ai-agent/chat/ChatExample.tsx`、`ChatDemoTurn.tsx`：宿主组合、内存草稿、附件元数据、演示交互和示例内容。
- `apps/lab/src/applications/ai-agent/chat/chat-demo.ts`：仅 Lab 的合成回放时钟；入口状态包括多文件与附件、大量文件、完成、完整过程、思考、命令、工具、流式、失败、批准、停止和丰富内容。大量文件只替换文件清单数据，沿用多文件的已完成展示，不改变回放时钟。完整过程按思考 → 探索 → 第一条命令 → 文件/工具 → 验证命令 → 流式 → 完成推进；单一虚拟毫秒时钟控制阶段、输出与各命令耗时，暂停/变速不会推进隐藏阶段，停止不会补出后续验证或成功码。
- `ChatSampleReply.tsx` / `chat-demo-reply.ts`：Lab 逐步送入同一份 Markdown/GFM 文本，经公共 `ChatMarkdown` 展示。流式、停止、完成和历史消息使用同一解析器与代码块组件，不从纯文本突然切换成另一套排版。Lab 时钟与文本都是合成示例，不是真正的模型流。
- `ChatPreviewControls.tsx` 位于 iframe 外的预览工具栏；`chat-preview-channel.ts` 仅在注册的同源父子预览间传递回放状态和有限控制消息，不传草稿或文件。切换状态、主题、设备和功能标签不重建 iframe；尺寸由全应用共享的预览工具决定。

模型 SDK、SSE/WebSocket 协议、真正的工具执行、OAuth、会话存储、上传、执行批准策略及商业授权全部由宿主负责。组件没有网络或存储运行时。`react-markdown` 和 `remark-gfm` 是 application 的精确版本依赖；没有原始 HTML 执行或远程图片请求。

## 组合方式

```tsx
import { Button } from "@selfui/core";
import {
  ChatPage, ChatHeader, ChatThread, ChatMessage, ChatActivity,
  ChatToolCall, ChatCommandOutput, ChatComposer,
} from "@selfui/application";
import "@selfui/application/styles.css";

<ChatPage appearance="agent" data-theme="light">
  <ChatHeader title="当前会话" subtitle="project · branch" />
  <ChatThread>
    <ChatMessage speaker="user">请检查输入框</ChatMessage>
    <ChatMessage speaker="assistant">
      <ChatActivity label="执行过程" status={status}>
        <ChatToolCall label="测试" kind="command">
          <ChatCommandOutput command="npm test" output={output} exitCode={exitCode} />
        </ChatToolCall>
      </ChatActivity>
    </ChatMessage>
  </ChatThread>
  <ChatComposer
    layout="adaptive"
    aria-label="消息"
    value={draft}
    onValueChange={setDraft}
    onSubmit={send}
    submitDisabled={busy || !draft.trim()}
    trailing={<Button type="submit" disabled={busy || !draft.trim()}>发送</Button>}
  />
</ChatPage>
```

父容器必须有可用高度。`ChatThread` 默认从末尾展示；`initialPosition="start"` 适用于文档预览。只有读者在末尾时才自动跟随更新；向上滚动会保留位置，并显示「回到最新内容」。不要给不断更新的整段流式文字加 `aria-live`。

`ChatContent` 默认仍是普通文本/代码。只有明确对助手回复使用 `format="markdown"` 才走共享 Markdown/GFM 渲染；用户消息应保持文本模式。`ChatMarkdown` 可直接展示 `text` 字符串，适合已经由宿主按消息边界存储的回复。渲染器禁用原始 HTML，链接只允许 HTTP(S)、mailto 与相对地址，拒绝控制字符、反斜线、凭据和其它协议；图片只展示替代文本，不会加载远程资源。流式未闭合代码围栏仍以同一渲染器显示。GFM 表格保留原生表格语义；agent 外观按内容分配列宽，窄屏宽表只在独立、可键盘聚焦的横向滚动区域内滚动，不挤压整条消息或固定输入区。

`ChatHeader` 提供可选 `leading`、`actions`、`subtitle` 和 `wideActions`，原 `status` 保留。用 `ChatWorkspace` 的 `artifact` 插槽放审阅面板；不因打开审阅而重建聊天列。应用若保留 `AppShell` 侧栏，可用函数形式的 `children` 把 `mobileNavigation` 放进 `ChatHeader.leading`：窄屏省去单独的品牌顶栏，仍由同一个 AppShell 管理导航抽屉、账户和焦点；宽屏保留侧栏。使用普通节点作为 `children` 的宿主不变。
`ChatComposer` 提供 `attachments`、`leading`、`options`、`trailing`、`footer` 及宽视图专用 `wideOptions`、`footerContext`。自适应模式按真实可用宽度测量折行，而不是切换编辑器；窄视图与有附件时展开。输入法组合和 Shift+Enter 不提交；Enter 与表单提交共同受 `submitDisabled` 约束。生成中可以继续编辑下一条草稿，停止按钮应使用 `type="button"` 并由宿主取消实际请求。编辑器及其 ref 不因换行、附件或外观切换而重建。

## 状态与安全语义

- `ChatActivity` / `ChatToolCall`：`status` 为 `running | complete | error | waiting | stopped`，`defaultOpen` 只控制初始展开，`open` / `onOpenChange` 可选受控；通过按钮的 `aria-expanded` / `aria-controls` 管理独立折叠。
- `ChatCommandOutput`：命令、输出、目录和状态来自宿主，允许换行、复制原始输出；未给退出码时不显示退出码。不执行字符串、不解释 HTML。
- `ChatFileDiff`：接收带 `kind`、文本及可选新旧行号的行数组；增删同时有符号标记，不仅依赖颜色，长行在独立滚动区内展示。
- `ChatChangeSummary`、`ChatFileReview`：基于宿主提供的差异计算增删行；审阅可选接收 `files / onSelectFile`，在同一面板内切换多个宿主提供的文件。仅展示和复制文本，不读取文件路径、不应用补丁、不提交更改。
- `ChatApproval`：`onDecision` 只转交 `allow-once | allow-session | deny`。`allowSession={false}` 可隐藏会话级授权；`disabled` 控制全部动作，`allowOnceDisabled` 只禁用允许动作而保留拒绝，`allowOnceLabel` 与 `details` 支持宿主保留一次性确认、快照复核和业务详情。等待异步结果时禁用全部动作并防重入；失败明确说明未确认允许执行，允许重试。成功后是否撤销卡片、持久化批准及真正执行由宿主决定；组件不生成“已获授权”的运行时事实。
- `ChatAttachments`：单行横向附件条，超宽只在附件区横向滚动，不拉宽页面。图片通过 `image: { src, thumbnailSrc?, alt? }` 传入，缩略图不显示文件名，点击内置公共图片预览；普通文件及旧 `thumbnail` 插槽仍保留名称。移除与预览为独立按钮，均不触发表单提交；`name` 保留在无障碍标签中。URL 由宿主创建与回收，公共组件不接收 File、不读取文件或上传。
- `ChatAttachmentPreview`：可独立使用的受控图片对话框，`activeId / onActiveIdChange` 由宿主管理。只遍历有 image.src 的图片，大图保持比例；上一张/下一张、左右键、Escape 和焦点返回共用公共能力。失败保留附件并提供显式重试；不自动重试、不下载、不执行图片内的内容。
- `ChatChangeSummary`：顶部一行显示文件数和可选审阅入口，下方文件列表独占全宽。每行把图标、文件名、目录和右侧增删数组成一个按钮，点击行内任意位置或使用 Enter / Space 都只向宿主传递原始路径；不提交外层表单。长文件名/目录分别省略，完整路径用于无障碍名称及 title；同名文件可用目录区分。以组件自身宽度响应，窄容器将目录放到文件名下方，行高至少 44px；公共独立预览和 Chat 应用共用同一布局。`showCounts={false}` 只隐藏行数，不改文件列表结构。列表复用公共 `ScrollArea`，少量文件自然高度，超过宽容器 16rem / 窄容器 13rem（且至多视口高度的 40%）才纵向滚动，顶部数量和审阅入口不进入滚动区。保留原生滚动链；不截断文件数组，全部条目可达。只读列表可用键盘聚焦滚动，交互列表直接通过行按钮导航。
- `ChatMessageActions`：中性回复操作容器，复制/反馈/重试由宿主明确提供。
- `SandboxPreview` 的 opaque-origin、CSP 和显式执行同意边界不变。

完整 Chat 内联预览默认进入「多文件与附件」，直接显示 4 个各有独立差异、目录和增删数的示例文件与 2 张缩略图附件；顶部同名按钮可恢复此场景；状态下拉的「大量文件（32）」复用同一文件摘要与审阅数据，验证限高滚动。公共 ChatChangeSummary 预览也可切换 4 / 32 个文件。不新增独立预览页。公共 ChatAttachments / ChatChangeSummary 文档也各自展示多个条目，应用直接引用相同公共组件。切换设备/外观/演示状态不替换用户草稿；恢复示例附件以稳定 ID 追加，不覆盖已有本地附件。

默认示例使用仓库内置的合成 SVG。Lab 宿主为用户主动选择的本地图片创建 blob: URL，仅用于本地缩略图/大图展示，不上传、不送入模型；普通文件只展示名称/大小。资源在草稿、当前消息和历史消息之间转移时保留，仅在最后引用移除、重置或卸载后回收；资源生成失败明确显示预览不可用。该资源管理位于 Lab 的 use-chat-attachment-images.ts，不进入公共组件。批准卡片不会调用 Git。回放暂停/停止会取消后续计时，停止保留已产生的文本，也不会补造尚未发生的工具或成功退出码。任意输入都明确标注为固定模拟回复，不冒充模型生成。

## 回归与维护接入点

共享源码只在 `index.tsx` 导出、`styles.css` 导入；既有 `chat.tsx` 的改动是新增可选槽位与键盘/高度行为，不整份复制处理器。Lab 只增加薄路由、文档/预览/模板注册；回放不进入 npm 包。

修改后检查所有新增文件及未跟踪文件，并验证：

1. 原有 `patterns.test.tsx` 与全部包测试，版本/依赖方向检查、TypeScript、Lab 生产构建。
2. 折叠的键盘语义、计划进度/状态、追问建议只回调不发送、文本转义、失败退出码、批准异步防重/失败恢复、附件回调。
3. 输入法、换行、提交禁用、编辑器/ref 保留、自动滚动与向上阅读。
4. 本地回放暂停/变速、探索和两条命令的阶段顺序、单命令耗时、停止保留文本、不伪造后续结果、多轮草稿与附件；流式转完成保留标题/列表/代码 DOM 和代码换行选择，丰富历史不退化成纯文本。
5. 预览控件与浏览上下文分离、验证消息来源和载荷、设备/状态切换保持草稿。
6. 内置浏览器中的 320 / 390 / 768 / 1440 响应式、主题、长行、菜单和实际点击。

样式契约回归检查桌面/窄容器规则和选择器归属，不把 jsdom 当成浏览器测量。

### 2026-11-06 内置浏览器验收

内置浏览器控制已恢复，本轮直接在功能页的内联预览中验证，没有使用外部浏览器或新增独立预览入口。截图及 DOM 几何数据位于 `.validation/chat-browser-20261106/`。

| 聊天 CSS 视口 | 阅读列宽 | 正文字号 / 行高 | 代码头部高度 | 页面横向溢出 |
| --- | --- | --- | --- | --- |
| 1440 × 900 | 768px | 14px / 22.75px | 48px | 无 |
| 768 × 1024 | 704px | 14px / 22.75px | 48px | 无 |
| 390 × 844 | 358px | 15px / 27.75px | 44px | 无 |
| 自适应 320px | 288px | 15px / 27.75px | 44px | 无 |

另检验 320px 宿主页面（内联自适应聊天实际为 282px），目录和预览控件换行且无页面横向溢出。以上是浏览器 CSS viewport，不是截图缩放后的显示宽度，也不是实体设备屏幕尺寸。

实测覆盖浅/深色、工具折叠与命令输出/工作目录、手机菜单与文件审阅、表格/引用、代码长行的独立滚动、输入框多行、切设备和功能标签后保留草稿，以及代码换行设置跨设备保留。回放完成、思考和命令阶段暂停、暂停中变速、停止、失败退出码 1、批准示例拒绝后停止均已实际操作；暂停不提前展示后续步骤，停止不补出成功退出码。手机工具行实测至少 44px。验收发现代码复制按钮原触控范围为 36 × 43px，修复在公共 `CodeBlock` 的窄容器规则中，将其扩大到 44 × 44px，同时保持头部总高度 44px；普通 `panel` 不受影响。

这不是全量逐像素比对或实体手机/Safari/软键盘/安全区验收，也不把合成回放当成真实模型、工具命令或上传链路的验收。

构建和 Lab 回归不是模型接口、真实终端、上传后端或生产批准策略的验收。消费者更新前仍须先获得独立发布授权并发布正式 npm 版本，再以官方 registry 的同一精确稳定版本接入；没有源码目录联调例外。

### 2026-11-07 尺寸观察回路修复

切换内联 Chat 的手机/桌面预览可复现浏览器 `ResizeObserver loop completed with undelivered notifications`。`ChatComposer` 原先在观察 form 和操作槽位的回调内同步测量、改写 textarea 高度并切换布局，反过来改变被观察节点的尺寸。

修复归属仍在公共 `packages/application/src/chat.tsx`：观察通知只安排下一帧测量，同一帧合并通知；退出 adaptive 或卸载时取消待执行帧并恢复宿主高度。输入值/附件变化的同步 layout effect、无 ResizeObserver 时的窗口 resize 回退、IME/发送保护及编辑器节点/ref 不变。不在 Lab 或消费者另写输入框补丁，也不屏蔽全局错误。

回归先在旧代码失败，再验证通知阶段不立即改布局、帧 ID 为 0 时也只安排一次、正常测量/草稿保留、退出 adaptive 及卸载时断开观察并取消待执行帧。内置浏览器修复前 4 次设备切换新增 2 条同类错误，修复后连续 11 次切换无新增；390/768/1440 及自适应 CSS 视口下两行草稿保持。干净安装并冷启动后另测 6 次空草稿切换，紧凑/展开布局正常且新日志零错误。完整日志、几何与回归结果保存在本轮忽略的 `.validation/dependency-audit-20261107/`，不把该合成预览验收外推为实体手机或真实模型链路保证。
