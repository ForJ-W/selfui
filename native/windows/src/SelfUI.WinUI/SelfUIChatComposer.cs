using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using SelfUI.WinUI.Generated;

namespace SelfUI.WinUI;

/// <summary>Toggle between conversation and execution activity.</summary>
public sealed class SelfUIChatActivityViewButton : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    public SelfUIChatActivityViewButton() => Refresh();
    public bool IsOpen { get; set; }
    public bool HasUnread { get; set; }
    public event EventHandler? ToggleRequested;
    protected override void Build()
    {
        var label = IsOpen ? "关闭活动视图" : (HasUnread ? "查看活动，有聊天需要处理" : "查看活动");
        var iconGrid = new Grid { Width = 20, Height = 20 };
        iconGrid.Children.Add(SelfUIIcons.Create(SelfUIIconKind.Bell, 15, IsOpen ? Theme.Colors.InkBrush : Theme.Colors.MutedBrush));
        if (HasUnread)
        {
            iconGrid.Children.Add(new Border
            {
                Width = 6,
                Height = 6,
                CornerRadius = new CornerRadius(3),
                Background = Theme.Colors.ActivityBadgeBrush,
                HorizontalAlignment = HorizontalAlignment.Right,
                VerticalAlignment = VerticalAlignment.Top,
            });
        }
        var activeColor = Theme.Colors.Ink;
        var bg = IsOpen
            ? new SolidColorBrush(Windows.UI.Color.FromArgb(23, activeColor.R, activeColor.G, activeColor.B))
            : new SolidColorBrush(Microsoft.UI.Colors.Transparent);
        var iconBtn = new Button
        {
            Content = iconGrid,
            Width = 30,
            Height = 30,
            MinWidth = 30,
            MinHeight = 30,
            Padding = new Thickness(0),
            Background = bg,
            BorderThickness = new Thickness(0),
            CornerRadius = new CornerRadius(8),
            HorizontalAlignment = HorizontalAlignment.Center,
        };
        AutomationProperties.SetName(iconBtn, label);
        iconBtn.Click += (_, _) => ToggleRequested?.Invoke(this, EventArgs.Empty);
        Root.Children.Add(iconBtn);
    }
}

/// <summary>Native attachment collection with removal affordances.</summary>
public sealed class SelfUIChatAttachments : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    public SelfUIChatAttachments() => Refresh();
    public IList<SelfUIChatAttachment> Files { get; } = new List<SelfUIChatAttachment>();
    public IList<string> SampleCovers { get; } = new List<string>();
    public bool Removable { get; set; }
    public event EventHandler<SelfUIChatAttachment>? FileInvoked;
    public event EventHandler<SelfUIChatAttachment>? RemoveRequested;
    public event EventHandler<string>? SampleCoverRemoveRequested;
    protected override void Build()
    {
        if (SampleCovers.Count > 0)
        {
            var tiles = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 10 };
            foreach (var kind in SampleCovers)
            {
                var tileGrid = new Grid { Width = 88, Height = 64 };
                tileGrid.Children.Add(new Border
                {
                    CornerRadius = new CornerRadius(10),
                    BorderBrush = Theme.Colors.LineBrush,
                    BorderThickness = new Thickness(1),
                    Background = Theme.Colors.SurfaceSoftBrush,
                    Padding = new Thickness(3),
                    Child = SelfUIIcons.CreateSampleCover(kind, 80, 56),
                });
                if (Removable)
                {
                    var badge = new Button
                    {
                        Content = "×",
                        Width = 20,
                        Height = 20,
                        MinWidth = 20,
                        MinHeight = 20,
                        Padding = new Thickness(0),
                        CornerRadius = new CornerRadius(10),
                        Background = Theme.Colors.InkBrush,
                        Foreground = Theme.Colors.SurfaceBrush,
                        BorderThickness = new Thickness(0),
                        HorizontalAlignment = HorizontalAlignment.Right,
                        VerticalAlignment = VerticalAlignment.Top,
                        Margin = new Thickness(0, -4, -4, 0),
                    };
                    badge.Click += (_, _) => SampleCoverRemoveRequested?.Invoke(this, kind);
                    tileGrid.Children.Add(badge);
                }
                tiles.Children.Add(tileGrid);
            }
            Root.Children.Add(tiles);
            return;
        }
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
    protected override bool UsesAgentTheme => true;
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
    protected override bool UsesAgentTheme => true;
    public SelfUIChatVoiceWaveform() => Refresh();
    public IList<float> Levels { get; } = new List<float>();
    public double BarWidth { get; set; } = 2;
    public double HeightValue { get; set; } = 18;
    protected override void Build()
    {
        VerticalContentAlignment = VerticalAlignment.Center;
        Root.VerticalAlignment = VerticalAlignment.Center;
        Root.HorizontalAlignment = HorizontalAlignment.Center;
        var row = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 2, Height = HeightValue, VerticalAlignment = VerticalAlignment.Center, HorizontalAlignment = HorizontalAlignment.Center, Opacity = 0.62 };
        foreach (var level in Levels.TakeLast(32))
        {
            var normalized = Math.Clamp(level, 0f, 1f);
            row.Children.Add(new Border
            {
                Width = BarWidth,
                Height = 4 + normalized * 9,
                CornerRadius = new CornerRadius(BarWidth / 2),
                Background = Theme.Colors.InkBrush,
                VerticalAlignment = VerticalAlignment.Center,
            });
        }
        if (Levels.Count == 0)
        {
            var fallback = new[] { 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25 };
            foreach (var normalized in fallback)
            {
                row.Children.Add(new Border
                {
                    Width = BarWidth,
                    Height = 4 + normalized * 9,
                    CornerRadius = new CornerRadius(BarWidth / 2),
                    Background = Theme.Colors.InkBrush,
                    VerticalAlignment = VerticalAlignment.Center,
                });
            }
        }
        Root.Children.Add(row);
    }
}

