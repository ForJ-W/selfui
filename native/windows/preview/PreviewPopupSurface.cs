using System.Runtime.InteropServices.WindowsRuntime;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Automation.Provider;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Controls.Primitives;
using Microsoft.UI.Xaml.Media;
using Microsoft.UI.Xaml.Media.Imaging;
using Windows.Foundation;

namespace SelfUI.WinUI.Preview;

internal sealed partial class PreviewScene
{
    // Only the fixture XamlRoot is queried; no Window/Desktop capture and no
    // system UI Automation client or input injection is involved.
    private IReadOnlyList<Popup> OpenPopups() => Root.XamlRoot is { } root
        ? VisualTreeHelper.GetOpenPopupsForXamlRoot(root).Where(popup => popup.IsOpen)
            // ContentDialog can add a separate, non-interactive smoke layer.
            // It belongs below the dialog, not above its buttons in the hit tree.
            .OrderBy(popup => popup.IsLightDismissEnabled || Descendants<Control>(popup.Child).Any(IsPopupControl))
            .ToArray()
        : [];

    private Rect BoundsOf(FrameworkElement child) => child.TransformToVisual(Root).TransformBounds(
        new Rect(0, 0, child.ActualWidth, child.ActualHeight));

    private bool ContainsPoint(FrameworkElement child, Point point) =>
        child is { IsLoaded: true, Visibility: Visibility.Visible, ActualWidth: > 0, ActualHeight: > 0 } &&
        BoundsOf(child).Contains(point);

    private FrameworkElement? popupAnchor;

    private void OpenAnchored(Control anchor, Action show)
    {
        popupAnchor = anchor;
        anchor.ApplyTemplate();
        foreach (var popup in Descendants<Popup>(anchor)) popup.ShouldConstrainToRootBounds = true;
        show();
    }

    private Rect PopupBounds(FrameworkElement child)
    {
        var bounds = BoundsOf(child);
        // An offscreen preview HWND can cause WinUI to clamp a flyout to an
        // unrelated monitor edge. Keep that native XAML layer next to its
        // control in our private viewport; route input through the same offset.
        if (bounds.X < SceneWidth && bounds.Y < SceneHeight && bounds.Right > 0 && bounds.Bottom > 0) return bounds;
        var anchor = popupAnchor is { IsLoaded: true } element ? BoundsOf(element) : default;
        var x = Math.Clamp(anchor.Left, 0, Math.Max(0, SceneWidth - bounds.Width));
        var y = anchor.Bottom;
        if (y + bounds.Height > SceneHeight) y = Math.Max(0, anchor.Top - bounds.Height);
        return new Rect(x, y, bounds.Width, bounds.Height);
    }

    internal async Task<byte[]> CaptureAsync(RenderTargetBitmap frame, RenderTargetBitmap overlay)
    {
        await frame.RenderAsync(Root, SceneWidth, SceneHeight);
        var pixels = (await frame.GetPixelsAsync()).ToArray();
        if (pixels.Length != SceneWidth * SceneHeight * 4)
            throw new InvalidOperationException("WinUI returned an invalid fixture surface");
        foreach (var popup in OpenPopups())
        {
            if (popup.Child is not FrameworkElement { IsLoaded: true, ActualWidth: > 0, ActualHeight: > 0 } child) continue;
            var bounds = PopupBounds(child);
            if (!(bounds.Width > 0 && bounds.Width <= SceneWidth * 2 && bounds.Height > 0 && bounds.Height <= SceneHeight * 2 &&
                bounds.X < SceneWidth && bounds.Y < SceneHeight && bounds.Right > 0 && bounds.Bottom > 0)) continue;
            // Some templates include a page-sized light-dismiss visual alongside
            // their actual popup content. If present, render the native layer at
            // the viewport size instead of squashing all of it into the menu rect.
            var actual = BoundsOf(child);
            var backdrop = Descendants<FrameworkElement>(child).FirstOrDefault(element =>
                element.ActualWidth >= SceneWidth - 1 && element.ActualHeight >= SceneHeight - 1);
            var backdropBounds = backdrop is not null ? BoundsOf(backdrop) : default;
            var rasterWidth = backdrop is null ? (int)Math.Ceiling(bounds.Width) : SceneWidth;
            var rasterHeight = backdrop is null ? (int)Math.Ceiling(bounds.Height) : SceneHeight;
            var x = backdrop is null ? bounds.X : backdropBounds.X + bounds.X - actual.X;
            var y = backdrop is null ? bounds.Y : backdropBounds.Y + bounds.Y - actual.Y;
            // Blend only the fixture's native XAML pixels (premultiplied BGRA).
            await overlay.RenderAsync(child, rasterWidth, rasterHeight);
            if (!popup.IsOpen || !ReferenceEquals(popup.Child, child)) continue;
            var layer = (await overlay.GetPixelsAsync()).ToArray();
            if (overlay.PixelWidth != rasterWidth || overlay.PixelHeight != rasterHeight || layer.Length != rasterWidth * rasterHeight * 4) continue;
            Composite(pixels, layer, rasterWidth, rasterHeight, (int)Math.Round(x), (int)Math.Round(y), SceneWidth, SceneHeight);
        }
        return pixels;
    }

