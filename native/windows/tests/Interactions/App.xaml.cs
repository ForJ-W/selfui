using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Automation.Provider;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using Windows.Graphics;

namespace SelfUI.WinUI.Interactions;

// Programmatic input only through controls in this process's private XamlRoot.
public partial class App : Application
{
    private Window? window;
    public App() => InitializeComponent();
    protected override void OnLaunched(LaunchActivatedEventArgs args)
    {
        var root = new StackPanel();
        window = new Window { Content = root };
        window.AppWindow.IsShownInSwitchers = false;
        window.AppWindow.MoveAndResize(new RectInt32(-5000, -5000, 640, 840));
        root.Loaded += async (_, _) => {
            try { await Check(root); Console.WriteLine("Native WinUI interaction checks passed"); }
            catch (Exception error) { Console.Error.WriteLine(error); Environment.ExitCode = 1; }
            finally { Exit(); }
        };
        window.AppWindow.Show(activateWindow: false);
    }

    private static async Task Check(StackPanel root)
    {
        var form = new SelfUIFormDialog { Title = "字段测试" };
        form.Fields.Add(new("key", "密码", Kind: SelfUIFormFieldKind.Password, Required: true));
        form.Fields.Add(new("team", "团队", Kind: SelfUIFormFieldKind.Select, Required: true,
            Options: [new("build", "研发"), new("old", "已归档") { Disabled = true }]));
        form.Fields.Add(new("agree", "确认", Kind: SelfUIFormFieldKind.Checkbox, Required: true));
        form.Fields.Add(new("locked", "版本", Disabled: true, Value: "固定"));
        root.Children.Add(form);
        await Until(() => form.IsLoaded);
        var pending = form.ShowAsync();
        ContentDialog? Dialog() => VisualTreeHelper.GetOpenPopupsForXamlRoot(root.XamlRoot).Where(p => p.IsOpen)
            .SelectMany(p => Tree(p.Child).OfType<ContentDialog>()).FirstOrDefault();
        await Until(() => Dialog() is { IsLoaded: true } d && Tree(d).OfType<Button>().Any(b => b.Name == "PrimaryButton"));
        var dialog = Dialog()!;
        var submit = Tree(dialog).OfType<Button>().Single(b => b.Name == "PrimaryButton");
        void Save() => Invoke(submit);
        Save();
        await Until(() => Tree(dialog).OfType<TextBlock>().Any(t => t.Text == "请先确认此项" && t.Visibility == Visibility.Visible));
        Require(!pending.IsCompleted && form.SubmittedValues is null, "invalid submission escaped");
        var password = Tree(dialog).OfType<PasswordBox>().Single();
        Require(password.PasswordRevealMode == PasswordRevealMode.Hidden, "password editor is not protected");
        password.Password = " demo ";
        var select = Tree(dialog).OfType<SelfUISelect>().Single();
        var combo = Tree(select).OfType<ComboBox>().Single();
        combo.IsDropDownOpen = true;
        await Until(() => combo.ContainerFromIndex(1) is ComboBoxItem);
        Require(combo.ContainerFromIndex(1) is ComboBoxItem { IsEnabled: false }, "unavailable option is selectable");
        combo.SelectedIndex = 0;
        combo.IsDropDownOpen = false;
        Tree(dialog).OfType<SelfUICheckboxField>().Single().IsChecked = true;
        Save();
        Require(await pending.WaitAsync(TimeSpan.FromSeconds(8)), "valid submit was refused");
        var saved = form.SubmittedValues;
        Require(saved is not null && saved["key"] == " demo " && saved["team"] == "build" && saved["locked"] == "固定", "wrong submitted snapshot");
        var reopened = form.ShowAsync();
        await Until(() => Dialog() is { IsLoaded: true } d && Tree(d).OfType<PasswordBox>().Any());
        Require(form.SubmittedValues is null && Tree(Dialog()!).OfType<PasswordBox>().Single().Password == "", "stale password on reopen");
        Dialog()!.Hide();
        Require(!await reopened.WaitAsync(TimeSpan.FromSeconds(8)), "cancel counted as submit");

        var reference = new SelfUIChatComposerReference("notes", "清单");
        var list = new SelfUIChatComposerReferences { Items = { reference } };
        list.OnRemove = id => { Require(id == reference.Id, "wrong reference"); list.Items.Remove(reference); };
        var plan = new SelfUIChatComposerPlanButton { Active = true };
        plan.ActiveChangeRequested += (_, next) => plan.Active = next;
        var composer = new SelfUIChatComposer { Value = "保留草稿", Leading = plan, Attachments = list };
        root.Children.Add(composer);
        await Until(() => Tree(list).OfType<Button>().Any(b => b.IsLoaded));
        Invoke(Tree(list).OfType<Button>().Single());
        Invoke(Tree(plan).OfType<Button>().Single());
        Require(list.Items.Count == 0 && !plan.Active && Tree(composer).OfType<TextBox>().Single().Text == "保留草稿", "context change lost draft");

        var toast = new SelfUIToastProvider { Child = new TextBlock { Text = "宿主" } };
        root.Children.Add(toast);
        await Until(() => toast.IsLoaded);
        toast.Show("保存成功");
        await Task.Delay(2800);
        toast.Show("保存成功");
        await Task.Delay(1400);
        Require(Tree(toast).OfType<TextBlock>().Any(text => text.Text == "保存成功"), "old timer cleared the replacement");
        await Until(() => !Tree(toast).OfType<TextBlock>().Any(text => text.Text == "保存成功"));
    }
    private static IEnumerable<DependencyObject> Tree(DependencyObject node)
    {
        yield return node;
        for (var i = 0; i < VisualTreeHelper.GetChildrenCount(node); i++)
            foreach (var child in Tree(VisualTreeHelper.GetChild(node, i))) yield return child;
    }
    private static void Invoke(Button button) => ((IInvokeProvider)FrameworkElementAutomationPeer.CreatePeerForElement(button).GetPattern(PatternInterface.Invoke)).Invoke();
    private static void Require(bool condition, string message) { if (!condition) throw new InvalidOperationException(message); }
    private static async Task Until(Func<bool> predicate, [System.Runtime.CompilerServices.CallerArgumentExpression(nameof(predicate))] string? description = null)
    {
        var until = System.Diagnostics.Stopwatch.StartNew();
        while (!predicate()) { if (until.Elapsed > TimeSpan.FromSeconds(10)) throw new TimeoutException(description); await Task.Delay(50); }
    }
}
