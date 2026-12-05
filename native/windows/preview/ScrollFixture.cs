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
        panel.Children.Add(Text("在列表区域内拖动；标题与下方说明不会随列表滚动。"));
        var rows = new StackPanel { Spacing = 8 };
        for (int index = 1; index <= 16; index++)
            rows.Children.Add(new SelfUIBadge { Text = $"发布记录 {index} · {(index == 16 ? "列表末尾" : "已完成")}" });
        scrollArea = new SelfUIScrollArea { Child = rows, MaxHeight = 265 };
        panel.Children.Add(scrollArea);
        panel.Children.Add(Text("列表外的固定说明"));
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