    private static void Composite(byte[] frame, byte[] overlay, int width, int height, int x, int y, int sceneWidth, int sceneHeight)
    {
        for (var row = Math.Max(0, -y); row < Math.Min(height, sceneHeight - y); row++)
        for (var col = Math.Max(0, -x); col < Math.Min(width, sceneWidth - x); col++)
        {
            var src = (row * width + col) * 4;
            var dst = ((row + y) * sceneWidth + col + x) * 4;
            var alpha = overlay[src + 3];
            if (alpha == 0) continue;
            for (var channel = 0; channel < 3; channel++)
                frame[dst + channel] = (byte)Math.Min(255, overlay[src + channel] + (frame[dst + channel] * (255 - alpha) + 127) / 255);
        }
    }

    private FrameworkElement? pressedPopupElement;
    private Popup? pressedPopup;

    private static bool IsPopupControl(Control control) =>
        control is ButtonBase or MenuFlyoutItem or ComboBoxItem or ListViewItem or CalendarViewDayItem or TextBox or PasswordBox;

    private FrameworkElement? PopupControl(DependencyObject? tree, Point point)
    {
        if (tree is null || tree is Control { IsEnabled: false }) return null;
        if (tree is ComboBox combo && ContainsPoint(combo, point)) return combo;
        for (int i = VisualTreeHelper.GetChildrenCount(tree) - 1; i >= 0; i--)
            if (PopupControl(VisualTreeHelper.GetChild(tree, i), point) is { } hit) return hit;
        return tree is Control { IsEnabled: true } control && IsPopupControl(control) &&
            ContainsPoint(control, point) ? control : null;
    }

    private void InvokeXamlControl(FrameworkElement control)
    {
        if (control is ComboBox anchor) { OpenAnchored(anchor, () => anchor.IsDropDownOpen = true); return; }
        if (control is TextBox or PasswordBox) { Focus((Control)control); return; }
        if (control is ComboBoxItem choice && popupAnchor is ComboBox combo)
        {
            var index = combo.IndexFromContainer(choice);
            if (index >= 0) { combo.SelectedIndex = index; combo.IsDropDownOpen = false; }
            return;
        }
        if (control is ListViewItem item && ItemsControl.ItemsControlFromItemContainer(item) is ListView list)
        {
            // Invoking a selector's item does not reliably change selection on
            // an off-screen window. Update the owning native selector directly.
            var index = list.IndexFromContainer(item);
            if (index >= 0) list.SelectedIndex = index;
            return;
        }
        if (control is CalendarViewDayItem day && popupAnchor is CalendarDatePicker date)
        {
            date.Date = day.Date;
            date.IsCalendarOpen = false;
            return;
        }
        var peer = FrameworkElementAutomationPeer.CreatePeerForElement(control);
        if (peer?.GetPattern(PatternInterface.Invoke) is IInvokeProvider invoke) invoke.Invoke();
        else if (peer?.GetPattern(PatternInterface.SelectionItem) is ISelectionItemProvider select) select.Select();
        else if (peer?.GetPattern(PatternInterface.Toggle) is IToggleProvider toggle) toggle.Toggle();
    }

    private bool RoutePopupPointer(string phase, Point point)
    {
        var popup = OpenPopups().LastOrDefault(p => p.Child is FrameworkElement);
        if (popup is null && pressedPopup is null) return false;
        var child = popup?.Child as FrameworkElement;
        var nativePoint = point;
        if (child is not null)
        {
            var placement = PopupBounds(child);
            var actual = BoundsOf(child);
            nativePoint = new Point(point.X + actual.X - placement.X, point.Y + actual.Y - placement.Y);
        }
        var control = PopupControl(child, nativePoint);
        if (phase == "down")
        {
            pressed = null;
            pressedPopup = popup;
            pressedPopupElement = control;
        }
        else
        {
            var previous = pressedPopup;
            var element = pressedPopupElement;
            ClearPopupPointer();
            if (popup is not null && ReferenceEquals(previous, popup))
            {
                if (control is not null && ReferenceEquals(control, element)) InvokeXamlControl(control);
                else if (element is null && popup.IsLightDismissEnabled && child is not null && !ContainsPoint(child, nativePoint))
                {
                    if (popupAnchor is ComboBox combo) combo.IsDropDownOpen = false;
                    else if (popupAnchor is CalendarDatePicker date) date.IsCalendarOpen = false;
                    else if (popupAnchor is Button { Flyout: { } flyout }) flyout.Hide();
                    else popup.IsOpen = false;
                }
            }
        }
        return true;
    }

    private void ClearPopupPointer()
    {
        pressedPopup = null;
        pressedPopupElement = null;
    }

    private bool EditorInActiveSurface()
    {
        if (editor is not Control { IsLoaded: true, IsEnabled: true, Visibility: Visibility.Visible }) return false;
        var top = OpenPopups().LastOrDefault();
        for (DependencyObject? current = editor; current is not null; current = VisualTreeHelper.GetParent(current))
            if (ReferenceEquals(current, top?.Child ?? Root)) return true;
        return false;
    }

    internal async Task PrepareSnapshotStateAsync()
    {
        if (pendingStateAction is null) return;
        await pendingStateAction();
    }

    internal void CloseActiveOverlays()
    {
        foreach (var popup in OpenPopups().ToArray())
        {
            if (popup.Child is DependencyObject tree)
            {
                foreach (var dialog in Descendants<ContentDialog>(tree).ToArray())
                {
                    dialog.Hide();
                }
            }
            popup.IsOpen = false;
        }
        if (popupAnchor is ComboBox combo) combo.IsDropDownOpen = false;
        else if (popupAnchor is CalendarDatePicker date) date.IsCalendarOpen = false;
        else if (popupAnchor is Button { Flyout: { } flyout }) flyout.Hide();
        else if (popupAnchor is AutoSuggestBox suggest) suggest.IsSuggestionListOpen = false;
        popupAnchor = null;
    }
}