/// <summary>Primary native voice recording action.</summary>
public sealed class SelfUIChatVoiceButton : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    public SelfUIChatVoiceButton() => Refresh();
    public SelfUIChatVoiceState State { get; set; } = new();
    public event EventHandler? ToggleRequested;
    protected override void Build()
    {
        var label = !State.Available ? "语音不可用" : State.Recording ? (State.Paused ? "取消" : "结束") : "语音";
        var fg = State.Recording && !State.Paused ? Theme.Colors.DangerBrush : Theme.Colors.MutedBrush;
        var row = new StackPanel { Orientation = Orientation.Horizontal, Spacing = SelfUITokens.SpaceXs };
        row.Children.Add(SelfUIIcons.Create(
            State.Recording ? (State.Paused ? SelfUIIconKind.X : SelfUIIconKind.Square) : SelfUIIconKind.AudioLines,
            14,
            fg));
        row.Children.Add(MakeText(label, SelfUITokens.FontSmall, SelfUITokens.WeightLabel, fg));
        var button = new Button { Content = row, IsEnabled = State.Available };
        SelfUIControlStyles.StyleButton(button, Theme, State.Recording && !State.Paused ? SelfUIButtonVariant.Danger : SelfUIButtonVariant.Ghost, SelfUIControlSize.Small);
        AutomationProperties.SetName(button, label);
        button.Click += (_, _) => ToggleRequested?.Invoke(this, EventArgs.Empty);
        Root.Children.Add(button);
    }
}

/// <summary>Native voice session controls and elapsed time.</summary>
public sealed class SelfUIChatVoiceControls : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    public SelfUIChatVoiceControls() => Refresh();
    public SelfUIChatVoiceState State { get; set; } = new();
    public event EventHandler? PauseRequested;
    public event EventHandler? StopRequested;
    public event EventHandler? CancelRequested;
    protected override void Build()
    {
        var elapsed = TimeSpan.FromMilliseconds(Math.Max(0, State.DurationMs));
        var row = new StackPanel { Orientation = Orientation.Horizontal, Spacing = SelfUITokens.SpaceSm, VerticalAlignment = VerticalAlignment.Center, HorizontalAlignment = HorizontalAlignment.Center };
        if (State.Recording)
        {
            var mic = new SelfUIButton { Text = State.Paused ? "取消静音" : "静音", LeadingIcon = State.Paused ? SelfUIIconKind.VolumeX : SelfUIIconKind.Mic, IconOnly = true, Variant = State.Paused ? SelfUIButtonVariant.Secondary : SelfUIButtonVariant.Ghost, Size = SelfUIControlSize.Small, IsEnabled = State.Recording, VerticalAlignment = VerticalAlignment.Center };
            var speaker = new SelfUIButton { Text = "扬声器", LeadingIcon = SelfUIIconKind.Volume2, IconOnly = true, Variant = SelfUIButtonVariant.Ghost, Size = SelfUIControlSize.Small, IsEnabled = State.Recording, VerticalAlignment = VerticalAlignment.Center };
            mic.Clicked += (_, _) => PauseRequested?.Invoke(this, EventArgs.Empty);
            speaker.Clicked += (_, _) => CancelRequested?.Invoke(this, EventArgs.Empty);
            row.Children.Add(mic);
            row.Children.Add(speaker);
            var timer = MakeText(elapsed.ToString(@"m\:ss"), SelfUITokens.FontUi, SelfUITokens.WeightLabel, Theme.Colors.MutedBrush);
            timer.VerticalAlignment = VerticalAlignment.Center;
            row.Children.Add(timer);
            var stopRow = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 6, VerticalAlignment = VerticalAlignment.Center };
            stopRow.Children.Add(MakeText("结束", SelfUITokens.FontSmall, SelfUITokens.WeightLabel, Theme.Colors.OnAccentBrush));
            var miniBars = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 2, VerticalAlignment = VerticalAlignment.Center };
            foreach (var level in (State.Levels ?? Array.Empty<float>()).Take(5))
            {
                miniBars.Children.Add(new Border
                {
                    Width = 2,
                    Height = Math.Max(4, 14 * Math.Clamp(level, 0f, 1f)),
                    CornerRadius = new CornerRadius(1),
                    Background = Theme.Colors.OnAccentBrush,
                    VerticalAlignment = VerticalAlignment.Center,
                });
            }
            stopRow.Children.Add(miniBars);
            var stopBtn = new Button { Content = stopRow, Height = 32, Padding = new Thickness(14, 0, 14, 0), CornerRadius = new CornerRadius(16), Background = Theme.Colors.AccentBrush, BorderThickness = new Thickness(0), VerticalAlignment = VerticalAlignment.Center, VerticalContentAlignment = VerticalAlignment.Center };
            stopBtn.Click += (_, _) => StopRequested?.Invoke(this, EventArgs.Empty);
            row.Children.Add(stopBtn);
        }
        else
        {
            var start = new SelfUIButton { Text = "开始通话", LeadingIcon = SelfUIIconKind.Mic, Variant = SelfUIButtonVariant.Primary, Size = SelfUIControlSize.Small, IsEnabled = State.Available };
            start.Clicked += (_, _) => PauseRequested?.Invoke(this, EventArgs.Empty);
            row.Children.Add(start);
        }
        Root.Children.Add(row);
    }
}

