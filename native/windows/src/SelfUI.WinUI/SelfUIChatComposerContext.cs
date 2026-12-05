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
            var row = new Grid { ColumnSpacing = SelfUITokens.SpaceSm };
            row.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            row.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            var label = new StackPanel { Children = { MakeText(item.Title, weight: SelfUITokens.WeightLabel) } };
            if (!string.IsNullOrEmpty(item.Description)) label.Children.Add(MakeText(item.Description, SelfUITokens.FontSmall, foreground: Theme.Colors.MutedBrush));
            row.Children.Add(label);
            if (OnRemove is { } remove)
            {
                var button = new Button { Content = new SymbolIcon(Symbol.Cancel), MinHeight = SelfUITokens.SizeTouchTarget, MinWidth = SelfUITokens.SizeTouchTarget };
                AutomationProperties.SetName(button, $"移除引用 {item.Title}");
                button.Click += (_, _) => remove(item.Id);
                Grid.SetColumn(button, 1); row.Children.Add(button);
            }
            Root.Children.Add(row);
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
        var button = new Button { Content = "计划", MinHeight = SelfUITokens.SizeTouchTarget };
        AutomationProperties.SetName(button, "关闭计划模式");
        AutomationProperties.SetItemStatus(button, "已启用");
        button.Click += (_, _) => ActiveChangeRequested?.Invoke(this, false);
        Root.Children.Add(button);
    }
}
