using Microsoft.UI.Xaml.Controls;
using SelfUI.WinUI.Generated;

namespace SelfUI.WinUI.Preview;

internal sealed partial class PreviewScene
{
    private void OverlayFixture(StackPanel panel)
    {
        var status = Text("");
        switch (fixture)
        {
            case "select":
                var options = new List<SelfUISelectOption> { new("fast", "优先速度"), new("balanced", "均衡"), new("safe", "优先安全") };
                var select = new SelfUISelect { Label = "运行策略", SelectedValue = "balanced", Options = options };
                status.Text = "当前值：balanced";
                select.ValueChanged += (_, _) => status.Text = $"当前值：{select.SelectedValue ?? "balanced"}";
                HitArea(() => Descendant<ComboBox>(select), () => { if (Descendant<ComboBox>(select) is { } control) OpenAnchored(control, () => control.IsDropDownOpen = true); });
                if (stateId == "open")
                {
                    pendingStateAction = async () =>
                    {
                        if (Descendant<ComboBox>(select) is { } control) OpenAnchored(control, () => control.IsDropDownOpen = true);
                        await Task.Delay(250);
                    };
                }
                panel.Children.Add(select);
                break;
            case "date-field":
                var date = new SelfUIDateField { Label = "开始日期", Value = new DateTimeOffset(2026, 10, 15, 12, 0, 0, TimeSpan.Zero) };
                void UpdateDate()
                {
                    var picked = date.Value;
                    status.Text = picked is null ? "尚未选择日期" : $"已选择 {picked.Value:yyyy} 年 {picked.Value.Month} 月 {picked.Value.Day} 日";
                }
                date.ValueChanged += (_, _) => UpdateDate();
                UpdateDate();
                HitArea(() => Descendant<CalendarDatePicker>(date), () => { if (Descendant<CalendarDatePicker>(date) is { } control) OpenAnchored(control, () => control.IsCalendarOpen = true); });
                if (stateId == "open")
                {
                    pendingStateAction = async () =>
                    {
                        if (Descendant<CalendarDatePicker>(date) is { } control) OpenAnchored(control, () => control.IsCalendarOpen = true);
                        await Task.Delay(280);
                    };
                }
                panel.Children.Add(date);
                break;
            case "dialog":
                var details = new SelfUIDialog { Title = "发布详情", Description = "工作区 · 演示内容", CloseButtonText = "关闭详情", Child = Text("版本 2.4 · 只读演示记录") };
                panel.Children.Add(details);
                panel.Children.Add(Button("打开详情", async () => { popupAnchor = null; await details.ShowAsync(); status.Text = "已关闭详情"; }));
                if (stateId == "open")
                {
                    pendingStateAction = async () => { popupAnchor = null; _ = details.ShowAsync(); await Task.Delay(260); };
                }
                break;
            case "confirm-dialog":
                var confirm = new SelfUIConfirmDialog { Title = "移除这条记录？", Description = "仅影响当前预览，不会删除任何真实数据。", ConfirmText = "移除", Danger = true };
                panel.Children.Add(confirm);
                var reset = Button("重置示例", () => status.Text = "记录仍保留", enabled: false);
                panel.Children.Add(Button("移除示例", async () => {
                    popupAnchor = null;
                    var accepted = await confirm.ShowAsync();
                    status.Text = accepted ? "已移除示例" : "操作已取消";
                    reset.IsEnabled = accepted;
                }, SelfUIButtonVariant.Danger));
                if (stateId == "open")
                {
                    pendingStateAction = async () => { popupAnchor = null; _ = confirm.ShowAsync(); await Task.Delay(260); };
                }
                panel.Children.Add(reset);
                break;
            case "action-menu":
                var menu = new SelfUIActionMenu { Label = "演示操作", TriggerText = "更多操作" };
                var pinStatus = Text("记录未固定");
                void Pin(bool next)
                {
                    pinStatus.Text = next ? "记录已固定" : "记录未固定";
                }
                menu.Items.Add(new SelfUIActionItem("工作区操作", Kind: SelfUIActionKind.Label));
                menu.Items.Add(new SelfUIActionItem("查看详情", OnSelect: () => status.Text = "已查看详情"));
                menu.Items.Add(new SelfUIActionItem("", Kind: SelfUIActionKind.Separator));
                menu.Items.Add(new SelfUIActionItem("固定记录", Kind: SelfUIActionKind.Checkbox, OnCheckedChange: Pin));
                menu.Items.Add(new SelfUIActionItem("仅管理员可用", Disabled: true));
                panel.Children.Add(menu);
                panel.Children.Add(pinStatus);
                HitArea(() => Descendant<Microsoft.UI.Xaml.Controls.Button>(menu), () => {
                    if (Descendant<Microsoft.UI.Xaml.Controls.Button>(menu) is { Flyout: { } flyout } trigger)
                    {
                        flyout.ShouldConstrainToRootBounds = true;
                        OpenAnchored(trigger, () => flyout.ShowAt(trigger));
                    }
                });
                if (stateId == "open")
                {
                    pendingStateAction = async () =>
                    {
                        if (Descendant<Microsoft.UI.Xaml.Controls.Button>(menu) is { Flyout: { } flyout } trigger)
                        {
                            flyout.ShouldConstrainToRootBounds = true;
                            OpenAnchored(trigger, () => flyout.ShowAt(trigger));
                        }
                        await Task.Delay(250);
                    };
                }
                break;
        }
        panel.Children.Add(status);
    }
}