/// <summary>Complete native voice session surface.</summary>
public sealed class SelfUIChatVoiceSession : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    public SelfUIChatVoiceSession() => Refresh();
    public SelfUIChatVoiceState State { get; set; } = new();
    public event EventHandler? ToggleRequested;
    public event EventHandler? PauseRequested;
    public event EventHandler? StopRequested;
    public event EventHandler? CancelRequested;
    protected override void Build()
    {
        var panel = new StackPanel { Spacing = SelfUITokens.SpaceMd };
        var topRow = new Grid { ColumnSpacing = SelfUITokens.SpaceSm };
        topRow.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        topRow.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        topRow.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        var tagRow = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 10, VerticalAlignment = VerticalAlignment.Center };
        tagRow.Children.Add(new Border
        {
            Width = 34,
            Height = 34,
            CornerRadius = new CornerRadius(17),
            Background = Theme.Colors.SurfaceSoftBrush,
            BorderBrush = Theme.Colors.LineBrush,
            BorderThickness = new Thickness(1),
            Child = SelfUIIcons.Create(SelfUIIconKind.AudioLines, 16, Theme.Colors.InkBrush),
        });
        var tagText = new StackPanel { Spacing = 0, VerticalAlignment = VerticalAlignment.Center };
        tagText.Children.Add(MakeText("VOICE", 10, SelfUITokens.WeightLabel, Theme.Colors.MutedBrush));
        tagText.Children.Add(MakeText("独立语音预览", SelfUITokens.FontUi, SelfUITokens.WeightStrong, Theme.Colors.InkBrush));
        tagRow.Children.Add(tagText);
        topRow.Children.Add(tagRow);
        var close = new SelfUIButton { Text = "关闭", LeadingIcon = SelfUIIconKind.X, IconOnly = true, Variant = SelfUIButtonVariant.Ghost, Size = SelfUIControlSize.Small };
        close.Clicked += (_, _) => CancelRequested?.Invoke(this, EventArgs.Empty);
        Grid.SetColumn(close, 2);
        topRow.Children.Add(close);
        panel.Children.Add(topRow);
        panel.Children.Add(new Border { Height = 1, Background = Theme.Colors.LineBrush });

        var center = new StackPanel { Spacing = SelfUITokens.SpaceSm, HorizontalAlignment = HorizontalAlignment.Center, Margin = new Thickness(0, 14, 0, 10) };
        var waveform = new SelfUIChatVoiceWaveform { BarWidth = 2, HeightValue = 18, HorizontalAlignment = HorizontalAlignment.Center, VerticalAlignment = VerticalAlignment.Center };
        if (State.Levels is not null)
        {
            foreach (var level in State.Levels) waveform.Levels.Add(level);
        }
        var orb = new Border
        {
            Width = 100,
            Height = 100,
            CornerRadius = new CornerRadius(50),
            Background = new SolidColorBrush(Windows.UI.Color.FromArgb(12, Theme.Colors.Ink.R, Theme.Colors.Ink.G, Theme.Colors.Ink.B)),
            HorizontalAlignment = HorizontalAlignment.Center,
            Child = new Border
            {
                Width = 68,
                Height = 68,
                CornerRadius = new CornerRadius(34),
                Background = Theme.Colors.SurfaceBrush,
                BorderBrush = Theme.Colors.LineBrush,
                BorderThickness = new Thickness(1),
                HorizontalAlignment = HorizontalAlignment.Center,
                VerticalAlignment = VerticalAlignment.Center,
                Child = waveform,
            },
        };
        center.Children.Add(orb);
        var headline = MakeText("开始说话吧", 20, SelfUITokens.WeightStrong);
        headline.HorizontalAlignment = HorizontalAlignment.Center;
        center.Children.Add(headline);
        var sub = MakeText(State.Recording ? "语音对话进行中；实时音频仅在当前会话使用。" : "你的语音会实时转写到这里；需要时也可以改用文字。", SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush);
        sub.HorizontalAlignment = HorizontalAlignment.Center;
        sub.TextAlignment = TextAlignment.Center;
        center.Children.Add(sub);
        if (State.Recording)
        {
            var controls = new SelfUIChatVoiceControls { State = State };
            controls.PauseRequested += (_, _) => PauseRequested?.Invoke(this, EventArgs.Empty);
            controls.StopRequested += (_, _) => StopRequested?.Invoke(this, EventArgs.Empty);
            controls.CancelRequested += (_, _) => CancelRequested?.Invoke(this, EventArgs.Empty);
            center.Children.Add(controls);
        }
        panel.Children.Add(center);

        var textInputGrid = new Grid { ColumnSpacing = 8 };
        textInputGrid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        textInputGrid.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        var textInput = new TextBox
        {
            PlaceholderText = "在语音聊天中发送文字…",
            AcceptsReturn = true,
            TextWrapping = TextWrapping.Wrap,
            MinHeight = 84,
            VerticalAlignment = VerticalAlignment.Stretch,
        };
        SelfUIControlStyles.StyleTransparentComposerTextBox(textInput, Theme);
        textInputGrid.Children.Add(textInput);
        var send = new SelfUIButton { Text = "发送", LeadingIcon = SelfUIIconKind.ArrowUp, IconOnly = true, Variant = SelfUIButtonVariant.Secondary, Size = SelfUIControlSize.Small, IsEnabled = false, VerticalAlignment = VerticalAlignment.Bottom };
        Grid.SetColumn(send, 1);
        textInputGrid.Children.Add(send);
        panel.Children.Add(new Border
        {
            MaxWidth = 704,
            HorizontalAlignment = HorizontalAlignment.Stretch,
            Background = Theme.Colors.SurfaceBrush,
            BorderBrush = Theme.Colors.LineBrush,
            BorderThickness = new Thickness(1),
            CornerRadius = new CornerRadius(18),
            Padding = new Thickness(14, 10, 10, 10),
            Child = textInputGrid,
        });

        var noteRow = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 6, HorizontalAlignment = HorizontalAlignment.Center };
        noteRow.Children.Add(SelfUIIcons.Create(SelfUIIconKind.Check, 13, Theme.Colors.SuccessBrush));
        noteRow.Children.Add(MakeText("语音内容仅作为当前会话的输入；传输与保存由宿主管理。", SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        panel.Children.Add(noteRow);

        Root.Children.Add(MakePanel(panel, Theme.Colors.SurfaceBrush, new Thickness(SelfUITokens.SpaceLg), SelfUITokens.RadiusPanel));
    }
}

