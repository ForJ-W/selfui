using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Input;
using SelfUI.WinUI.Generated;

namespace SelfUI.WinUI;

/// A single editor owned by one native ContentDialog presentation.
internal sealed class SelfUIFormEditor
{
    private readonly SelfUIFormField field;
    private readonly Control input;
    private readonly TextBlock issue = new() { TextWrapping = TextWrapping.Wrap, Visibility = Visibility.Collapsed };
    internal StackPanel View { get; }

    internal SelfUIFormEditor(SelfUIFormField field)
    {
        this.field = field;
        var label = field.Required ? $"{field.Label} *" : field.Label;
        var placeholder = field.Placeholder ?? string.Empty;
        input = field.Kind switch
        {
            SelfUIFormFieldKind.Password => new PasswordBox { Header = label, Password = field.Value, PlaceholderText = placeholder, PasswordRevealMode = PasswordRevealMode.Hidden, Description = field.Hint },
            SelfUIFormFieldKind.Select => new SelfUISelect { Label = label, PlaceholderText = field.Placeholder ?? "请选择", Options = field.Options?.ToList(), SelectedValue = field.Value, Description = field.Hint ?? string.Empty },
            SelfUIFormFieldKind.Checkbox => new SelfUICheckboxField { Label = label, IsChecked = field.ResolvedValue(null) == "true", Description = field.Hint ?? string.Empty },
            SelfUIFormFieldKind.Textarea => new SelfUITextarea { Label = label, Value = field.Value, PlaceholderText = placeholder },
            SelfUIFormFieldKind.Number or SelfUIFormFieldKind.Url => new TextBox { Header = label, Text = field.Value, PlaceholderText = placeholder, Description = field.Hint,
                InputScope = new InputScope { Names = { new InputScopeName { NameValue = field.Kind == SelfUIFormFieldKind.Number ? InputScopeNameValue.Number : InputScopeNameValue.Url } } } },
            _ => new SelfUITextField { Label = field.Label, IsRequired = field.Required, Text = field.Value, PlaceholderText = placeholder, Description = field.Hint ?? string.Empty },
        };
        if (input is PasswordBox pb) SelfUIControlStyles.StylePasswordBox(pb, SelfUITheme.Current);
        else if (input is TextBox tb) SelfUIControlStyles.StyleTextBox(tb, SelfUITheme.Current);
        input.IsEnabled = !field.Disabled;
        AutomationProperties.SetName(input, label);
        AutomationProperties.SetHelpText(input, field.Hint ?? string.Empty);
        AutomationProperties.SetLiveSetting(issue, AutomationLiveSetting.Polite);
        issue.Foreground = SelfUITheme.Current.Colors.DangerBrush;
        View = new StackPanel { Spacing = SelfUITokens.SpaceXs, Children = { input } };
        if (field.Kind == SelfUIFormFieldKind.Textarea && field.Hint is { Length: > 0 } hint)
            View.Children.Add(new TextBlock { Text = hint, Foreground = SelfUITheme.Current.Colors.MutedBrush, TextWrapping = TextWrapping.Wrap });
        View.Children.Add(issue);
    }

    internal string Value => this.field.ResolvedValue(input switch
    {
        PasswordBox secret => secret.Password,
        SelfUISelect select => select.SelectedValue,
        SelfUICheckboxField checkbox => checkbox.IsChecked ? "true" : "false",
        SelfUITextarea area => area.Value,
        SelfUITextField text => text.Text,
        TextBox text => text.Text,
        _ => throw new InvalidOperationException("Unknown form editor"),
    });

    internal bool Validate(string value)
    {
        var error = field.ValidationError(value);
        issue.Text = error ?? string.Empty;
        issue.Visibility = error is null ? Visibility.Collapsed : Visibility.Visible;
        AutomationProperties.SetItemStatus(input, error is null ? string.Empty : "Invalid");
        AutomationProperties.SetHelpText(input, error ?? field.Hint ?? string.Empty);
        return error is null;
    }

    internal void Focus() => ((FocusManager.FindFirstFocusableElement(View) as Control) ?? input).Focus(FocusState.Programmatic);
}
