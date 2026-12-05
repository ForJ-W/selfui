using System.Text.Json;
using SelfUI.WinUI;

using var file = File.OpenRead(Path.Combine(AppContext.BaseDirectory, "form-submission.json"));
using var document = JsonDocument.Parse(file);
var options = document.RootElement.GetProperty("options").EnumerateArray().Select(option =>
    new SelfUISelectOption(option.GetProperty("value").GetString()!, option.GetProperty("label").GetString()!) { Disabled = Flag(option, "disabled") }).ToArray();
var cases = document.RootElement.GetProperty("cases");
if (cases.GetArrayLength() == 0) throw new InvalidDataException("Empty corpus");
foreach (var row in cases.EnumerateArray())
{
    var field = new SelfUIFormField("field", "字段", Enum.Parse<SelfUIFormFieldKind>(row.GetProperty("kind").GetString()!, true),
        Required: Flag(row, "required"), Value: Text(row, "initial") ?? "", Disabled: Flag(row, "disabled"), Options: options,
        Minimum: Number(row, "min"), Maximum: Number(row, "max"), AllowsFraction: Flag(row, "fraction"));
    var value = field.ResolvedValue(Text(row, "draft"));
    var actual = field.ValidationError(value) is null ? value : null;
    if (actual != row.GetProperty("expected").GetString()) throw new InvalidDataException(row.GetProperty("name").GetString());
}
Console.WriteLine($"Passed {cases.GetArrayLength()} native form cases");

static bool Flag(JsonElement row, string key) => row.TryGetProperty(key, out var item) && item.GetBoolean();
static string? Text(JsonElement row, string key) => row.TryGetProperty(key, out var item) ? item.GetString() : null;
static double? Number(JsonElement row, string key) => row.TryGetProperty(key, out var item) ? item.GetDouble() : null;