/// <summary>Native chat composer. Transport, validation and persistence are host-owned.</summary>
public sealed class SelfUIChatComposer : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    public SelfUIChatComposer() => Refresh();
    public string Value { get; set; } = string.Empty;
    public string Placeholder { get; set; } = "输入消息";
    public bool IsBusy { get; set; }
    public bool IsEnabledValue { get; set; } = true;
    public bool SingleRowPill { get; set; } = false;
    public FrameworkElement? Leading { get; set; }
    public FrameworkElement? Actions { get; set; }
    public FrameworkElement? Attachments { get; set; }
    public event EventHandler? SendRequested;
    public event EventHandler? StopRequested;
    public event EventHandler? ValueChanged;

    protected override void Build()
    {
        var send = new SelfUIButton
        {
            Text = IsBusy ? "停止" : "发送",
            LeadingIcon = IsBusy ? SelfUIIconKind.Square : SelfUIIconKind.ArrowUp,
            IconOnly = true,
            Variant = SelfUIButtonVariant.Primary,
            Size = SelfUIControlSize.Small,
            VerticalAlignment = VerticalAlignment.Center,
        };
        send.Clicked += (_, _) => { if (IsBusy) StopRequested?.Invoke(this, EventArgs.Empty); else SendRequested?.Invoke(this, EventArgs.Empty); };

        if (SingleRowPill)
        {
            var pill = new Grid { ColumnSpacing = SelfUITokens.SpaceSm };
            pill.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            pill.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            pill.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            pill.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            if (Leading is not null) { Leading.VerticalAlignment = VerticalAlignment.Center; pill.Children.Add(Leading); }
            var lineInput = new TextBox
            {
                Text = Value,
                PlaceholderText = Placeholder,
                AcceptsReturn = false,
                MinHeight = 32,
                Padding = new Thickness(4, 5, 4, 5),
                VerticalAlignment = VerticalAlignment.Center,
                IsEnabled = IsEnabledValue && !IsBusy,
            };
            SelfUIControlStyles.StyleTransparentComposerTextBox(lineInput, Theme);
            lineInput.TextChanged += (_, _) => { Value = lineInput.Text; ValueChanged?.Invoke(this, EventArgs.Empty); };
            Grid.SetColumn(lineInput, 1);
            pill.Children.Add(lineInput);
            if (Actions is not null) { Actions.VerticalAlignment = VerticalAlignment.Center; Grid.SetColumn(Actions, 2); pill.Children.Add(Actions); }
            Grid.SetColumn(send, 3);
            pill.Children.Add(send);
            var pillBorder = new Border
            {
                Background = Theme.Colors.ComposerSurfaceBrush,
                BorderBrush = Theme.Colors.LineBrush,
                BorderThickness = new Thickness(1),
                CornerRadius = new CornerRadius(24),
                Padding = new Thickness(12, 6, 8, 6),
                Child = pill,
            };
            ApplyShadow(pillBorder);
            Root.Children.Add(pillBorder);
            return;
        }

        var entity = new StackPanel { Spacing = 6 };
        if (Attachments is not null) entity.Children.Add(Attachments);
        var input = new TextBox
        {
            Text = Value,
            PlaceholderText = Placeholder,
            AcceptsReturn = true,
            TextWrapping = TextWrapping.Wrap,
            MinHeight = 32,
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
        if (Actions is not null) { Actions.HorizontalAlignment = HorizontalAlignment.Right; Actions.VerticalAlignment = VerticalAlignment.Center; Grid.SetColumn(Actions, 1); footer.Children.Add(Actions); }
        Grid.SetColumn(send, 2);
        footer.Children.Add(send);
        entity.Children.Add(footer);
        var composerBorder = new Border
        {
            Background = Theme.Colors.ComposerSurfaceBrush,
            BorderBrush = Theme.Colors.LineBrush,
            BorderThickness = new Thickness(1),
            CornerRadius = new CornerRadius(SelfUITokens.RadiusComposer),
            Padding = new Thickness(14, 10, 12, 8),
            Child = entity,
        };
        ApplyShadow(composerBorder);
        Root.Children.Add(composerBorder);
    }
}

