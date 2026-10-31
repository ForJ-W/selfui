import type { ComponentDoc } from "./types";
export const coreHostControlDocs: ComponentDoc[] = [
  {
    id: "textarea", name: "Textarea", category: "core", kind: "component",
    summary: "统一焦点、校验与尺寸的多行文本输入。",
    description: "保留原生 textarea 的受控值、表单注册、ref、rows 与可访问属性，适合源码或长文本编辑。",
    importStatement: 'import { Textarea } from "@selfui/core";',
    usage: '<Textarea aria-label="内容" value={content} onChange={event => setContent(event.target.value)} rows={8} />',
    api: [{name:"size",type:'"small" | "default" | "large"',defaultValue:'"default"',description:"尺寸 token。"}, {name:"rows",type:"number",defaultValue:"4",description:"可见行数。"}, {name:"value / onChange / ref",type:"原生属性",description:"由宿主管理输入值和表单生命周期。"}],
    notes: ["不解析、转换或提交输入内容。", "label 或 aria-label 由宿主提供。"],
  },
  {
    id: "segmented-control", name: "SegmentedControl", category: "core", kind: "component",
    summary: "带选中和禁用状态的按钮组筛选器。",
    description: "通过 aria-pressed 表达互斥筛选值，不将筛选按钮误标记为没有对应 panel 的标签页。",
    importStatement: 'import { SegmentedControl } from "@selfui/core";',
    usage: '<SegmentedControl label="状态" value={status} onValueChange={setStatus} options={[{value:"all",label:"全部"},{value:"active",label:"有效"}]} />',
    api: [{name:"label",type:"string",required:true,description:"按钮组的可访问名称。"},{name:"value / onValueChange",type:"string / (value: string) => void",required:true,description:"受控筛选值。"},{name:"options",type:"SegmentedOption[]",required:true,description:"候选项，可单项禁用。"},{name:"disabled",type:"boolean",description:"禁用整个按钮组。"},{name:"size",type:'"small" | "default" | "large"',description:"按钮尺寸。"}],
    notes: ["按钮默认 type=button，不提交外层表单。", "数据筛选仍由宿主完成。"],
  },
  {
    id: "breadcrumbs", name: "Breadcrumbs", category: "core", kind: "component",
    summary: "可换行的语义化路径导航。",
    description: "提供 nav、ol、分隔符和当前项语义，由宿主回调决定路由或目录切换。",
    importStatement: 'import { Breadcrumbs } from "@selfui/core";',
    usage: '<Breadcrumbs items={[{id:"root",label:"资源",onSelect:openRoot},{id:"current",label:"当前目录"}]} />',
    api: [{name:"items",type:"BreadcrumbItem[]",required:true,description:"稳定 id、label、可选 icon 和 onSelect。"},{name:"label",type:"string",defaultValue:'"当前位置"',description:"导航的可访问名称。"}],
    notes: ["最后一项设置 aria-current=page。", "不读取 location，也不依赖业务路由。"],
  },
  {
    id: "table", name: "Table", category: "core", kind: "component",
    summary: "保留原生表格语义的组合式数据表。",
    description: "组合 TableHeader、TableBody、TableRow、TableHead、TableCell 和 TableCaption，统一表头、行间距、边框和悬停样式。",
    importStatement: 'import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableCaption } from "@selfui/core";',
    usage: '<Table aria-label="资源"><TableHeader><TableRow><TableHead>名称</TableHead></TableRow></TableHeader><TableBody><TableRow><TableCell>示例</TableCell></TableRow></TableBody></Table>',
    api: [{name:"原生属性",type:"ComponentProps<对应 HTML 标签>",description:"保留 ref、aria、colSpan、rowSpan 等属性。"},{name:"TableHead.scope",type:'"col" | "row" | "colgroup" | "rowgroup"',defaultValue:'"col"',description:"表头关联方向。"}],
    notes: ["宽表使用 ScrollArea 包裹，水平滚动仍由公共组件负责。", "排序、分页、鉴权和行数据由宿主管理。"],
  },
];
