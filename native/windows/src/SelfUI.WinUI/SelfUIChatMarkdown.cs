using Markdig;
using Markdig.Extensions.EmphasisExtras;
using Markdig.Extensions.Tables;
using Markdig.Extensions.TaskLists;
using Markdig.Syntax;
using Markdig.Syntax.Inlines;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Documents;
using Microsoft.UI.Xaml.Media;
using SelfUI.WinUI.Generated;
using Windows.UI.Text;
using Block = Markdig.Syntax.Block;
using Inline = Microsoft.UI.Xaml.Documents.Inline;

namespace SelfUI.WinUI;

/// <summary>Selectable native CommonMark/GFM content. Links are handed to the host only on activation.</summary>
public sealed class SelfUIChatMarkdown : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    private static readonly MarkdownPipeline Pipeline = new MarkdownPipelineBuilder()
        .UsePipeTables().UseTaskLists().UseEmphasisExtras(EmphasisExtraOptions.Strikethrough).UseAutoLinks().Build();
    public static readonly DependencyProperty TextProperty = DependencyProperty.Register(nameof(Text), typeof(string), typeof(SelfUIChatMarkdown),
        new PropertyMetadata(string.Empty, (o, _) => ((SelfUIChatMarkdown)o).Refresh()));
    public string Text { get => (string)GetValue(TextProperty); set => SetValue(TextProperty, value); }
    public bool LightCodeSnippet { get; set; }
    public Action<string>? OnLink { get; set; }
    public Action<string>? OnCopy { get; set; }
    protected override void Build() => AddBlocks(Root, Markdown.Parse(Text ?? "", Pipeline));

    private static bool Allowed(string? raw)
    {
        if (string.IsNullOrEmpty(raw) || raw.Any(c => c <= ' ' || c == '\u007f' || c == '\\') || !Uri.TryCreate(raw, UriKind.Absolute, out var u)) return false;
        if (u.Scheme == "mailto") return !string.IsNullOrWhiteSpace(raw[7..].Split('?')[0]) && raw[7] != '/';
        if (u.Scheme is not ("https" or "http") || !raw.StartsWith(u.Scheme + "://", StringComparison.OrdinalIgnoreCase) || u.Host.Length == 0) return false;
        return !raw[(u.Scheme.Length + 3)..].Split('/', '?', '#')[0].Contains('@');
    }

    private void AddBlocks(Panel parent, ContainerBlock container)
    {
        foreach (var block in container)
        {
            switch (block)
            {
                case Markdig.Syntax.CodeBlock code:
                    parent.Children.Add(new SelfUICodeBlock { Code = code.Lines.ToString(), LanguageLabel = (code as FencedCodeBlock)?.Info?.Split(' ')[0], LightSnippet = LightCodeSnippet, Snippet = true, OnCopy = OnCopy }); break;
                case ParagraphBlock or HeadingBlock:
                    var leaf = (LeafBlock)block;
                    var heading = block as HeadingBlock;
                    var headingSize = heading?.Level switch { 1 => 18, 2 => 16, 3 => 15, _ => 14 };
                    var text = MakeText("", heading == null ? SelfUITokens.FontBody : headingSize,
                        heading == null ? SelfUITokens.WeightUi : SelfUITokens.WeightStrong);
                    if (heading != null) AutomationProperties.SetHeadingLevel(text, (AutomationHeadingLevel)heading.Level);
                    text.IsTextSelectionEnabled = true;
                    if (leaf.Inline != null) AddInlines(text.Inlines, leaf.Inline);
                    parent.Children.Add(text); break;
                case QuoteBlock quote:
                    var quoted = new StackPanel { Padding = new Thickness(12, 0, 0, 0), Spacing = SelfUITokens.SpaceXs };
                    AddBlocks(quoted, quote);
                    parent.Children.Add(new Border { BorderBrush = Theme.Colors.LineBrush, BorderThickness = new Thickness(3, 0, 0, 0), Child = quoted }); break;
                case ListBlock list:
                    var n = int.TryParse(list.OrderedStart, out var start) ? start : 1;
                    foreach (var item in list.OfType<ListItemBlock>())
                    {
                        var row = new Grid();
                        row.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto }); row.ColumnDefinitions.Add(new ColumnDefinition());
                        var task = (item.FirstOrDefault() as ParagraphBlock)?.Inline?.FirstChild as TaskList;
                        if (task != null)
                        {
                            var box = new Border
                            {
                                Width = 13,
                                Height = 13,
                                CornerRadius = new CornerRadius(3),
                                BorderThickness = new Thickness(1),
                                BorderBrush = Theme.Colors.LineStrongBrush,
                                Background = task.Checked ? Theme.Colors.MutedBrush : Theme.Colors.SurfaceBrush,
                                Margin = new Thickness(12, 4, 6, 0),
                                VerticalAlignment = VerticalAlignment.Top,
                                Child = task.Checked ? SelfUIIcons.Create(SelfUIIconKind.Check, 9, Theme.Colors.SurfaceBrush, strokeWidth: 2.2) : null,
                            };
                            row.Children.Add(box);
                        }
                        else
                        {
                            var marker = MakeText(list.IsOrdered ? $"{n}." : "•");
                            marker.Margin = new Thickness(8, 0, 8, 0);
                            row.Children.Add(marker);
                        }
                        n++;
                        var body = new StackPanel(); Grid.SetColumn(body, 1); AddBlocks(body, item); row.Children.Add(body); parent.Children.Add(row);
                    }
                    break;
                case Table table:
                    var grid = new Grid { HorizontalAlignment = HorizontalAlignment.Left };
                    var rowCount = table.OfType<TableRow>().Count();
                    var r = 0;
                    foreach (var row in table.OfType<TableRow>())
                    {
                        grid.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto }); var c = 0;
                        foreach (var cell in row.OfType<TableCell>())
                        {
                            if (c == grid.ColumnDefinitions.Count) grid.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
                            var body = new StackPanel { Padding = new Thickness(0, 6, 24, 6) };
                            AddBlocks(body, cell);
                            if (row.IsHeader) foreach (var t in body.Children.OfType<TextBlock>()) t.FontWeight = Microsoft.UI.Text.FontWeights.SemiBold;
                            var cellBorder = new Border
                            {
                                Background = null,
                                BorderBrush = row.IsHeader ? Theme.Colors.LineStrongBrush : Theme.Colors.LineBrush,
                                BorderThickness = new Thickness(0, 0, 0, row.IsHeader || r < rowCount - 1 ? 1 : 0),
                                Child = body,
                            };
                            Grid.SetRow(cellBorder, r); Grid.SetColumn(cellBorder, c++); grid.Children.Add(cellBorder);
                        }
                        r++;
                    }
                    parent.Children.Add(grid);
                    break;
                case ThematicBreakBlock: parent.Children.Add(new Border { Height = 1, Background = Theme.Colors.LineBrush }); break;
                // Raw HTML, link definitions and unsupported nodes never instantiate a control.
            }
        }
    }

    private void AddInlines(InlineCollection dest, ContainerInline container, bool allowLinks = true)
    {
        foreach (var node in container)
        {
            switch (node)
            {
                case LiteralInline t: dest.Add(new Run { Text = t.PreviousSibling is TaskList ? t.Content.ToString().TrimStart() : t.Content.ToString() }); break;
                case HtmlEntityInline t: dest.Add(new Run { Text = t.Transcoded.ToString() }); break;
                case LineBreakInline b: dest.Add(b.IsHard ? (Inline)new LineBreak() : new Run { Text = " " }); break;
                case CodeInline c:
                    dest.Add(new Run
                    {
                        Text = $" {c.Content} ",
                        FontFamily = MonoFontFamily,
                        FontWeight = Microsoft.UI.Text.FontWeights.Medium,
                        Foreground = Theme.Colors.AccentInkBrush,
                    });
                    break;
                case TaskList: break;
                case EmphasisInline e:
                    Span span = e.DelimiterChar == '~' ? new Span { TextDecorations = TextDecorations.Strikethrough } : e.DelimiterCount >= 2 ? new Bold() : new Italic();
                    AddInlines(span.Inlines, e, allowLinks); dest.Add(span); break;
                case LinkInline { IsImage: true } img:
                    dest.Add(new Run { Text = img.FirstChild == null ? "[图片" : "[图片：" }); AddInlines(dest, img, false); dest.Add(new Run { Text = "]" }); break;
                case LinkInline l:
                    if (allowLinks && Allowed(l.Url) && OnLink != null) { var h = HostLink(l.Url!); AddInlines(h.Inlines, l, false); dest.Add(h); }
                    else AddInlines(dest, l, false);
                    break;
                case AutolinkInline a:
                    var url = a.IsEmail ? "mailto:" + a.Url : a.Url;
                    var label = new Run { Text = a.Url };
                    if (allowLinks && Allowed(url) && OnLink != null) { var h = HostLink(url); h.Inlines.Add(label); dest.Add(h); } else dest.Add(label);
                    break;
            }
        }
    }

    private Hyperlink HostLink(string url)
    {
        var link = new Hyperlink(); // No NavigateUri: the control never starts a browser.
        link.Click += (_, _) => OnLink?.Invoke(url);
        return link;
    }
}