/// <summary>Native attachment source menu for the composer.</summary>
public sealed class SelfUIChatComposerAttachmentsMenu : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    public SelfUIChatComposerAttachmentsMenu() => Refresh();
    public event EventHandler? FilesRequested;
    public event EventHandler? PhotosRequested;
    public event EventHandler? CameraRequested;
    protected override void Build()
    {
        var flyout = new MenuFlyout();
        SelfUIControlStyles.StyleMenuFlyout(flyout, Theme);
        var files = new MenuFlyoutItem { Text = "文件" };
        var photos = new MenuFlyoutItem { Text = "照片" };
        var camera = new MenuFlyoutItem { Text = "相机" };
        files.Click += (_, _) => FilesRequested?.Invoke(this, EventArgs.Empty);
        photos.Click += (_, _) => PhotosRequested?.Invoke(this, EventArgs.Empty);
        camera.Click += (_, _) => CameraRequested?.Invoke(this, EventArgs.Empty);
        flyout.Items.Add(files);
        flyout.Items.Add(photos);
        flyout.Items.Add(camera);
        var trigger = new Button
        {
            Content = SelfUIIcons.Create(SelfUIIconKind.Plus, 16, Theme.Colors.InkBrush),
            Flyout = flyout,
            Width = 32,
            Height = 32,
            MinWidth = 32,
            MinHeight = 32,
            Padding = new Thickness(0),
            Background = new SolidColorBrush(Microsoft.UI.Colors.Transparent),
            BorderThickness = new Thickness(0),
            CornerRadius = new CornerRadius(16),
            HorizontalAlignment = HorizontalAlignment.Left,
        };
        SelfUITheme.SetResourceBrush(trigger.Resources, "ButtonBackgroundPointerOver", Theme.Colors.SurfaceSoft);
        AutomationProperties.SetName(trigger, "添加附件");
        Root.Children.Add(trigger);
    }
}

/// <summary>Native dictation action for the composer.</summary>
public sealed class SelfUIChatComposerDictationButton : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    public SelfUIChatComposerDictationButton() => Refresh();
    public bool Recording { get; set; }
    public bool Available { get; set; } = true;
    public event EventHandler? ToggleRequested;
    protected override void Build()
    {
        var button = new SelfUIButton
        {
            Text = Recording ? "停止听写" : "听写",
            LeadingIcon = Recording ? SelfUIIconKind.Square : SelfUIIconKind.Mic,
            Variant = Recording ? SelfUIButtonVariant.Danger : SelfUIButtonVariant.Ghost,
            Size = SelfUIControlSize.Small,
            IsEnabled = Available,
            HorizontalAlignment = HorizontalAlignment.Left,
        };
        button.Clicked += (_, _) => ToggleRequested?.Invoke(this, EventArgs.Empty);
        Root.Children.Add(button);
    }
}

