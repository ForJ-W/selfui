using System.Globalization;
using System.Text.RegularExpressions;

namespace SelfUI.WinUI;

/// <summary>A value shown by a native WinUI ComboBox.</summary>
public sealed class SelfUISelectOption
{
    public SelfUISelectOption()
    {
    }

    public SelfUISelectOption(string value, string label)
    {
        Value = value;
        Label = label;
    }

    public string Value { get; set; } = string.Empty;

    public string Label { get; set; } = string.Empty;

    public bool Disabled { get; set; }
}

public sealed record SelfUIFormField(
    string Name,
    string Label,
    SelfUIFormFieldKind Kind = SelfUIFormFieldKind.Text,
    bool Required = false,
    string Value = "",
    string? Placeholder = null,
    string? Hint = null,
    bool Disabled = false,
    IReadOnlyList<SelfUISelectOption>? Options = null,
    double? Minimum = null,
    double? Maximum = null,
    bool AllowsFraction = false);
public enum SelfUIFormFieldKind { Text, Password, Number, Url, Select, Checkbox, Textarea }

internal static class SelfUIFormRules
{
    private static readonly Regex DecimalPattern = new(@"^[+-]?(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)(?:[eE][+-]?[0-9]+)?$", RegexOptions.CultureInvariant | RegexOptions.NonBacktracking);

    internal static string ResolvedValue(this SelfUIFormField field, string? draft)
    {
        var raw = field.Disabled ? field.Value : draft ?? field.Value;
        return field.Kind == SelfUIFormFieldKind.Checkbox ? (raw == "true" ? "true" : "false") : raw;
    }

    internal static string? ValidationError(this SelfUIFormField field, string value)
    {
        var trimmed = value.Trim();
        if (field.Kind == SelfUIFormFieldKind.Checkbox) return field.Required && value != "true" ? "请先确认此项" : null;
        if (trimmed.Length == 0) return field.Required ? $"请填写{field.Label}" : null;
        if (field.Kind == SelfUIFormFieldKind.Select && field.Options?.Any(o => !o.Disabled && o.Value == value) != true)
            return "请选择可用选项";
        if (field.Kind == SelfUIFormFieldKind.Number && (!DecimalPattern.IsMatch(trimmed) ||
            !double.TryParse(trimmed, NumberStyles.Float, CultureInfo.InvariantCulture, out var number) || !double.IsFinite(number) ||
            (!field.AllowsFraction && (Math.Truncate(number) != number || Math.Abs(number) > 9_007_199_254_740_991d)) ||
            number < field.Minimum || number > field.Maximum)) return "数值超出允许范围";
        return null;
    }
}
