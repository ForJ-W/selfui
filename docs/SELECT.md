# Select 组件

实现位于 `packages/core/src/select.tsx`。

- 可见交互由 Radix button/listbox/Portal 构成，不打开系统原生选项面板。
- 保留 `<option>` / `<optgroup>` 作为调用声明；Radix 的隐藏 select 仅用于表单机制。
- 业务回调使用原始值；空字符串仍表示全部、自动或自定义，不向 API 提交内部编码值。
- 支持受控/非受控值、异步选项、禁用项、分组、长标签、键盘定位和 Escape。
- 尊重减少动画偏好；触屏和窄屏选项最小 44px。
- 组件测试覆盖空值、重置、异步选项、焦点返回、父弹窗保留和表单校验。

Select 是 `@selfui/core` 的普通导出能力。任何宿主都可按明确 npm 版本使用，不依赖特定仓库、品牌或业务 API。
