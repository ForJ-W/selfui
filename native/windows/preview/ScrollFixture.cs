using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Windows.Foundation;

namespace SelfUI.WinUI.Preview;

internal sealed partial class PreviewScene
{
    private sealed record ScrollDrag(ScrollViewer Viewer, double Origin, double Offset);
    private ScrollDrag? scrollGesture;
    private SelfUIScrollArea? scrollArea;

    private void ScrollFixture(StackPanel panel)
    {
        var rows = new StackPanel { Spacing = 8, Padding = new Thickness(4) };
        for (int index = 1; index <= 8; index++)
        {
            var row = new Grid { ColumnSpacing = 12 };
            row.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            row.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            row.Children.Add(Text($"区块 {index}", 14));
            var right = Text("原生滚动内容", 12);
            Grid.SetColumn(right, 1);
            row.Children.Add(right);
            rows.Children.Add(new Border
            {
                Background = SelfUITheme.Current.Colors.SurfaceSoftBrush,
                BorderBrush = SelfUITheme.Current.Colors.LineBrush,
                BorderThickness = new Thickness(1),
                CornerRadius = new CornerRadius(8),
                Padding = new Thickness(12, 9, 12, 9),
                Child = row,
            });
        }
        scrollArea = new SelfUIScrollArea { Child = rows, Height = 180 };
        panel.Children.Add(new Border
        {
            Width = 420,
            HorizontalAlignment = HorizontalAlignment.Left,
            Background = SelfUITheme.Current.Colors.SurfaceBrush,
            BorderBrush = SelfUITheme.Current.Colors.LineBrush,
            BorderThickness = new Thickness(1),
            CornerRadius = new CornerRadius(12),
            Padding = new Thickness(10),
            Child = scrollArea,
        });
        panel.Children.Add(Text("颜色从右边或底边往内容侧泛开，两端也自然淡去。滚动、指针移入或键盘聚焦时显示。", 12));
    }

    private bool RouteScrollPointer(string phase, Point point)
    {
        if (scrollArea is null) return false;
        if (phase == "down")
        {
            if (OpenPopups().Count != 0 || Descendant<ScrollViewer>(scrollArea) is not { ScrollableHeight: > 0 } viewer || !ContainsPoint(viewer, point))
                return false;
            scrollGesture = new ScrollDrag(viewer, point.Y, viewer.VerticalOffset);
            pressed = null;
            return true;
        }
        if (scrollGesture is not { } gesture) return false;
        if (phase == "up") scrollGesture = null;
        if (gesture.Viewer.IsLoaded)
        {
            var offset = Math.Clamp(gesture.Offset + gesture.Origin - point.Y, 0, gesture.Viewer.ScrollableHeight);
            gesture.Viewer.ChangeView(null, offset, null, disableAnimation: true);
        }
        return true;
    }
}
