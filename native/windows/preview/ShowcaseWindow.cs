using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Windows.Graphics;

namespace SelfUI.WinUI.Preview;

/// <summary>Interactive standalone WinUI 3 Showcase browser across all native fixtures.</summary>
internal sealed class ShowcaseWindow
{
    private readonly ListView list;
    private readonly Border stageHost;
    private readonly TextBlock headerTitle;
    private readonly ToggleSwitch themeSwitch;
    private readonly List<string> filtered = [];
    private string selectedFixture;
    private bool darkTheme;

    internal Window Window { get; }

    internal ShowcaseWindow(string initialFixture)
    {
        selectedFixture = PreviewScene.Supports(initialFixture) ? initialFixture : "button";

        var search = new TextBox
        {
            PlaceholderText = $"搜索组件或场景 ({PreviewScene.AllFixtures.Length})...",
            Margin = new Thickness(0, 0, 0, 8),
        };
        search.TextChanged += (_, _) => Filter(search.Text);

        themeSwitch = new ToggleSwitch
        {
            Header = "主题模式",
            OnContent = "深色 (Dark)",
            OffContent = "浅色 (Light)",
            IsOn = false,
            Margin = new Thickness(0, 0, 0, 8),
        };
        themeSwitch.Toggled += (_, _) =>
        {
            darkTheme = themeSwitch.IsOn;
            RenderScene();
        };

        list = new ListView
        {
            SelectionMode = ListViewSelectionMode.Single,
        };
        list.SelectionChanged += (_, _) =>
        {
            if (list.SelectedItem is string item && item != selectedFixture)
            {
                selectedFixture = item;
                RenderScene();
            }
        };

        var sidebar = new Grid
        {
            Width = 280,
            Padding = new Thickness(16),
            BorderThickness = new Thickness(0, 0, 1, 0),
            BorderBrush = SelfUITheme.Current.Colors.LineBrush,
            Background = SelfUITheme.Current.Colors.SurfaceBrush,
            RowDefinitions =
            {
                new RowDefinition { Height = GridLength.Auto },
                new RowDefinition { Height = GridLength.Auto },
                new RowDefinition { Height = GridLength.Auto },
                new RowDefinition { Height = new GridLength(1, GridUnitType.Star) },
            },
        };
        this.sidebar = sidebar;
        var brand = new TextBlock
        {
            Text = "SelfUI · WinUI 3 Showcase",
            FontSize = 15,
            Margin = new Thickness(0, 0, 0, 10),
        };
        Grid.SetRow(brand, 0);
        Grid.SetRow(search, 1);
        Grid.SetRow(themeSwitch, 2);
        Grid.SetRow(list, 3);
        sidebar.Children.Add(brand);
        sidebar.Children.Add(search);
        sidebar.Children.Add(themeSwitch);
        sidebar.Children.Add(list);

        headerTitle = new TextBlock
        {
            FontSize = 14,
            Margin = new Thickness(16, 12, 16, 8),
        };
        stageHost = new Border
        {
            HorizontalAlignment = HorizontalAlignment.Center,
            VerticalAlignment = VerticalAlignment.Top,
            Margin = new Thickness(16),
            CornerRadius = new CornerRadius(10),
            BorderThickness = new Thickness(1),
            BorderBrush = SelfUITheme.Current.Colors.LineBrush,
        };
        var stageScroll = new ScrollViewer
        {
            Content = stageHost,
            HorizontalScrollBarVisibility = ScrollBarVisibility.Auto,
            VerticalScrollBarVisibility = ScrollBarVisibility.Auto,
        };
        var right = new Grid
        {
            RowDefinitions =
            {
                new RowDefinition { Height = GridLength.Auto },
                new RowDefinition { Height = new GridLength(1, GridUnitType.Star) },
            },
        };
        Grid.SetRow(headerTitle, 0);
        Grid.SetRow(stageScroll, 1);
        right.Children.Add(headerTitle);
        right.Children.Add(stageScroll);

        var root = new Grid
        {
            ColumnDefinitions =
            {
                new ColumnDefinition { Width = GridLength.Auto },
                new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) },
            },
        };
        Grid.SetColumn(sidebar, 0);
        Grid.SetColumn(right, 1);
        root.Children.Add(sidebar);
        root.Children.Add(right);

        Window = new Window
        {
            Title = "SelfUI · WinUI 3 Showcase",
            Content = root,
        };
        Window.AppWindow.ResizeClient(new SizeInt32(1080, 780));
        Filter("");
        RenderScene();
    }

    private void Filter(string query)
    {
        var needle = query.Trim();
        filtered.Clear();
        foreach (var item in PreviewScene.AllFixtures)
        {
            if (string.IsNullOrEmpty(needle) ||
                item.Contains(needle, StringComparison.OrdinalIgnoreCase))
            {
                filtered.Add(item);
            }
        }
        list.ItemsSource = null;
        list.ItemsSource = filtered;
        if (filtered.Contains(selectedFixture))
        {
            list.SelectedItem = selectedFixture;
        }
    }

    private Grid? sidebar;
    private void RenderScene()
    {
        var scene = new PreviewScene(selectedFixture, darkTheme);
        var (w, h) = PreviewScene.SizeFor(selectedFixture);
        headerTitle.Text = $"{selectedFixture} · {(darkTheme ? "深色" : "浅色")} ({w}×{h})";
        stageHost.RequestedTheme = darkTheme ? ElementTheme.Dark : ElementTheme.Light;
        stageHost.BorderBrush = SelfUITheme.Current.Colors.LineBrush;
        if (sidebar is not null)
        {
            sidebar.Background = SelfUITheme.Current.Colors.SurfaceBrush;
            sidebar.BorderBrush = SelfUITheme.Current.Colors.LineBrush;
        }
        stageHost.Child = scene.Root;
    }
}
