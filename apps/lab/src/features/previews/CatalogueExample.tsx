import { useEffect, useRef, useState } from "react";
import { FileText } from "lucide-react";
import * as Core from "@selfui/core";
import * as App from "@selfui/application";
import { AuthProgress } from "@selfui/auth";

const teams = [{ value: "design", label: "设计" }, { value: "build", label: "研发" }];
const records = ["发布清单", "组件指南"];
const markdown = "## 发布摘要\n\n已完成 **交互验证**。\n\n- [x] 保留草稿\n- [ ] 核对文档\n\n| 平台 | 状态 |\n| --- | --- |\n| 原生 | 可预览 |\n\n```ts\nconst ready = true;\n```";
const cover = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 80"><rect width="160" height="80" fill="#d9e7f1"/><circle cx="80" cy="40" r="24" fill="#385970"/></svg>');
function ToastAction() { const toast = Core.useToast(); return <Core.Button onClick={() => toast("已保存清单")}>显示提示</Core.Button>; }
function FeedbackExample() {
  const handles = useRef(new Set<Core.FeedbackHandle>());
  useEffect(() => { const live = handles.current; return () => { for (const h of live) h.destroy(); live.clear(); }; }, []);
  return <Core.FeedbackProvider><div className="docs-preview-demo">
    <Core.Button onClick={() => handles.current.add(Core.feedbackMessage.success("已保存清单"))}>添加消息</Core.Button>
    <Core.Button onClick={() => handles.current.add(Core.feedbackNotification.create({ title: "发布清单", content: "文档已更新。", duration: 0 }))}>添加通知</Core.Button>
    <Core.Button onClick={() => { for (const title of ["检查清单？", "完成核对？"]) handles.current.add(Core.feedbackDialog.show({ title, content: "只影响本次演示。" })); }}>排队两个确认</Core.Button>
  </div></Core.FeedbackProvider>;
}

function AccountPanelExample() {
  const [mode, setMode] = useState<"system" | "light" | "dark">("system");
  const [notice, setNotice] = useState("");
  return (
    <div style={{ maxWidth: 240 }}>
      <App.AppShellAccountPanel
        user="演示访客"
        userMeta="@guest"
        userRole="管理员"
        accountLink={{
          href: "#account",
          label: "账户设置",
          onClick: (event) => {
            event.preventDefault();
            setNotice("已点击账户设置");
          },
        }}
        theme={{ mode, onModeChange: setMode }}
        busy={false}
        error={notice}
        onLogout={async () => setNotice("未连接真实账户")}
      />
    </div>
  );
}

