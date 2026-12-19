using Microsoft.UI.Xaml;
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
                var select = new SelfUISelect { Label = "运行策略", SelectedValue = "balanced", Options = options, Width = 260, HorizontalAlignment = HorizontalAlignment.Left };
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
                panel.Children.Add(new Border { Width = 260, HorizontalAlignment = HorizontalAlignment.Left, Child = select });
                break;
            case "date-field":
                var date = new SelfUIDateField { Label = "开始日期", Description = "点日历图标或直接键入", Value = new DateTimeOffset(2026, 10, 15, 12, 0, 0, TimeSpan.Zero), Width = 260, HorizontalAlignment = HorizontalAlignment.Left };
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
                panel.Children.Add(new Border { Width = 260, HorizontalAlignment = HorizontalAlignment.Left, Child = date });
                break;
            case "dialog":
                var details = new SelfUIDialog { Title = "编辑成员", Description = "焦点会进入弹层，关闭后返回触发按钮。", CloseButtonText = "取消", PrimaryButtonText = "保存", Child = Text("Dialog 负责焦点陷阱、Escape、遮罩和 aria 标题，内容与行为由宿主提供。", 14) };
                panel.Children.Add(details);
                panel.Children.Add(Button("打开 Dialog", async () => { popupAnchor = null; await details.ShowAsync(); status.Text = "示例已保存"; }, SelfUIButtonVariant.Primary));
                if (stateId == "open")
                {
                    pendingStateAction = async () => { popupAnchor = null; _ = details.ShowAsync(); await Task.Delay(260); };
                }
                break;
            case "confirm-dialog":
                var confirm = new SelfUIConfirmDialog { Title = "删除示例成员？", Description = "这个动作只会修改实验台中的本地状态。", ConfirmText = "确认删除", Danger = true };
                panel.Children.Add(confirm);
                panel.Children.Add(Button("打开危险确认", async () => {
                    popupAnchor = null;
                    var accepted = await confirm.ShowAsync();
                    status.Text = accepted ? "示例成员已删除" : "";
                    status.Visibility = string.IsNullOrEmpty(status.Text) ? Visibility.Collapsed : Visibility.Visible;
                }, SelfUIButtonVariant.Danger));
                if (stateId == "open")
                {
                    pendingStateAction = async () => { popupAnchor = null; _ = confirm.ShowAsync(); await Task.Delay(260); };
                }
                break;
            case "action-menu":
                var menu = new SelfUIActionMenu { Label = "更多操作", TriggerText = "•••" };
                menu.Items.Add(new SelfUIActionItem("刷新", OnSelect: () => { }));
                menu.Items.Add(new SelfUIActionItem("停用", Disabled: true));
                menu.Items.Add(new SelfUIActionItem("删除", Danger: true, OnSelect: () => { }));
                var menuRow = new Grid { ColumnSpacing = 12 };
                menuRow.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
                menuRow.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
                var rowLabel = Text("成员列表行", 14);
                rowLabel.VerticalAlignment = Microsoft.UI.Xaml.VerticalAlignment.Center;
                menuRow.Children.Add(rowLabel);
                Grid.SetColumn(menu, 1);
                menuRow.Children.Add(menu);
                panel.Children.Add(new Border
                {
                    Width = 360,
                    HorizontalAlignment = HorizontalAlignment.Left,
                    Background = SelfUITheme.Current.Colors.SurfaceBrush,
                    BorderBrush = SelfUITheme.Current.Colors.LineBrush,
                    BorderThickness = new Thickness(1),
                    CornerRadius = new CornerRadius(SelfUITokens.RadiusCard),
                    Padding = new Thickness(16, 14, 16, 14),
                    Child = menuRow,
                });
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
                return;
        }
        if (!string.IsNullOrEmpty(status.Text)) panel.Children.Add(status);
    }
}
