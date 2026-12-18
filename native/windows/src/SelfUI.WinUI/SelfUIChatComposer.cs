using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using SelfUI.WinUI.Generated;

namespace SelfUI.WinUI;

/// <summary>Toggle between conversation and execution activity.</summary>
public sealed class SelfUIChatActivityViewButton : SelfUIBaseControl
{
    public SelfUIChatActivityViewButton() => Refresh();
    public bool IsOpen { get; set; }
    public event EventHandler? ToggleRequested;
    protected override void Build()
    {
        var button = new Button { Content = IsOpen ? "返回对话" : "查看活动" };
        SelfUIControlStyles.StyleButton(button, Theme, SelfUIButtonVariant.Secondary, SelfUIControlSize.Small);
        button.Click += (_, _) => ToggleRequested?.Invoke(this, EventArgs.Empty);
        Root.Children.Add(button);
    }
}

/// <summary>Native attachment collection with removal affordances.</summary>
public sealed class SelfUIChatAttachments : SelfUIBaseControl
{
    public SelfUIChatAttachments() => Refresh();
    public IList<SelfUIChatAttachment> Files { get; } = new List<SelfUIChatAttachment>();
    public bool Removable { get; set; }
    public event EventHandler<SelfUIChatAttachment>? FileInvoked;
    public event EventHandler<SelfUIChatAttachment>? RemoveRequested;
    protected override void Build()
    {
        var wrap = new StackPanel { Spacing = SelfUITokens.SpaceXs };
        foreach (var file in Files)
        {
            var row = new Grid { ColumnSpacing = SelfUITokens.SpaceSm, MinHeight = 44 };
            row.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            row.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            var open = new Button { HorizontalAlignment = HorizontalAlignment.Stretch, HorizontalContentAlignment = HorizontalAlignment.Stretch, Padding = new Thickness(SelfUITokens.SpaceSm) };
            SelfUIControlStyles.StyleButton(open, Theme, SelfUIButtonVariant.Secondary, SelfUIControlSize.Default);
            var copy = new StackPanel { Spacing = 1 };
            copy.Children.Add(MakeText(file.Name, SelfUITokens.FontSmall, SelfUITokens.WeightLabel));
            copy.Children.Add(MakeText($"{Math.Max(1, file.SizeBytes / 1024)} KB", SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
            open.Content = copy;
            open.Click += (_, _) => FileInvoked?.Invoke(this, file);
            row.Children.Add(open);
            if (Removable)
            {
                var remove = new Button { Content = "×", Width = 36, Padding = new Thickness(0) };
                SelfUIControlStyles.StyleButton(remove, Theme, SelfUIButtonVariant.Ghost, SelfUIControlSize.Small);
                remove.Width = 36;
                AutomationProperties.SetName(remove, $"移除 {file.Name}");
                remove.Click += (_, _) => RemoveRequested?.Invoke(this, file);
                Grid.SetColumn(remove, 1);
                row.Children.Add(remove);
            }
            wrap.Children.Add(row);
        }
        Root.Children.Add(wrap);
    }
}

/// <summary>Large native attachment preview before sending.</summary>
public sealed class SelfUIChatAttachmentPreview : SelfUIBaseControl
{
    public SelfUIChatAttachmentPreview() => Refresh();
    public SelfUIChatAttachment? File { get; set; }
    public event EventHandler? RemoveRequested;
    protected override void Build()
    {
        if (File is null) return;
        var panel = new StackPanel { Spacing = SelfUITokens.SpaceSm };
        if (File.Image is not null) panel.Children.Add(new Image { Source = File.Image, MaxHeight = 240, Stretch = Stretch.Uniform });
        panel.Children.Add(MakeText(File.Name, SelfUITokens.FontUi, SelfUITokens.WeightLabel));
        panel.Children.Add(MakeText(File.MimeType ?? "文件", SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        var remove = new Button { Content = "移除" };
        SelfUIControlStyles.StyleButton(remove, Theme, SelfUIButtonVariant.Secondary, SelfUIControlSize.Small);
        remove.Click += (_, _) => RemoveRequested?.Invoke(this, EventArgs.Empty);
        panel.Children.Add(remove);
        Root.Children.Add(MakePanel(panel, Theme.Colors.SurfaceSoftBrush, new Thickness(SelfUITokens.SpaceMd), SelfUITokens.RadiusControl));
    }
}

/// <summary>Native voice waveform driven by host microphone levels.</summary>
public sealed class SelfUIChatVoiceWaveform : SelfUIBaseControl
{
    public SelfUIChatVoiceWaveform() => Refresh();
    public IList<float> Levels { get; } = new List<float>();
    public double BarWidth { get; set; } = 4;
    public double HeightValue { get; set; } = 44;
    protected override void Build()
    {
        var row = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 3, Height = HeightValue, VerticalAlignment = VerticalAlignment.Center };
        foreach (var level in Levels.TakeLast(64))
        {
            var normalized = Math.Clamp(level, 0f, 1f);
            row.Children.Add(new Border
            {
                Width = BarWidth,
                Height = Math.Max(3, HeightValue * normalized),
                CornerRadius = new CornerRadius(BarWidth / 2),
                Background = Theme.Colors.AccentBrush,
                VerticalAlignment = VerticalAlignment.Center,
            });
        }
        if (Levels.Count == 0)
        {
            for (var index = 0; index < 16; index++)
            {
                row.Children.Add(new Border { Width = BarWidth, Height = 4, CornerRadius = new CornerRadius(2), Background = Theme.Colors.LineBrush });
            }
        }
        Root.Children.Add(row);
    }
}

/// <summary>Primary native voice recording action.</summary>
public sealed class SelfUIChatVoiceButton : SelfUIBaseControl
{
    public SelfUIChatVoiceButton() => Refresh();
    public SelfUIChatVoiceState State { get; set; } = new();
    public event EventHandler? ToggleRequested;
    protected override void Build()
    {
        var label = !State.Available ? "语音不可用" : State.Recording ? (State.Paused ? "继续录音" : "停止录音") : "开始语音";
        var button = new Button { Content = State.Recording ? label : new StackPanel { Orientation = Orientation.Horizontal, Spacing = SelfUITokens.SpaceXs, Children = { new SelfUIChatVoiceStartIcon(), MakeText(label, SelfUITokens.FontUi, SelfUITokens.WeightLabel, State.Available ? Theme.Colors.InkBrush : Theme.Colors.MutedBrush) } }, IsEnabled = State.Available };
        SelfUIControlStyles.StyleButton(button, Theme, State.Recording ? SelfUIButtonVariant.Danger : SelfUIButtonVariant.Secondary, SelfUIControlSize.Default);
        AutomationProperties.SetName(button, label);
        button.Click += (_, _) => ToggleRequested?.Invoke(this, EventArgs.Empty);
        Root.Children.Add(button);
    }
}

/// <summary>Native voice session controls and elapsed time.</summary>
public sealed class SelfUIChatVoiceControls : SelfUIBaseControl
{
    public SelfUIChatVoiceControls() => Refresh();
    public SelfUIChatVoiceState State { get; set; } = new();
    public event EventHandler? PauseRequested;
    public event EventHandler? StopRequested;
    public event EventHandler? CancelRequested;
    protected override void Build()
    {
        var panel = new StackPanel { Spacing = SelfUITokens.SpaceSm };
        var elapsed = TimeSpan.FromMilliseconds(Math.Max(0, State.DurationMs));
        panel.Children.Add(MakeText(elapsed.ToString(@"mm\:ss"), SelfUITokens.FontLarge, SelfUITokens.WeightStrong));
        var waveform = new SelfUIChatVoiceWaveform();
        foreach (var level in State.Levels ?? Array.Empty<float>()) waveform.Levels.Add(level);
        panel.Children.Add(waveform);
        var actions = new StackPanel { Orientation = Orientation.Horizontal, Spacing = SelfUITokens.SpaceSm };
        var pause = new Button { Content = State.Paused ? "继续" : "暂停", IsEnabled = State.Recording };
        var stop = new Button { Content = "完成", IsEnabled = State.Recording };
        var cancel = new Button { Content = "取消", IsEnabled = State.Recording };
        SelfUIControlStyles.StyleButton(pause, Theme, SelfUIButtonVariant.Secondary, SelfUIControlSize.Small);
        SelfUIControlStyles.StyleButton(stop, Theme, SelfUIButtonVariant.Primary, SelfUIControlSize.Small);
        SelfUIControlStyles.StyleButton(cancel, Theme, SelfUIButtonVariant.Ghost, SelfUIControlSize.Small);
        pause.Click += (_, _) => PauseRequested?.Invoke(this, EventArgs.Empty);
        stop.Click += (_, _) => StopRequested?.Invoke(this, EventArgs.Empty);
        cancel.Click += (_, _) => CancelRequested?.Invoke(this, EventArgs.Empty);
        actions.Children.Add(pause);
        actions.Children.Add(stop);
        actions.Children.Add(cancel);
        panel.Children.Add(actions);
        Root.Children.Add(MakePanel(panel, Theme.Colors.SurfaceSoftBrush, new Thickness(SelfUITokens.SpaceMd), SelfUITokens.RadiusControl));
    }
}

/// <summary>Complete native voice session surface.</summary>
public sealed class SelfUIChatVoiceSession : SelfUIBaseControl
{
    public SelfUIChatVoiceSession() => Refresh();
    public SelfUIChatVoiceState State { get; set; } = new();
    public event EventHandler? ToggleRequested;
    public event EventHandler? PauseRequested;
    public event EventHandler? StopRequested;
    public event EventHandler? CancelRequested;
    protected override void Build()
    {
        var panel = new StackPanel { Spacing = SelfUITokens.SpaceSm };
        var controls = new SelfUIChatVoiceControls { State = State };
        controls.PauseRequested += (_, _) => PauseRequested?.Invoke(this, EventArgs.Empty);
        controls.StopRequested += (_, _) => StopRequested?.Invoke(this, EventArgs.Empty);
        controls.CancelRequested += (_, _) => CancelRequested?.Invoke(this, EventArgs.Empty);
        var toggle = new SelfUIChatVoiceButton { State = State };
        toggle.ToggleRequested += (_, _) => ToggleRequested?.Invoke(this, EventArgs.Empty);
        panel.Children.Add(controls);
        panel.Children.Add(toggle);
        Root.Children.Add(new SelfUICard { Title = "语音对话", Description = State.Recording ? "正在录音；音频仅由宿主处理。" : "准备好后开始录音。", Body = panel });
    }
}

/// <summary>Native chat composer. Transport, validation and persistence are host-owned.</summary>
public sealed class SelfUIChatComposer : SelfUIBaseControl
{
    public SelfUIChatComposer() => Refresh();
    public string Value { get; set; } = string.Empty;
    public string Placeholder { get; set; } = "输入消息";
    public bool IsBusy { get; set; }
    public bool IsEnabledValue { get; set; } = true;
    public FrameworkElement? Leading { get; set; }
    public FrameworkElement? Actions { get; set; }
    public FrameworkElement? Attachments { get; set; }
    public event EventHandler? SendRequested;
    public event EventHandler? StopRequested;
    public event EventHandler? ValueChanged;

    protected override void Build()
    {
        var entity = new StackPanel { Spacing = SelfUITokens.SpaceSm };
        if (Attachments is not null) entity.Children.Add(Attachments);
        var input = new TextBox
        {
            Text = Value,
            PlaceholderText = Placeholder,
            AcceptsReturn = true,
            TextWrapping = TextWrapping.Wrap,
            MinHeight = 52,
            MaxHeight = 180,
            Padding = new Thickness(4, 4, 4, 4),
            IsEnabled = IsEnabledValue && !IsBusy,
        };
        SelfUIControlStyles.StyleTransparentComposerTextBox(input, Theme);
        input.TextChanged += (_, _) => { Value = input.Text; ValueChanged?.Invoke(this, EventArgs.Empty); };
        entity.Children.Add(input);
        var footer = new Grid { ColumnSpacing = SelfUITokens.SpaceSm };
        footer.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        footer.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        footer.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        if (Leading is not null) { Leading.VerticalAlignment = VerticalAlignment.Center; footer.Children.Add(Leading); }
        if (Actions is not null) { Actions.VerticalAlignment = VerticalAlignment.Center; Grid.SetColumn(Actions, 1); footer.Children.Add(Actions); }
        var send = new SelfUIButton
        {
            Text = IsBusy ? "停止" : "发送",
            Variant = SelfUIButtonVariant.Primary,
            Size = SelfUIControlSize.Small,
            MinWidth = 72,
            VerticalAlignment = VerticalAlignment.Center,
        };
        send.Clicked += (_, _) => { if (IsBusy) StopRequested?.Invoke(this, EventArgs.Empty); else SendRequested?.Invoke(this, EventArgs.Empty); };
        Grid.SetColumn(send, 2);
        footer.Children.Add(send);
        entity.Children.Add(footer);
        Root.Children.Add(new Border
        {
            Background = Theme.Colors.SurfaceBrush,
            BorderBrush = Theme.Colors.LineStrongBrush,
            BorderThickness = new Thickness(1),
            CornerRadius = new CornerRadius(16),
            Padding = new Thickness(14, 12, 14, 10),
            Child = entity,
        });
    }
}

/// <summary>Native attachment source menu for the composer.</summary>
public sealed class SelfUIChatComposerAttachmentsMenu : SelfUIBaseControl
{
    public SelfUIChatComposerAttachmentsMenu() => Refresh();
    public event EventHandler? FilesRequested;
    public event EventHandler? PhotosRequested;
    public event EventHandler? CameraRequested;
    protected override void Build()
    {
        var row = new StackPanel { Orientation = Orientation.Horizontal, Spacing = SelfUITokens.SpaceXs };
        var files = new Button { Content = "文件" };
        var photos = new Button { Content = "照片" };
        var camera = new Button { Content = "相机" };
        SelfUIControlStyles.StyleButton(files, Theme, SelfUIButtonVariant.Secondary, SelfUIControlSize.Small);
        SelfUIControlStyles.StyleButton(photos, Theme, SelfUIButtonVariant.Secondary, SelfUIControlSize.Small);
        SelfUIControlStyles.StyleButton(camera, Theme, SelfUIButtonVariant.Secondary, SelfUIControlSize.Small);
        files.Click += (_, _) => FilesRequested?.Invoke(this, EventArgs.Empty);
        photos.Click += (_, _) => PhotosRequested?.Invoke(this, EventArgs.Empty);
        camera.Click += (_, _) => CameraRequested?.Invoke(this, EventArgs.Empty);
        row.Children.Add(files);
        row.Children.Add(photos);
        row.Children.Add(camera);
        Root.Children.Add(row);
    }
}

/// <summary>Native dictation action for the composer.</summary>
public sealed class SelfUIChatComposerDictationButton : SelfUIBaseControl
{
    public SelfUIChatComposerDictationButton() => Refresh();
    public bool Recording { get; set; }
    public bool Available { get; set; } = true;
    public event EventHandler? ToggleRequested;
    protected override void Build()
    {
        var button = new Button { Content = Recording ? "停止听写" : "语音输入", IsEnabled = Available };
        SelfUIControlStyles.StyleButton(button, Theme, Recording ? SelfUIButtonVariant.Danger : SelfUIButtonVariant.Secondary, SelfUIControlSize.Small);
        button.Click += (_, _) => ToggleRequested?.Invoke(this, EventArgs.Empty);
        Root.Children.Add(button);
    }
}

/// <summary>Native composer overflow menu.</summary>
public sealed class SelfUIChatComposerMenu : SelfUIBaseControl
{
    public SelfUIChatComposerMenu() => Refresh();
    public event EventHandler? ClearRequested;
    public event EventHandler? SettingsRequested;
    public event EventHandler? ShortcutsRequested;
    protected override void Build()
    {
        var row = new StackPanel { Orientation = Orientation.Horizontal, Spacing = SelfUITokens.SpaceXs };
        var clear = new Button { Content = "清空" };
        var settings = new Button { Content = "设置" };
        var shortcuts = new Button { Content = "快捷键" };
        SelfUIControlStyles.StyleButton(clear, Theme, SelfUIButtonVariant.Secondary, SelfUIControlSize.Small);
        SelfUIControlStyles.StyleButton(settings, Theme, SelfUIButtonVariant.Secondary, SelfUIControlSize.Small);
        SelfUIControlStyles.StyleButton(shortcuts, Theme, SelfUIButtonVariant.Secondary, SelfUIControlSize.Small);
        clear.Click += (_, _) => ClearRequested?.Invoke(this, EventArgs.Empty);
        settings.Click += (_, _) => SettingsRequested?.Invoke(this, EventArgs.Empty);
        shortcuts.Click += (_, _) => ShortcutsRequested?.Invoke(this, EventArgs.Empty);
        row.Children.Add(clear);
        row.Children.Add(settings);
        row.Children.Add(shortcuts);
        Root.Children.Add(row);
    }
}

/// <summary>Native model selector.</summary>
public sealed class SelfUIChatComposerModelPicker : SelfUIBaseControl
{
    public SelfUIChatComposerModelPicker() => Refresh();
    public string? SelectedValue { get; set; }
    public IList<SelfUIChatChoice> Options { get; } = new List<SelfUIChatChoice>();
    public event EventHandler<string>? SelectionChanged;
    protected override void Build()
    {
        var combo = new ComboBox { MinWidth = 140 };
        SelfUIControlStyles.StyleComboBox(combo, Theme, SelfUIControlSize.Small);
        foreach (var option in Options)
        {
            combo.Items.Add(new ComboBoxItem { Content = option.Label, Tag = option.Value });
            if (option.Value == SelectedValue) combo.SelectedIndex = combo.Items.Count - 1;
        }
        combo.SelectionChanged += (_, _) =>
        {
            if (combo.SelectedItem is ComboBoxItem item && item.Tag is string value)
            {
                SelectedValue = value;
                SelectionChanged?.Invoke(this, value);
            }
        };
        AutomationProperties.SetName(combo, "模型");
        Root.Children.Add(combo);
    }
}

/// <summary>Native reasoning-speed selector.</summary>
public sealed class SelfUIChatComposerSpeedPicker : SelfUIBaseControl
{
    public SelfUIChatComposerSpeedPicker() => Refresh();
    public string? SelectedValue { get; set; }
    public IList<SelfUIChatChoice> Options { get; } = new List<SelfUIChatChoice>();
    public event EventHandler<string>? SelectionChanged;
    protected override void Build()
    {
        var combo = new ComboBox { MinWidth = 110 };
        SelfUIControlStyles.StyleComboBox(combo, Theme, SelfUIControlSize.Small);
        foreach (var option in Options)
        {
            combo.Items.Add(new ComboBoxItem { Content = option.Label, Tag = option.Value });
            if (option.Value == SelectedValue) combo.SelectedIndex = combo.Items.Count - 1;
        }
        combo.SelectionChanged += (_, _) =>
        {
            if (combo.SelectedItem is ComboBoxItem item && item.Tag is string value)
            {
                SelectedValue = value;
                SelectionChanged?.Invoke(this, value);
            }
        };
        AutomationProperties.SetName(combo, "思考速度");
        Root.Children.Add(combo);
    }
}

/// <summary>Native send, stop and retry controls for a run.</summary>
public sealed class SelfUIChatComposerRunActions : SelfUIBaseControl
{
    public SelfUIChatComposerRunActions() => Refresh();
    public bool Running { get; set; }
    public bool CanRetry { get; set; }
    public event EventHandler? SendRequested;
    public event EventHandler? StopRequested;
    public event EventHandler? RetryRequested;
    protected override void Build()
    {
        var row = new StackPanel { Orientation = Orientation.Horizontal, Spacing = SelfUITokens.SpaceXs };
        var primary = new Button { Content = Running ? "停止" : "发送" };
        SelfUIControlStyles.StyleButton(primary, Theme, Running ? SelfUIButtonVariant.Danger : SelfUIButtonVariant.Primary, SelfUIControlSize.Small);
        primary.Click += (_, _) => { if (Running) StopRequested?.Invoke(this, EventArgs.Empty); else SendRequested?.Invoke(this, EventArgs.Empty); };
        row.Children.Add(primary);
        if (CanRetry)
        {
            var retry = new Button { Content = "重试" };
            SelfUIControlStyles.StyleButton(retry, Theme, SelfUIButtonVariant.Secondary, SelfUIControlSize.Small);
            retry.Click += (_, _) => RetryRequested?.Invoke(this, EventArgs.Empty);
            row.Children.Add(retry);
        }
        Root.Children.Add(row);
    }
}

/// <summary>Native queued message list.</summary>
public sealed class SelfUIChatMessageQueue : SelfUIBaseControl
{
    public SelfUIChatMessageQueue() => Refresh();
    public IList<SelfUIChatMessageData> Messages { get; } = new List<SelfUIChatMessageData>();
    public event EventHandler<SelfUIChatMessageData>? RemoveRequested;
    protected override void Build()
    {
        var panel = new StackPanel { Spacing = SelfUITokens.SpaceXs };
        foreach (var message in Messages)
        {
            var row = new Grid { ColumnSpacing = SelfUITokens.SpaceSm, MinHeight = 36 };
            row.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            row.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            var text = MakeText(message.Content, SelfUITokens.FontSmall, SelfUITokens.WeightUi);
            text.VerticalAlignment = VerticalAlignment.Center;
            row.Children.Add(text);
            var remove = new Button { Content = "移除" };
            SelfUIControlStyles.StyleButton(remove, Theme, SelfUIButtonVariant.Ghost, SelfUIControlSize.Small);
            remove.Click += (_, _) => RemoveRequested?.Invoke(this, message);
            Grid.SetColumn(remove, 1);
            row.Children.Add(remove);
            panel.Children.Add(row);
        }
        if (Messages.Count == 0) panel.Children.Add(MakeText("没有排队消息", SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        Root.Children.Add(panel);
    }
}

/// <summary>Native inline message editor.</summary>
public sealed class SelfUIChatInlineMessageEdit : SelfUIBaseControl
{
    public SelfUIChatInlineMessageEdit() => Refresh();
    public string Value { get; set; } = string.Empty;
    public event EventHandler<string>? SaveRequested;
    public event EventHandler? CancelRequested;
    protected override void Build()
    {
        var panel = new StackPanel { Spacing = SelfUITokens.SpaceSm };
        var input = new TextBox { Text = Value, AcceptsReturn = true, TextWrapping = TextWrapping.Wrap, MinHeight = 80 };
        SelfUIControlStyles.StyleTextBox(input, Theme);
        input.MinHeight = 80;
        input.TextChanged += (_, _) => Value = input.Text;
        panel.Children.Add(input);
        var actions = new StackPanel { Orientation = Orientation.Horizontal, Spacing = SelfUITokens.SpaceSm };
        var save = new Button { Content = "保存" };
        var cancel = new Button { Content = "取消" };
        SelfUIControlStyles.StyleButton(save, Theme, SelfUIButtonVariant.Primary, SelfUIControlSize.Small);
        SelfUIControlStyles.StyleButton(cancel, Theme, SelfUIButtonVariant.Secondary, SelfUIControlSize.Small);
        save.Click += (_, _) => SaveRequested?.Invoke(this, Value);
        cancel.Click += (_, _) => CancelRequested?.Invoke(this, EventArgs.Empty);
        actions.Children.Add(save);
        actions.Children.Add(cancel);
        panel.Children.Add(actions);
        Root.Children.Add(MakePanel(panel, Theme.Colors.SurfaceSoftBrush, new Thickness(SelfUITokens.SpaceMd), SelfUITokens.RadiusControl));
    }
}
