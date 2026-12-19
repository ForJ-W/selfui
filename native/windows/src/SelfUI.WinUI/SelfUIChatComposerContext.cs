using System.Collections.ObjectModel;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using SelfUI.WinUI.Generated;

namespace SelfUI.WinUI;

public sealed record SelfUIChatComposerReference(string Id, string Title, string? Description = null);

public sealed class SelfUIChatComposerReferences : SelfUIBaseControl
{
    public ObservableCollection<SelfUIChatComposerReference> Items { get; } = new();
    public SelfUIChatComposerReferences() { Items.CollectionChanged += (_, _) => Refresh(); }
    public string Label { get; set; } = "引用的会话";
    private Action<string>? onRemove;
    public Action<string>? OnRemove { get => onRemove; set { onRemove = value; Refresh(); } }
    protected override void Build()
    {
        Visibility = Items.Count == 0 ? Visibility.Collapsed : Visibility.Visible;
        AutomationProperties.SetName(Root, Label);
        foreach (var item in Items)
        {
            var row = new Grid { ColumnSpacing = 6 };
            row.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            row.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            row.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            var icon = SelfUIIcons.Create(SelfUIIconKind.FileText, 12, Theme.Colors.MutedBrush);
            icon.VerticalAlignment = VerticalAlignment.Center;
            row.Children.Add(icon);
            var label = new StackPanel { VerticalAlignment = VerticalAlignment.Center, Children = { MakeText(item.Title, SelfUITokens.FontSmall, SelfUITokens.WeightLabel) } };
            if (!string.IsNullOrEmpty(item.Description)) label.Children.Add(MakeText(item.Description, SelfUITokens.FontSmall, foreground: Theme.Colors.MutedBrush));
            Grid.SetColumn(label, 1);
            row.Children.Add(label);
            if (OnRemove is { } remove)
            {
                var button = new Button
                {
                    Content = SelfUIIcons.Create(SelfUIIconKind.X, 11, Theme.Colors.MutedBrush),
                    MinHeight = 22,
                    MinWidth = 22,
                    Padding = new Thickness(4),
                    VerticalAlignment = VerticalAlignment.Center,
                };
                SelfUIControlStyles.StyleButton(button, Theme, SelfUIButtonVariant.Ghost, SelfUIControlSize.Small);
                button.MinHeight = 22;
                button.Padding = new Thickness(4, 2, 4, 2);
                AutomationProperties.SetName(button, $"移除引用 {item.Title}");
                button.Click += (_, _) => remove(item.Id);
                Grid.SetColumn(button, 2); row.Children.Add(button);
            }
            Root.Children.Add(new Border
            {
                HorizontalAlignment = HorizontalAlignment.Left,
                Background = Theme.Colors.SurfaceSoftBrush,
                BorderBrush = Theme.Colors.LineBrush,
                BorderThickness = new Thickness(1),
                CornerRadius = new CornerRadius(12),
                Padding = new Thickness(10, 4, 6, 4),
                Child = row,
            });
        }
    }
}

public sealed class SelfUIChatComposerPlanButton : SelfUIBaseControl
{
    private bool active;
    public bool Active { get => active; set { active = value; Refresh(); } }
    public event EventHandler<bool>? ActiveChangeRequested;
    protected override void Build()
    {
        Visibility = Active ? Visibility.Visible : Visibility.Collapsed;
        if (!Active) return;
        var button = new Button
        {
            Content = SelfUIIcons.Create(SelfUIIconKind.ListChecks, 15, Theme.Colors.AccentInkBrush),
            Background = Theme.Colors.AccentSoftBrush,
            Foreground = Theme.Colors.AccentInkBrush,
            BorderBrush = Theme.Colors.LineBrush,
            BorderThickness = new Thickness(1),
            CornerRadius = new CornerRadius(14),
            Padding = new Thickness(8, 5, 8, 5),
            MinHeight = 30,
            MinWidth = 30,
        };
        button.Resources["ButtonBackgroundPointerOver"] = Theme.Colors.AccentSoftBrush;
        button.Resources["ButtonForegroundPointerOver"] = Theme.Colors.AccentInkBrush;
        AutomationProperties.SetName(button, "关闭计划模式");
        AutomationProperties.SetItemStatus(button, "已启用");
        button.Click += (_, _) => ActiveChangeRequested?.Invoke(this, false);
        Root.Children.Add(button);
    }
}