/// <summary>Native composer overflow menu.</summary>
public sealed class SelfUIChatComposerMenu : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    public SelfUIChatComposerMenu() => Refresh();
    public event EventHandler? ClearRequested;
    public event EventHandler? SettingsRequested;
    public event EventHandler? ShortcutsRequested;
    protected override void Build()
    {
        var row = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 5, VerticalAlignment = VerticalAlignment.Center };
        row.Children.Add(SelfUIIcons.Create(SelfUIIconKind.Folder, 13, Theme.Colors.MutedBrush));
        row.Children.Add(MakeText("本机", SelfUITokens.FontSmall, SelfUITokens.WeightLabel, Theme.Colors.InkBrush));
        row.Children.Add(SelfUIIcons.Create(SelfUIIconKind.ChevronDown, 12, Theme.Colors.MutedBrush));
        var flyout = new MenuFlyout();
        SelfUIControlStyles.StyleMenuFlyout(flyout, Theme);
        var clear = new MenuFlyoutItem { Text = "清空" };
        var settings = new MenuFlyoutItem { Text = "设置" };
        var shortcuts = new MenuFlyoutItem { Text = "快捷键" };
        clear.Click += (_, _) => ClearRequested?.Invoke(this, EventArgs.Empty);
        settings.Click += (_, _) => SettingsRequested?.Invoke(this, EventArgs.Empty);
        shortcuts.Click += (_, _) => ShortcutsRequested?.Invoke(this, EventArgs.Empty);
        flyout.Items.Add(clear);
        flyout.Items.Add(settings);
        flyout.Items.Add(shortcuts);
        var trigger = new Button
        {
            Content = row,
            Flyout = flyout,
            MinHeight = 28,
            Padding = new Thickness(8, 4, 8, 4),
            Background = new SolidColorBrush(Microsoft.UI.Colors.Transparent),
            BorderThickness = new Thickness(0),
            CornerRadius = new CornerRadius(7),
            HorizontalAlignment = HorizontalAlignment.Left,
        };
        SelfUITheme.SetResourceBrush(trigger.Resources, "ButtonBackgroundPointerOver", Theme.Colors.SurfaceSoft);
        AutomationProperties.SetName(trigger, "输入菜单");
        Root.Children.Add(trigger);
    }
}

/// <summary>Native model selector.</summary>
public sealed class SelfUIChatComposerModelPicker : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    public SelfUIChatComposerModelPicker() => Refresh();
    public string? SelectedValue { get; set; }
    public IList<SelfUIChatChoice> Options { get; } = new List<SelfUIChatChoice>();
    public event EventHandler<string>? SelectionChanged;
    protected override void Build()
    {
        var current = Options.FirstOrDefault(o => o.Value == SelectedValue)?.Label ?? Options.FirstOrDefault()?.Label ?? "模型";
        var row = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 4, VerticalAlignment = VerticalAlignment.Center };
        row.Children.Add(MakeText(current, SelfUITokens.FontSmall, SelfUITokens.WeightLabel, Theme.Colors.MutedBrush));
        row.Children.Add(SelfUIIcons.Create(SelfUIIconKind.ChevronDown, 12, Theme.Colors.MutedBrush));
        var flyout = new MenuFlyout();
        SelfUIControlStyles.StyleMenuFlyout(flyout, Theme);
        foreach (var option in Options)
        {
            var item = new MenuFlyoutItem { Text = option.Label };
            item.Click += (_, _) =>
            {
                SelectedValue = option.Value;
                SelectionChanged?.Invoke(this, option.Value);
                Refresh();
            };
            flyout.Items.Add(item);
        }
        var button = new Button
        {
            Content = row,
            Flyout = flyout,
            MinHeight = 28,
            Padding = new Thickness(8, 4, 8, 4),
            Background = new SolidColorBrush(Microsoft.UI.Colors.Transparent),
            BorderThickness = new Thickness(0),
            CornerRadius = new CornerRadius(7),
        };
        SelfUITheme.SetResourceBrush(button.Resources, "ButtonBackgroundPointerOver", Theme.Colors.SurfaceSoft);
        SelfUITheme.SetResourceBrush(button.Resources, "ButtonBackgroundPressed", Theme.Colors.SurfaceSoft);
        AutomationProperties.SetName(button, "模型");
        Root.Children.Add(button);
    }
}