export function CatalogueExample({ id }: { id: string }) {
  const [text, setText] = useState("");
  const [active, setActive] = useState(false);
  const [count, setCount] = useState<number | null>(40);
  const [selected, setSelected] = useState("design");
  const [tags, setTags] = useState(["文档"]);
  const [files, setFiles] = useState(() => [new File(["SelfUI"], "发布清单.txt")]);
  const toggle = () => setActive(value => !value);
  const row = (name: string) => <App.RecordRow key={name} title={name} description="本地示例记录" label={`打开${name}`} onOpen={() => setText(name)} />;
  const list = <App.RecordList>{records.map(row)}</App.RecordList>;
  switch (id) {
    case "affix": return <div style={{maxHeight: 120, overflowY: "auto"}}><Core.Affix><Core.Badge>工作区</Core.Badge></Core.Affix>{Array.from({length: 9}, (_, i) => <p key={i}>记录 {i + 1}</p>)}</div>;
    case "autocomplete": return <Core.Autocomplete label="团队" options={teams} value={text} onValueChange={setText} />;
    case "code-editor": return <Core.CodeEditor aria-label="演示代码" defaultValue="const ready = true;" rows={4} />;
    case "collapse": return <Core.Collapse items={records.map(r => ({value:r, title:r, children:"最后更新：今天"}))} />;
    case "color-swatch-group": return <Core.ColorSwatchGroup value={selected} onValueChange={setSelected} options={teams.map((t,i) => ({...t, color:i ? "#786343" : "#385970"}))} />;
    case "data-table": return <Core.DataTable aria-label="工作区文档" rows={records} columns={[{id:"name",header:"文档",cell:r=>r}]} caption="工作区文档" />;
    case "disclosure": return <Core.Disclosure summary="发布说明">这次更新保留了草稿。</Core.Disclosure>;
    case "file-dropzone": return <><Core.FileDropzone label="拖入本地文档" onFiles={setFiles} />{files.map(f=>f.name).join("、")}</>;
    case "file-picker": return <><Core.FilePicker label="选择文档" onFiles={setFiles} />{files.map(f=>f.name).join("、")}</>;
    case "gradient-text": return <Core.GradientText>工作区指南</Core.GradientText>;
    case "icon": return <Core.Icon label="收藏">★</Core.Icon>;
    case "image-viewer": return <><Core.Button onClick={toggle}>查看封面</Core.Button><Core.ImageViewer open={active} onOpenChange={setActive} images={[{src: cover, alt: "蓝色圆形封面"}]} /></>;
    case "infinite-list": return <Core.InfiniteList style={{height:150,overflowY:"auto"}} hasMore={(count ?? 40) < 60} onLoadMore={()=>setCount(c=>Math.min(60,(c??40)+10))}>{Array.from({length:count??40},(_,i)=><p key={i}>记录 {i+1}</p>)}</Core.InfiniteList>;
    case "inline-alert": return <Core.InlineAlert title="待核对" tone="warning">发布前请检查清单。</Core.InlineAlert>;
    case "number-field": return <Core.NumberField aria-label="条数" min={0} max={100} value={count} onValueChange={setCount} />;
    case "page-loading": return <Core.PageLoading label="正在整理工作区…" />;
    case "popover": return <Core.Popover trigger={<Core.Button>查看详情</Core.Button>}>文档已就绪。</Core.Popover>;
    case "radio-group": return <Core.RadioGroup label="团队" options={teams} value={selected} onValueChange={setSelected} />;
    case "result-state": return <Core.ResultState status="success" title="核对完成" description="所有示例记录已就绪。" />;
    case "selected-files": return <Core.SelectedFiles files={files} onRemove={i=>setFiles(files.filter((_,j)=>i!==j))} />;
    case "skeleton": return <Core.Skeleton width={180} height={18} label="正在加载标题" />;
    case "slider": return <Core.Slider label="不透明度" value={count??0} onValueChange={setCount} />;
    case "spinner": return <Core.Spinner label="正在同步" />;
    case "surface": return <Core.Surface tone="muted">预览区 · 工作区指南</Core.Surface>;
    case "tag-input": return <Core.TagInput label="标签" value={tags} onValueChange={setTags} max={5} />;
    case "text-field": return <Core.TextField label="文档标题" value={text} placeholder="输入标题" onChange={e=>setText(e.target.value)} />;
    case "theme-mode-button": return <><Core.ThemeModeButton dark={active} onToggle={toggle} />{active ? "深色" : "浅色"}</>;
    case "toast-provider": return <Core.ToastProvider><ToastAction /></Core.ToastProvider>;
    case "tooltip": return <Core.Tooltip content="保存到当前演示"><Core.Button>保存说明</Core.Button></Core.Tooltip>;
    case "feedback-provider": return <FeedbackExample />;
    case "app-shell-account-panel": return <AccountPanelExample />;
    case "data-workspace": return <App.DataWorkspace><h3>工作区文档</h3>{list}<p>{text}</p></App.DataWorkspace>;
    case "form-grid": return <App.FormGrid><Core.TextField label="名称" /><Core.TextField label="说明" /></App.FormGrid>;
    case "inline-note": return <App.InlineNote>草稿只保存在本次演示中。</App.InlineNote>;
    case "metadata-summary": return <App.MetadataSummary><Core.KeyValue items={[{label:"版本", value:"2.4"}]} /></App.MetadataSummary>;
    case "record-list": return <>{list}<p>{text}</p></>;
    case "record-row": return <App.RecordList>{row("发布清单")}</App.RecordList>;
    case "resource-browser-layout": return <App.ResourceBrowserLayout>{list}<App.ResourcePreview text>{text || "选择文档以查看详情"}</App.ResourcePreview></App.ResourceBrowserLayout>;
    case "resource-icon": return <App.ResourceIcon tone="folder"><FileText size={16} strokeWidth={1.75} /></App.ResourceIcon>;
    case "resource-preview": return <App.ResourcePreview text>发布清单 · 版本 2.4</App.ResourcePreview>;
    case "resource-workspace": return <App.ResourceWorkspace>{list}<App.ResourcePreview text>{text || "组件指南"}</App.ResourcePreview></App.ResourceWorkspace>;
    case "auth-loading-screen": return <div style={{contain:"strict",height:220}}><AuthProgress label="正在验证演示账户…" /></div>;
    case "chat-activity-icon": return <App.ChatActivityIcon kind="tool" active />;
    case "chat-composer-plan-button": return <App.ChatComposerPlanButton active={true} onActiveChange={setActive} />;
    case "chat-composer-references": return <App.ChatComposerReferences items={tags.map(t=>({id:t,title:t}))} onRemove={id=>setTags(tags.filter(t=>t!==id))} />;
    case "chat-page-notice": return <App.ChatPageNotice>只使用本地示例。</App.ChatPageNotice>;
    case "chat-retry-button": return <><App.ChatRetryButton onRetry={()=>setText("已重新载入样例")} />{text}</>;
    case "chat-sidebar-toggle": return <><App.ChatSidebarToggle sidebarId="example-chat-nav" open={active} onToggle={toggle}/><aside id="example-chat-nav" hidden={!active}>工作区会话</aside></>;
    case "chat-turn": return <App.ChatTurn label="演示对话"><App.ChatContent text="已收到工作区摘要。" /></App.ChatTurn>;
    case "chat-voice-start-icon": return <App.ChatVoiceStartIcon />;
    case "chat-markdown": return <App.ChatMarkdown text={markdown} />;
    default: throw new Error(`Missing catalogue example: ${id}`);
  }
}