/// <summary>Native reasoning-speed selector.</summary>
public sealed class SelfUIChatComposerSpeedPicker : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    public SelfUIChatComposerSpeedPicker() => Refresh();
    public string? SelectedValue { get; set; }
    public IList<SelfUIChatChoice> Options { get; } = new List<SelfUIChatChoice>();
    public event EventHandler<string>? SelectionChanged;
    protected override void Build()
    {
        var current = Options.FirstOrDefault(o => o.Value == SelectedValue)?.Label ?? Options.FirstOrDefault()?.Label ?? "Standard";
        var row = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 4, VerticalAlignment = VerticalAlignment.Center };
        row.Children.Add(SelfUIIcons.Create(SelfUIIconKind.Zap, 13, Theme.Colors.MutedBrush));
        row.Children.Add(MakeText(current, SelfUITokens.FontSmall, SelfUITokens.WeightLabel, Theme.Colors.MutedBrush));
        row.Children.Add(SelfUIIcons.Create(SelfUIIconKind.ChevronDown, 12, Theme.Colors.MutedBrush));
        var flyout = new MenuFlyout();
        SelfUIControlStyles.StyleMenuFlyout(flyout, Theme);
        foreach (var option in Options)
        {
            var item = new MenuFlyoutItem { Text = option.Label };
            item.Click += (_, _) =>
            {
                SelectedValue = option.Value;
                SelectionChanged?.Invoke(this, option.Value);
                Refresh();
            };
            flyout.Items.Add(item);
        }
        var button = new Button
        {
            Content = row,
            Flyout = flyout,
            MinHeight = 28,
            Padding = new Thickness(8, 4, 8, 4),
            Background = new SolidColorBrush(Microsoft.UI.Colors.Transparent),
            BorderThickness = new Thickness(0),
            CornerRadius = new CornerRadius(7),
        };
        SelfUITheme.SetResourceBrush(button.Resources, "ButtonBackgroundPointerOver", Theme.Colors.SurfaceSoft);
        SelfUITheme.SetResourceBrush(button.Resources, "ButtonBackgroundPressed", Theme.Colors.SurfaceSoft);
        AutomationProperties.SetName(button, "思考速度");
        Root.Children.Add(button);
    }
}

/// <summary>Native send, stop and retry controls for a run.</summary>
public sealed class SelfUIChatComposerRunActions : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    public SelfUIChatComposerRunActions() => Refresh();
    public bool Running { get; set; }
    public bool CanRetry { get; set; }
    public event EventHandler? SendRequested;
    public event EventHandler? StopRequested;
    public event EventHandler? RetryRequested;
    protected override void Build()
    {
        var bar = new Grid { ColumnSpacing = SelfUITokens.SpaceSm };
        bar.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        bar.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        var row = new StackPanel { Orientation = Orientation.Horizontal, Spacing = SelfUITokens.SpaceXs, VerticalAlignment = VerticalAlignment.Center };
        if (CanRetry)
        {
            var retry = new SelfUIButton { Text = "重试", LeadingIcon = SelfUIIconKind.RotateCw, Variant = SelfUIButtonVariant.Secondary, Size = SelfUIControlSize.Small };
            retry.Clicked += (_, _) => RetryRequested?.Invoke(this, EventArgs.Empty);
            row.Children.Add(retry);
        }
        var primary = new Button
        {
            Content = SelfUIIcons.Create(Running ? SelfUIIconKind.Square : SelfUIIconKind.ArrowUp, 14, Theme.Colors.OnAccentBrush),
            Width = 30,
            Height = 30,
            MinWidth = 30,
            MinHeight = 30,
            Padding = new Thickness(0),
            CornerRadius = new CornerRadius(15),
            Background = Running ? Theme.Colors.DangerBrush : Theme.Colors.AccentBrush,
            BorderThickness = new Thickness(0),
        };
        AutomationProperties.SetName(primary, Running ? "停止" : "发送");
        primary.Click += (_, _) => { if (Running) StopRequested?.Invoke(this, EventArgs.Empty); else SendRequested?.Invoke(this, EventArgs.Empty); };
        row.Children.Add(primary);
        Grid.SetColumn(row, 1);
        bar.Children.Add(row);
        Root.Children.Add(new Border
        {
            Background = Theme.Colors.ComposerSurfaceBrush,
            BorderBrush = Theme.Colors.LineBrush,
            BorderThickness = new Thickness(1),
            CornerRadius = new CornerRadius(24),
            Padding = new Thickness(12, 8, 8, 8),
            MinHeight = 46,
            Child = bar,
        });
    }
}

/// <summary>Native queued message list.</summary>
public sealed class SelfUIChatMessageQueue : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    public SelfUIChatMessageQueue() => Refresh();
    public IList<SelfUIChatMessageData> Messages { get; } = new List<SelfUIChatMessageData>();
    public bool Paused { get; set; } = true;
    public event EventHandler? ResumeRequested;
    public event EventHandler<SelfUIChatMessageData>? RemoveRequested;
    protected override void Build()
    {
        var panel = new StackPanel { Spacing = 0 };
        if (Paused && Messages.Count > 0)
        {
            var head = new Grid { Padding = new Thickness(12, 8, 12, 8) };
            head.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            head.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            var label = MakeText("队列因回复中断而暂停", SelfUITokens.FontSmall, SelfUITokens.WeightLabel, Theme.Colors.MutedBrush);
            label.VerticalAlignment = VerticalAlignment.Center;
            head.Children.Add(label);
            var resume = new SelfUIButton { Text = "继续发送", Variant = SelfUIButtonVariant.Ghost, Size = SelfUIControlSize.Small };
            resume.Clicked += (_, _) => ResumeRequested?.Invoke(this, EventArgs.Empty);
            Grid.SetColumn(resume, 1);
            head.Children.Add(resume);
            panel.Children.Add(head);
            panel.Children.Add(new Border { Height = 1, Background = Theme.Colors.LineBrush });
        }
        for (var i = 0; i < Messages.Count; i++)
        {
            var message = Messages[i];
            if (i > 0) panel.Children.Add(new Border { Height = 1, Background = Theme.Colors.LineBrush });
            var row = new Grid { ColumnSpacing = SelfUITokens.SpaceSm, MinHeight = 40, Padding = new Thickness(12, 6, 8, 6) };
            row.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            row.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            row.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            var icon = SelfUIIcons.Create(SelfUIIconKind.ListEnd, 14, Theme.Colors.MutedBrush);
            icon.VerticalAlignment = VerticalAlignment.Center;
            row.Children.Add(icon);
            var text = MakeText(message.Content, SelfUITokens.FontSmall, SelfUITokens.WeightUi);
            text.VerticalAlignment = VerticalAlignment.Center;
            Grid.SetColumn(text, 1);
            row.Children.Add(text);
            var remove = new SelfUIButton { Text = "移除", LeadingIcon = SelfUIIconKind.Ellipsis, IconOnly = true, Variant = SelfUIButtonVariant.Ghost, Size = SelfUIControlSize.Small };
            remove.Clicked += (_, _) => RemoveRequested?.Invoke(this, message);
            Grid.SetColumn(remove, 2);
            row.Children.Add(remove);
            panel.Children.Add(row);
        }
        if (Messages.Count == 0)
        {
            var empty = MakeText("没有排队消息", SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush);
            empty.Margin = new Thickness(12, 10, 12, 10);
            panel.Children.Add(empty);
        }
        Root.Children.Add(new Border
        {
            Background = Theme.Colors.SurfaceBrush,
            BorderBrush = Theme.Colors.LineBrush,
            BorderThickness = new Thickness(1),
            CornerRadius = new CornerRadius(SelfUITokens.RadiusPanel),
            Child = panel,
        });
    }
}

/// <summary>Native inline message editor.</summary>
public sealed class SelfUIChatInlineMessageEdit : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    public SelfUIChatInlineMessageEdit() => Refresh();
    public string Value { get; set; } = string.Empty;
    public string? InitialValue { get; set; }
    public event EventHandler<string>? SaveRequested;
    public event EventHandler? CancelRequested;
    protected override void Build()
    {
        var baseline = (InitialValue ?? Value).Trim();
        var panel = new StackPanel { Spacing = SelfUITokens.SpaceSm };
        var input = new TextBox { Text = Value, AcceptsReturn = true, TextWrapping = TextWrapping.Wrap, MinHeight = 56, Padding = new Thickness(4, 4, 4, 4) };
        SelfUIControlStyles.StyleTransparentComposerTextBox(input, Theme);
        input.MinHeight = 56;
        panel.Children.Add(input);
        var actions = new StackPanel { Orientation = Orientation.Horizontal, Spacing = SelfUITokens.SpaceSm, HorizontalAlignment = HorizontalAlignment.Right };
        var cancel = new Button { Content = "取消" };
        var save = new Button { Content = "发送" };
        SelfUIControlStyles.StyleButton(cancel, Theme, SelfUIButtonVariant.Secondary, SelfUIControlSize.Small);
        SelfUIControlStyles.StyleButton(save, Theme, SelfUIButtonVariant.Primary, SelfUIControlSize.Small);
        void SyncSaveState()
        {
            var valid = !string.IsNullOrWhiteSpace(Value) && Value.Trim() != baseline;
            save.IsEnabled = valid;
            save.Opacity = valid ? 1.0 : 0.5;
        }
        input.TextChanged += (_, _) =>
        {
            Value = input.Text;
            SyncSaveState();
        };
        SyncSaveState();
        cancel.Click += (_, _) => CancelRequested?.Invoke(this, EventArgs.Empty);
        save.Click += (_, _) => SaveRequested?.Invoke(this, Value);
        actions.Children.Add(cancel);
        actions.Children.Add(save);
        panel.Children.Add(actions);
        Root.Children.Add(new Border
        {
            Background = Theme.Colors.BubbleBrush,
            BorderThickness = new Thickness(0),
            CornerRadius = new CornerRadius(24),
            Padding = new Thickness(14, 12, 12, 12),
            Child = panel,
        });
    }
}
