using System.Collections.Generic;
using Microsoft.UI;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using Microsoft.UI.Xaml.Shapes;
using Windows.Foundation;
using Windows.UI;

namespace SelfUI.WinUI;

public enum SelfUIIconKind
{
    Plus,
    X,
    Check,
    ChevronDown,
    ChevronRight,
    ChevronLeft,
    ChevronUp,
    ArrowLeft,
    ArrowRight,
    ArrowUp,
    ArrowUpRight,
    Search,
    Ellipsis,
    Eye,
    EyeOff,
    Copy,
    Download,
    TextWrap,
    Upload,
    FileText,
    FileCode,
    FileDiff,
    Folder,
    Archive,
    Image,
    Sun,
    Moon,
    Bell,
    ShieldCheck,
    Shield,
    ShieldAlert,
    KeyRound,
    Link2,
    LogOut,
    Settings,
    Users,
    LayoutDashboard,
    Menu,
    PanelLeft,
    Inbox,
    CircleAlert,
    TriangleAlert,
    CircleCheckBig,
    Info,
    RotateCw,
    RefreshCw,
    Save,
    Trash,
    Pencil,
    SquarePen,
    Mic,
    AudioLines,
    Volume2,
    VolumeX,
    Zap,
    ListChecks,
    ListEnd,
    MessageCircle,
    SquareTerminal,
    Wrench,
    Globe,
    Sparkles,
    Calendar,
    Tag,
    SlidersHorizontal,
    Eraser,
    GitFork,
    Send,
    Square,
    ThumbsUp,
    ThumbsDown,
    RotateCcw,
    Star,
    CheckCheck,
    Circle,
    Laptop,
    Power,
    Languages,
    Monitor,
    Server,
    Layers,
    User
}

public static class SelfUIIcons
{
    private static readonly Dictionary<string, SelfUIIconKind> ByName = new(System.StringComparer.OrdinalIgnoreCase)
    {
        ["plus"] = SelfUIIconKind.Plus,
        ["x"] = SelfUIIconKind.X,
        ["check"] = SelfUIIconKind.Check,
        ["chevron-down"] = SelfUIIconKind.ChevronDown,
        ["chevron-right"] = SelfUIIconKind.ChevronRight,
        ["chevron-left"] = SelfUIIconKind.ChevronLeft,
        ["chevron-up"] = SelfUIIconKind.ChevronUp,
        ["arrow-left"] = SelfUIIconKind.ArrowLeft,
        ["arrow-right"] = SelfUIIconKind.ArrowRight,
        ["arrow-up"] = SelfUIIconKind.ArrowUp,
        ["arrow-up-right"] = SelfUIIconKind.ArrowUpRight,
        ["search"] = SelfUIIconKind.Search,
        ["ellipsis"] = SelfUIIconKind.Ellipsis,
        ["eye"] = SelfUIIconKind.Eye,
        ["eye-off"] = SelfUIIconKind.EyeOff,
        ["copy"] = SelfUIIconKind.Copy,
        ["download"] = SelfUIIconKind.Download,
        ["text-wrap"] = SelfUIIconKind.TextWrap,
        ["upload"] = SelfUIIconKind.Upload,
        ["file-text"] = SelfUIIconKind.FileText,
        ["file-code"] = SelfUIIconKind.FileCode,
        ["file-diff"] = SelfUIIconKind.FileDiff,
        ["folder"] = SelfUIIconKind.Folder,
        ["archive"] = SelfUIIconKind.Archive,
        ["image"] = SelfUIIconKind.Image,
        ["sun"] = SelfUIIconKind.Sun,
        ["moon"] = SelfUIIconKind.Moon,
        ["bell"] = SelfUIIconKind.Bell,
        ["shield-check"] = SelfUIIconKind.ShieldCheck,
        ["shield"] = SelfUIIconKind.Shield,
        ["shield-alert"] = SelfUIIconKind.ShieldAlert,
        ["key-round"] = SelfUIIconKind.KeyRound,
        ["link-2"] = SelfUIIconKind.Link2,
        ["log-out"] = SelfUIIconKind.LogOut,
        ["settings"] = SelfUIIconKind.Settings,
        ["users"] = SelfUIIconKind.Users,
        ["layout-dashboard"] = SelfUIIconKind.LayoutDashboard,
        ["menu"] = SelfUIIconKind.Menu,
        ["panel-left"] = SelfUIIconKind.PanelLeft,
        ["inbox"] = SelfUIIconKind.Inbox,
        ["circle-alert"] = SelfUIIconKind.CircleAlert,
        ["triangle-alert"] = SelfUIIconKind.TriangleAlert,
        ["circle-check-big"] = SelfUIIconKind.CircleCheckBig,
        ["info"] = SelfUIIconKind.Info,
        ["rotate-cw"] = SelfUIIconKind.RotateCw,
        ["refresh-cw"] = SelfUIIconKind.RefreshCw,
        ["save"] = SelfUIIconKind.Save,
        ["trash"] = SelfUIIconKind.Trash,
        ["pencil"] = SelfUIIconKind.Pencil,
        ["square-pen"] = SelfUIIconKind.SquarePen,
        ["mic"] = SelfUIIconKind.Mic,
        ["audio-lines"] = SelfUIIconKind.AudioLines,
        ["volume-2"] = SelfUIIconKind.Volume2,
        ["volume-x"] = SelfUIIconKind.VolumeX,
        ["zap"] = SelfUIIconKind.Zap,
        ["list-checks"] = SelfUIIconKind.ListChecks,
        ["list-end"] = SelfUIIconKind.ListEnd,
        ["message-circle"] = SelfUIIconKind.MessageCircle,
        ["square-terminal"] = SelfUIIconKind.SquareTerminal,
        ["wrench"] = SelfUIIconKind.Wrench,
        ["globe"] = SelfUIIconKind.Globe,
        ["sparkles"] = SelfUIIconKind.Sparkles,
        ["calendar"] = SelfUIIconKind.Calendar,
        ["tag"] = SelfUIIconKind.Tag,
        ["sliders-horizontal"] = SelfUIIconKind.SlidersHorizontal,
        ["eraser"] = SelfUIIconKind.Eraser,
        ["git-fork"] = SelfUIIconKind.GitFork,
        ["send"] = SelfUIIconKind.Send,
        ["square"] = SelfUIIconKind.Square,
        ["thumbs-up"] = SelfUIIconKind.ThumbsUp,
        ["thumbs-down"] = SelfUIIconKind.ThumbsDown,
        ["rotate-ccw"] = SelfUIIconKind.RotateCcw,
        ["star"] = SelfUIIconKind.Star,
        ["check-check"] = SelfUIIconKind.CheckCheck,
        ["circle"] = SelfUIIconKind.Circle,
        ["laptop"] = SelfUIIconKind.Laptop,
        ["power"] = SelfUIIconKind.Power,
        ["languages"] = SelfUIIconKind.Languages,
        ["monitor"] = SelfUIIconKind.Monitor,
        ["server"] = SelfUIIconKind.Server,
        ["layers"] = SelfUIIconKind.Layers,
        ["user"] = SelfUIIconKind.User,
    };

    public static bool TryParse(string? name, out SelfUIIconKind kind)
    {
        if (!string.IsNullOrWhiteSpace(name) && ByName.TryGetValue(name.Trim(), out kind)) return true;
        kind = default;
        return false;
    }

    public static FrameworkElement Create(SelfUIIconKind kind, double size = 16, Brush? stroke = null, double strokeWidth = 1.75, bool filled = false)
    {
        var iconBrush = stroke ?? SelfUITheme.Current.Colors.InkBrush;
        var geometry = BuildGeometry(kind, filled);
        var path = new Microsoft.UI.Xaml.Shapes.Path
        {
            Width = 24,
            Height = 24,
            Data = geometry,
            Stroke = iconBrush,
            Fill = filled ? iconBrush : null,
            StrokeThickness = strokeWidth,
            StrokeStartLineCap = PenLineCap.Round,
            StrokeEndLineCap = PenLineCap.Round,
            StrokeLineJoin = PenLineJoin.Round,
            StrokeMiterLimit = 2,
        };
        return new Viewbox
        {
            Width = size,
            Height = size,
            Stretch = Stretch.Uniform,
            Child = new Canvas { Width = 24, Height = 24, Children = { path } },
        };
    }

    private static PathGeometry BuildGeometry(SelfUIIconKind kind, bool filled = false)
    {
        var geometry = new PathGeometry();
        PathFigure? fig = null;
        void Move(double x, double y) { fig = new PathFigure { StartPoint = new Point(x, y), IsFilled = filled }; geometry.Figures.Add(fig); }
        void Line(double x, double y) { fig?.Segments.Add(new LineSegment { Point = new Point(x, y) }); }
        void Cubic(double x1, double y1, double x2, double y2, double x, double y) { fig?.Segments.Add(new BezierSegment { Point1 = new Point(x1, y1), Point2 = new Point(x2, y2), Point3 = new Point(x, y) }); }
        void Arc(double rx, double ry, double rot, bool largeArc, bool sweep, double x, double y) { fig?.Segments.Add(new ArcSegment { Size = new Size(rx, ry), RotationAngle = rot, IsLargeArc = largeArc, SweepDirection = sweep ? SweepDirection.Clockwise : SweepDirection.Counterclockwise, Point = new Point(x, y) }); }
        void Close() { if (fig is not null) fig.IsClosed = true; }
        switch (kind)
        {
            case SelfUIIconKind.Plus:
                Move(5, 12);
                Line(19, 12);
                Move(12, 5);
                Line(12, 19);
                break;
            case SelfUIIconKind.X:
                Move(18, 6);
                Line(6, 18);
                Move(6, 6);
                Line(18, 18);
                break;
            case SelfUIIconKind.Check:
                Move(20, 6);
                Line(9, 17);
                Line(4, 12);
                break;
            case SelfUIIconKind.ChevronDown:
                Move(6, 9);
                Line(12, 15);
                Line(18, 9);
                break;
            case SelfUIIconKind.ChevronRight:
                Move(9, 18);
                Line(15, 12);
                Line(9, 6);
                break;
            case SelfUIIconKind.ChevronLeft:
                Move(15, 18);
                Line(9, 12);
                Line(15, 6);
                break;
            case SelfUIIconKind.ChevronUp:
                Move(18, 15);
                Line(12, 9);
                Line(6, 15);
                break;
            case SelfUIIconKind.ArrowLeft:
                Move(12, 19);
                Line(5, 12);
                Line(12, 5);
                Move(19, 12);
                Line(5, 12);
                break;
            case SelfUIIconKind.ArrowRight:
                Move(5, 12);
                Line(19, 12);
                Move(12, 5);
                Line(19, 12);
                Line(12, 19);
                break;
            case SelfUIIconKind.ArrowUp:
                Move(5, 12);
                Line(12, 5);
                Line(19, 12);
                Move(12, 19);
                Line(12, 5);
                break;
            case SelfUIIconKind.ArrowUpRight:
                Move(7, 7);
                Line(17, 7);
                Line(17, 17);
                Move(7, 17);
                Line(17, 7);
                break;
            case SelfUIIconKind.Search:
                Move(21, 21);
                Line(16.66, 16.66);
                Move(19, 11);
                Arc(8, 8, 0, false, true, 3, 11);
                Arc(8, 8, 0, false, true, 19, 11);
                Close();
                break;
            case SelfUIIconKind.Ellipsis:
                Move(13, 12);
                Arc(1, 1, 0, false, true, 11, 12);
                Arc(1, 1, 0, false, true, 13, 12);
                Close();
                Move(20, 12);
                Arc(1, 1, 0, false, true, 18, 12);
                Arc(1, 1, 0, false, true, 20, 12);
                Close();
                Move(6, 12);
                Arc(1, 1, 0, false, true, 4, 12);
                Arc(1, 1, 0, false, true, 6, 12);
                Close();
                break;
            case SelfUIIconKind.Eye:
                Move(2.062, 12.348);
                Arc(1, 1, 0, false, true, 2.062, 11.652);
                Arc(10.75, 10.75, 0, false, true, 21.938, 11.652);
                Arc(1, 1, 0, false, true, 21.938, 12.348);
                Arc(10.75, 10.75, 0, false, true, 2.062, 12.348);
                Move(15, 12);
                Arc(3, 3, 0, false, true, 9, 12);
                Arc(3, 3, 0, false, true, 15, 12);
                Close();
                break;
            case SelfUIIconKind.EyeOff:
                Move(10.733, 5.076);
                Arc(10.744, 10.744, 0, false, true, 21.938, 11.651);
                Arc(1, 1, 0, false, true, 21.938, 12.347);
                Arc(10.747, 10.747, 0, false, true, 20.494, 14.837);
                Move(14.084, 14.158);
                Arc(3, 3, 0, false, true, 9.842, 9.916);
                Move(17.479, 17.499);
                Arc(10.75, 10.75, 0, false, true, 2.062, 12.348);
                Arc(1, 1, 0, false, true, 2.062, 11.652);
                Arc(10.75, 10.75, 0, false, true, 6.508, 6.509);
                Move(2, 2);
                Line(22, 22);
                break;
            case SelfUIIconKind.Copy:
                Move(10, 8);
                Line(20, 8);
                Arc(2, 2, 0, false, true, 22, 10);
                Line(22, 20);
                Arc(2, 2, 0, false, true, 20, 22);
                Line(10, 22);
                Arc(2, 2, 0, false, true, 8, 20);
                Line(8, 10);
                Arc(2, 2, 0, false, true, 10, 8);
                Close();
                Move(4, 16);
                Cubic(2.9, 16, 2, 15.1, 2, 14);
                Line(2, 4);
                Cubic(2, 2.9, 2.9, 2, 4, 2);
                Line(14, 2);
                Cubic(15.1, 2, 16, 2.9, 16, 4);
                break;
            case SelfUIIconKind.Download:
                Move(12, 15);
                Line(12, 3);
                Move(21, 15);
                Line(21, 19);
                Arc(2, 2, 0, false, true, 19, 21);
                Line(5, 21);
                Arc(2, 2, 0, false, true, 3, 19);
                Line(3, 15);
                Move(7, 10);
                Line(12, 15);
                Line(17, 10);
                break;
            case SelfUIIconKind.TextWrap:
                Move(16, 16);
                Line(13, 19);
                Line(16, 22);
                Move(3, 12);
                Line(17.5, 12);
                Arc(1, 1, 0, false, true, 17.5, 19);
                Line(13, 19);
                Move(3, 19);
                Line(9, 19);
                Move(3, 5);
                Line(21, 5);
                break;
            case SelfUIIconKind.Upload:
                Move(12, 3);
                Line(12, 15);
                Move(17, 8);
                Line(12, 3);
                Line(7, 8);
                Move(21, 15);
                Line(21, 19);
                Arc(2, 2, 0, false, true, 19, 21);
                Line(5, 21);
                Arc(2, 2, 0, false, true, 3, 19);
                Line(3, 15);
                break;
            case SelfUIIconKind.FileText:
                Move(6, 22);
                Arc(2, 2, 0, false, true, 4, 20);
                Line(4, 4);
                Arc(2, 2, 0, false, true, 6, 2);
                Line(14, 2);
                Arc(2.4, 2.4, 0, false, true, 15.704, 2.706);
                Line(19.292, 6.294);
                Arc(2.4, 2.4, 0, false, true, 20, 8);
                Line(20, 20);
                Arc(2, 2, 0, false, true, 18, 22);
                Close();
                Move(14, 2);
                Line(14, 7);
                Arc(1, 1, 0, false, false, 15, 8);
                Line(20, 8);
                Move(10, 9);
                Line(8, 9);
                Move(16, 13);
                Line(8, 13);
                Move(16, 17);
                Line(8, 17);
                break;
            case SelfUIIconKind.FileCode:
                Move(6, 22);
                Arc(2, 2, 0, false, true, 4, 20);
                Line(4, 4);
                Arc(2, 2, 0, false, true, 6, 2);
                Line(14, 2);
                Arc(2.4, 2.4, 0, false, true, 15.704, 2.706);
                Line(19.292, 6.294);
                Arc(2.4, 2.4, 0, false, true, 20, 8);
                Line(20, 20);
                Arc(2, 2, 0, false, true, 18, 22);
                Close();
                Move(14, 2);
                Line(14, 7);
                Arc(1, 1, 0, false, false, 15, 8);
                Line(20, 8);
                Move(10, 12.5);
                Line(8, 15);
                Line(10, 17.5);
                Move(14, 12.5);
                Line(16, 15);
                Line(14, 17.5);
                break;
            case SelfUIIconKind.FileDiff:
                Move(6, 22);
                Arc(2, 2, 0, false, true, 4, 20);
                Line(4, 4);
                Arc(2, 2, 0, false, true, 6, 2);
                Line(14, 2);
                Arc(2.4, 2.4, 0, false, true, 15.704, 2.706);
                Line(19.292, 6.294);
                Arc(2.4, 2.4, 0, false, true, 20, 8);
                Line(20, 20);
                Arc(2, 2, 0, false, true, 18, 22);
                Close();
                Move(9, 10);
                Line(15, 10);
                Move(12, 13);
                Line(12, 7);
                Move(9, 17);
                Line(15, 17);
                break;
            case SelfUIIconKind.Folder:
                Move(20, 20);
                Arc(2, 2, 0, false, false, 22, 18);
                Line(22, 8);
                Arc(2, 2, 0, false, false, 20, 6);
                Line(12.1, 6);
                Arc(2, 2, 0, false, true, 10.41, 5.1);
                Line(9.6, 3.9);
                Arc(2, 2, 0, false, false, 7.93, 3);
                Line(4, 3);
                Arc(2, 2, 0, false, false, 2, 5);
                Line(2, 18);
                Arc(2, 2, 0, false, false, 4, 20);
                Close();
                break;
            case SelfUIIconKind.Archive:
                Move(3, 3);
                Line(21, 3);
                Arc(1, 1, 0, false, true, 22, 4);
                Line(22, 7);
                Arc(1, 1, 0, false, true, 21, 8);
                Line(3, 8);
                Arc(1, 1, 0, false, true, 2, 7);
                Line(2, 4);
                Arc(1, 1, 0, false, true, 3, 3);
                Close();
                Move(4, 8);
                Line(4, 19);
                Arc(2, 2, 0, false, false, 6, 21);
                Line(18, 21);
                Arc(2, 2, 0, false, false, 20, 19);
                Line(20, 8);
                Move(10, 12);
                Line(14, 12);
                break;
            case SelfUIIconKind.Image:
                Move(5, 3);
                Line(19, 3);
                Arc(2, 2, 0, false, true, 21, 5);
                Line(21, 19);
                Arc(2, 2, 0, false, true, 19, 21);
                Line(5, 21);
                Arc(2, 2, 0, false, true, 3, 19);
                Line(3, 5);
                Arc(2, 2, 0, false, true, 5, 3);
                Close();
                Move(11, 9);
                Arc(2, 2, 0, false, true, 7, 9);
                Arc(2, 2, 0, false, true, 11, 9);
                Close();
                Move(21, 15);
                Line(17.914, 11.914);
                Arc(2, 2, 0, false, false, 15.086, 11.914);
                Line(6, 21);
                break;
            case SelfUIIconKind.Sun:
                Move(16, 12);
                Arc(4, 4, 0, false, true, 8, 12);
                Arc(4, 4, 0, false, true, 16, 12);
                Close();
                Move(12, 2);
                Line(12, 4);
                Move(12, 20);
                Line(12, 22);
                Move(4.93, 4.93);
                Line(6.34, 6.34);
                Move(17.66, 17.66);
                Line(19.07, 19.07);
                Move(2, 12);
                Line(4, 12);
                Move(20, 12);
                Line(22, 12);
                Move(6.34, 17.66);
                Line(4.93, 19.07);
                Move(19.07, 4.93);
                Line(17.66, 6.34);
                break;
            case SelfUIIconKind.Moon:
                Move(20.985, 12.486);
                Arc(9, 9, 0, true, true, 11.512, 3.014);
                Cubic(11.917, 2.992, 12.129, 3.474, 11.914, 3.817);
                Arc(6, 6, 0, false, false, 20.182, 12.085);
                Cubic(20.526, 11.87, 21.007, 12.081, 20.985, 12.486);
                break;
            case SelfUIIconKind.Bell:
                Move(10.268, 21);
                Arc(2, 2, 0, false, false, 13.732, 21);
                Move(3.262, 15.326);
                Arc(1, 1, 0, false, false, 4, 17);
                Line(20, 17);
                Arc(1, 1, 0, false, false, 20.74, 15.327);
                Cubic(19.41, 13.956, 18, 12.499, 18, 8);
                Arc(6, 6, 0, false, false, 6, 8);
                Cubic(6, 12.499, 4.589, 13.956, 3.262, 15.326);
                break;
            case SelfUIIconKind.ShieldCheck:
                Move(20, 13);
                Cubic(20, 18, 16.5, 20.5, 12.34, 21.95);
                Arc(1, 1, 0, false, true, 11.67, 21.94);
                Cubic(7.5, 20.5, 4, 18, 4, 13);
                Line(4, 6);
                Arc(1, 1, 0, false, true, 5, 5);
                Cubic(7, 5, 9.5, 3.8, 11.24, 2.28);
                Arc(1.17, 1.17, 0, false, true, 12.76, 2.28);
                Cubic(14.51, 3.81, 17, 5, 19, 5);
                Arc(1, 1, 0, false, true, 20, 6);
                Close();
                Move(9, 12);
                Line(11, 14);
                Line(15, 10);
                break;
            case SelfUIIconKind.Shield:
                Move(20, 13);
                Cubic(20, 18, 16.5, 20.5, 12.34, 21.95);
                Arc(1, 1, 0, false, true, 11.67, 21.94);
                Cubic(7.5, 20.5, 4, 18, 4, 13);
                Line(4, 6);
                Arc(1, 1, 0, false, true, 5, 5);
                Cubic(7, 5, 9.5, 3.8, 11.24, 2.28);
                Arc(1.17, 1.17, 0, false, true, 12.76, 2.28);
                Cubic(14.51, 3.81, 17, 5, 19, 5);
                Arc(1, 1, 0, false, true, 20, 6);
                Close();
                break;
            case SelfUIIconKind.ShieldAlert:
                Move(20, 13);
                Cubic(20, 18, 16.5, 20.5, 12.34, 21.95);
                Arc(1, 1, 0, false, true, 11.67, 21.94);
                Cubic(7.5, 20.5, 4, 18, 4, 13);
                Line(4, 6);
                Arc(1, 1, 0, false, true, 5, 5);
                Cubic(7, 5, 9.5, 3.8, 11.24, 2.28);
                Arc(1.17, 1.17, 0, false, true, 12.76, 2.28);
                Cubic(14.51, 3.81, 17, 5, 19, 5);
                Arc(1, 1, 0, false, true, 20, 6);
                Close();
                Move(12, 8);
                Line(12, 12);
                Move(12, 16);
                Line(12.01, 16);
                break;
            case SelfUIIconKind.KeyRound:
                Move(2.586, 17.414);
                Arc(2, 2, 0, false, false, 2, 18.828);
                Line(2, 21);
                Arc(1, 1, 0, false, false, 3, 22);
                Line(6, 22);
                Arc(1, 1, 0, false, false, 7, 21);
                Line(7, 20);
                Arc(1, 1, 0, false, true, 8, 19);
                Line(9, 19);
                Arc(1, 1, 0, false, false, 10, 18);
                Line(10, 17);
                Arc(1, 1, 0, false, true, 11, 16);
                Line(11.172, 16);
                Arc(2, 2, 0, false, false, 12.586, 15.414);
                Line(13.4, 14.6);
                Arc(6.5, 6.5, 0, true, false, 9.4, 10.6);
                Close();
                Move(17, 7.5);
                Arc(0.5, 0.5, 0, false, true, 16, 7.5);
                Arc(0.5, 0.5, 0, false, true, 17, 7.5);
                Close();
                break;
            case SelfUIIconKind.Link2:
                Move(9, 17);
                Line(7, 17);
                Arc(5, 5, 0, false, true, 7, 7);
                Line(9, 7);
                Move(15, 7);
                Line(17, 7);
                Arc(5, 5, 0, true, true, 17, 17);
                Line(15, 17);
                Move(8, 12);
                Line(16, 12);
                break;
            case SelfUIIconKind.LogOut:
                Move(16, 17);
                Line(21, 12);
                Line(16, 7);
                Move(21, 12);
                Line(9, 12);
                Move(9, 21);
                Line(5, 21);
                Arc(2, 2, 0, false, true, 3, 19);
                Line(3, 5);
                Arc(2, 2, 0, false, true, 5, 3);
                Line(9, 3);
                break;
            case SelfUIIconKind.Settings:
                Move(9.671, 4.136);
                Arc(2.34, 2.34, 0, false, true, 14.33, 4.136);
                Arc(2.34, 2.34, 0, false, false, 17.649, 6.051);
                Arc(2.34, 2.34, 0, false, true, 19.979, 10.084);
                Arc(2.34, 2.34, 0, false, false, 19.979, 13.915);
                Arc(2.34, 2.34, 0, false, true, 17.649, 17.948);
                Arc(2.34, 2.34, 0, false, false, 14.33, 19.863);
                Arc(2.34, 2.34, 0, false, true, 9.671, 19.863);
                Arc(2.34, 2.34, 0, false, false, 6.351, 17.948);
                Arc(2.34, 2.34, 0, false, true, 4.021, 13.915);
                Arc(2.34, 2.34, 0, false, false, 4.021, 10.084);
                Arc(2.34, 2.34, 0, false, true, 6.35, 6.051);
                Arc(2.34, 2.34, 0, false, false, 9.669, 4.136);
                Move(15, 12);
                Arc(3, 3, 0, false, true, 9, 12);
                Arc(3, 3, 0, false, true, 15, 12);
                Close();
                break;
            case SelfUIIconKind.Users:
                Move(16, 21);
                Line(16, 19);
                Arc(4, 4, 0, false, false, 12, 15);
                Line(6, 15);
                Arc(4, 4, 0, false, false, 2, 19);
                Line(2, 21);
                Move(16, 3.128);
                Arc(4, 4, 0, false, true, 16, 10.872);
                Move(22, 21);
                Line(22, 19);
                Arc(4, 4, 0, false, false, 19, 15.13);
                Move(13, 7);
                Arc(4, 4, 0, false, true, 5, 7);
                Arc(4, 4, 0, false, true, 13, 7);
                Close();
                break;
            case SelfUIIconKind.LayoutDashboard:
                Move(4, 3);
                Line(9, 3);
                Arc(1, 1, 0, false, true, 10, 4);
                Line(10, 11);
                Arc(1, 1, 0, false, true, 9, 12);
                Line(4, 12);
                Arc(1, 1, 0, false, true, 3, 11);
                Line(3, 4);
                Arc(1, 1, 0, false, true, 4, 3);
                Close();
                Move(15, 3);
                Line(20, 3);
                Arc(1, 1, 0, false, true, 21, 4);
                Line(21, 7);
                Arc(1, 1, 0, false, true, 20, 8);
                Line(15, 8);
                Arc(1, 1, 0, false, true, 14, 7);
                Line(14, 4);
                Arc(1, 1, 0, false, true, 15, 3);
                Close();
                Move(15, 12);
                Line(20, 12);
                Arc(1, 1, 0, false, true, 21, 13);
                Line(21, 20);
                Arc(1, 1, 0, false, true, 20, 21);
                Line(15, 21);
                Arc(1, 1, 0, false, true, 14, 20);
                Line(14, 13);
                Arc(1, 1, 0, false, true, 15, 12);
                Close();
                Move(4, 16);
                Line(9, 16);
                Arc(1, 1, 0, false, true, 10, 17);
                Line(10, 20);
                Arc(1, 1, 0, false, true, 9, 21);
                Line(4, 21);
                Arc(1, 1, 0, false, true, 3, 20);
                Line(3, 17);
                Arc(1, 1, 0, false, true, 4, 16);
                Close();
                break;
            case SelfUIIconKind.Menu:
                Move(4, 5);
                Line(20, 5);
                Move(4, 12);
                Line(20, 12);
                Move(4, 19);
                Line(20, 19);
                break;
            case SelfUIIconKind.PanelLeft:
                Move(5, 3);
                Line(19, 3);
                Arc(2, 2, 0, false, true, 21, 5);
                Line(21, 19);
                Arc(2, 2, 0, false, true, 19, 21);
                Line(5, 21);
                Arc(2, 2, 0, false, true, 3, 19);
                Line(3, 5);
                Arc(2, 2, 0, false, true, 5, 3);
                Close();
                Move(9, 3);
                Line(9, 21);
                break;
            case SelfUIIconKind.Inbox:
                Move(22, 12);
                Line(16, 12);
                Line(14, 15);
                Line(10, 15);
                Line(8, 12);
                Line(2, 12);
                Move(5.45, 5.11);
                Line(2, 12);
                Line(2, 18);
                Arc(2, 2, 0, false, false, 4, 20);
                Line(20, 20);
                Arc(2, 2, 0, false, false, 22, 18);
                Line(22, 12);
                Line(18.55, 5.11);
                Arc(2, 2, 0, false, false, 16.76, 4);
                Line(7.24, 4);
                Arc(2, 2, 0, false, false, 5.45, 5.11);
                Close();
                break;
            case SelfUIIconKind.CircleAlert:
                Move(22, 12);
                Arc(10, 10, 0, false, true, 2, 12);
                Arc(10, 10, 0, false, true, 22, 12);
                Close();
                Move(12, 8);
                Line(12, 12);
                Move(12, 16);
                Line(12.01, 16);
                break;
            case SelfUIIconKind.TriangleAlert:
                Move(21.73, 18);
                Line(13.73, 4);
                Arc(2, 2, 0, false, false, 10.25, 4);
                Line(2.25, 18);
                Arc(2, 2, 0, false, false, 4, 21);
                Line(20, 21);
                Arc(2, 2, 0, false, false, 21.73, 18);
                Move(12, 9);
                Line(12, 13);
                Move(12, 17);
                Line(12.01, 17);
                break;
            case SelfUIIconKind.CircleCheckBig:
                Move(21.801, 10);
                Arc(10, 10, 0, true, true, 17, 3.335);
                Move(9, 11);
                Line(12, 14);
                Line(22, 4);
                break;
            case SelfUIIconKind.Info:
                Move(22, 12);
                Arc(10, 10, 0, false, true, 2, 12);
                Arc(10, 10, 0, false, true, 22, 12);
                Close();
                Move(12, 16);
                Line(12, 12);
                Move(12, 8);
                Line(12.01, 8);
                break;
            case SelfUIIconKind.RotateCw:
                Move(21, 12);
                Arc(9, 9, 0, true, true, 12, 3);
                Cubic(14.52, 3, 16.93, 4, 18.74, 5.74);
                Line(21, 8);
                Move(21, 3);
                Line(21, 8);
                Line(16, 8);
                break;
            case SelfUIIconKind.RefreshCw:
                Move(3, 12);
                Arc(9, 9, 0, false, true, 12, 3);
                Arc(9.75, 9.75, 0, false, true, 18.74, 5.74);
                Line(21, 8);
                Move(21, 3);
                Line(21, 8);
                Line(16, 8);
                Move(21, 12);
                Arc(9, 9, 0, false, true, 12, 21);
                Arc(9.75, 9.75, 0, false, true, 5.26, 18.26);
                Line(3, 16);
                Move(8, 16);
                Line(3, 16);
                Line(3, 21);
                break;
            case SelfUIIconKind.Save:
                Move(15.2, 3);
                Arc(2, 2, 0, false, true, 16.6, 3.6);
                Line(20.4, 7.4);
                Arc(2, 2, 0, false, true, 21, 8.8);
                Line(21, 19);
                Arc(2, 2, 0, false, true, 19, 21);
                Line(5, 21);
                Arc(2, 2, 0, false, true, 3, 19);
                Line(3, 5);
                Arc(2, 2, 0, false, true, 5, 3);
                Close();
                Move(17, 21);
                Line(17, 14);
                Arc(1, 1, 0, false, false, 16, 13);
                Line(8, 13);
                Arc(1, 1, 0, false, false, 7, 14);
                Line(7, 21);
                Move(7, 3);
                Line(7, 7);
                Arc(1, 1, 0, false, false, 8, 8);
                Line(15, 8);
                break;
            case SelfUIIconKind.Trash:
                Move(10, 11);
                Line(10, 17);
                Move(14, 11);
                Line(14, 17);
                Move(19, 6);
                Line(19, 20);
                Arc(2, 2, 0, false, true, 17, 22);
                Line(7, 22);
                Arc(2, 2, 0, false, true, 5, 20);
                Line(5, 6);
                Move(3, 6);
                Line(21, 6);
                Move(8, 6);
                Line(8, 4);
                Arc(2, 2, 0, false, true, 10, 2);
                Line(14, 2);
                Arc(2, 2, 0, false, true, 16, 4);
                Line(16, 6);
                break;
            case SelfUIIconKind.Pencil:
                Move(21.174, 6.812);
                Arc(1, 1, 0, false, false, 17.188, 2.825);
                Line(3.842, 16.174);
                Arc(2, 2, 0, false, false, 3.342, 17.004);
                Line(2.021, 21.356);
                Arc(0.5, 0.5, 0, false, false, 2.644, 21.978);
                Line(6.997, 20.658);
                Arc(2, 2, 0, false, false, 7.827, 20.161);
                Close();
                Move(15, 5);
                Line(19, 9);
                break;
            case SelfUIIconKind.SquarePen:
                Move(12, 3);
                Line(5, 3);
                Arc(2, 2, 0, false, false, 3, 5);
                Line(3, 19);
                Arc(2, 2, 0, false, false, 5, 21);
                Line(19, 21);
                Arc(2, 2, 0, false, false, 21, 19);
                Line(21, 12);
                Move(18.375, 2.625);
                Arc(1, 1, 0, false, true, 21.375, 5.625);
                Line(12.362, 14.639);
                Arc(2, 2, 0, false, true, 11.509, 15.144);
                Line(8.636, 15.984);
                Arc(0.5, 0.5, 0, false, true, 8.016, 15.364);
                Line(8.856, 12.491);
                Arc(2, 2, 0, false, true, 9.362, 11.639);
                Close();
                break;
            case SelfUIIconKind.Mic:
                Move(12, 19);
                Line(12, 22);
                Move(19, 10);
                Line(19, 12);
                Arc(7, 7, 0, false, true, 5, 12);
                Line(5, 10);
                Move(12, 2);
                Line(12, 2);
                Arc(3, 3, 0, false, true, 15, 5);
                Line(15, 12);
                Arc(3, 3, 0, false, true, 12, 15);
                Line(12, 15);
                Arc(3, 3, 0, false, true, 9, 12);
                Line(9, 5);
                Arc(3, 3, 0, false, true, 12, 2);
                Close();
                break;
            case SelfUIIconKind.AudioLines:
                Move(2, 10);
                Line(2, 13);
                Move(6, 6);
                Line(6, 17);
                Move(10, 3);
                Line(10, 21);
                Move(14, 8);
                Line(14, 15);
                Move(18, 5);
                Line(18, 18);
                Move(22, 10);
                Line(22, 13);
                break;
            case SelfUIIconKind.Volume2:
                Move(11, 4.702);
                Arc(0.705, 0.705, 0, false, false, 9.797, 4.204);
                Line(6.413, 7.587);
                Arc(1.4, 1.4, 0, false, true, 5.416, 8);
                Line(3, 8);
                Arc(1, 1, 0, false, false, 2, 9);
                Line(2, 15);
                Arc(1, 1, 0, false, false, 3, 16);
                Line(5.416, 16);
                Arc(1.4, 1.4, 0, false, true, 6.413, 16.413);
                Line(9.796, 19.797);
                Arc(0.705, 0.705, 0, false, false, 11, 19.298);
                Close();
                Move(16, 9);
                Arc(5, 5, 0, false, true, 16, 15);
                Move(19.364, 18.364);
                Arc(9, 9, 0, false, false, 19.364, 5.636);
                break;
            case SelfUIIconKind.VolumeX:
                Move(11, 4.702);
                Arc(0.7, 0.7, 0, false, false, 9.797, 4.204);
                Line(6.413, 7.587);
                Arc(1.4, 1.4, 0, false, true, 5.416, 8);
                Line(3, 8);
                Arc(1, 1, 0, false, false, 2, 9);
                Line(2, 15);
                Arc(1, 1, 0, false, false, 3, 16);
                Line(5.416, 16);
                Arc(1.4, 1.4, 0, false, true, 6.413, 16.413);
                Line(9.796, 19.797);
                Arc(0.7, 0.7, 0, false, false, 11, 19.298);
                Close();
                Move(16.5, 14.5);
                Line(21.5, 9.5);
                Move(16.5, 9.5);
                Line(21.5, 14.5);
                break;
            case SelfUIIconKind.Zap:
                Move(15.914, 4);
                Arc(1.5, 1.5, 0, false, false, 13.44, 2.439);
                Line(4.44, 11.439);
                Arc(1.5, 1.5, 0, false, false, 5.5, 14);
                Line(9.502, 14);
                Arc(0.5, 0.5, 0, false, true, 9.973, 14.666);
                Line(8.086, 20);
                Arc(1.5, 1.5, 0, false, false, 10.561, 21.56);
                Line(19.561, 12.56);
                Arc(1.5, 1.5, 0, false, false, 18.5, 10);
                Line(14.503, 10);
                Arc(0.5, 0.5, 0, false, true, 14.031, 9.333);
                Close();
                break;
            case SelfUIIconKind.ListChecks:
                Move(13, 5);
                Line(21, 5);
                Move(13, 12);
                Line(21, 12);
                Move(13, 19);
                Line(21, 19);
                Move(3, 17);
                Line(5, 19);
                Line(9, 15);
                Move(3, 7);
                Line(5, 9);
                Line(9, 5);
                break;
            case SelfUIIconKind.ListEnd:
                Move(16, 5);
                Line(3, 5);
                Move(16, 12);
                Line(3, 12);
                Move(9, 19);
                Line(3, 19);
                Move(16, 16);
                Line(13, 19);
                Line(16, 22);
                Move(21, 5);
                Line(21, 17);
                Arc(2, 2, 0, false, true, 19, 19);
                Line(13, 19);
                break;
            case SelfUIIconKind.MessageCircle:
                Move(2.992, 16.342);
                Arc(2, 2, 0, false, true, 3.086, 17.509);
                Line(2.021, 20.799);
                Arc(1, 1, 0, false, false, 3.257, 21.967);
                Line(6.67, 20.969);
                Arc(2, 2, 0, false, true, 7.769, 21.061);
                Arc(10, 10, 0, true, false, 2.992, 16.342);
                break;
            case SelfUIIconKind.SquareTerminal:
                Move(7, 11);
                Line(9, 9);
                Line(7, 7);
                Move(11, 13);
                Line(15, 13);
                Move(5, 3);
                Line(19, 3);
                Arc(2, 2, 0, false, true, 21, 5);
                Line(21, 19);
                Arc(2, 2, 0, false, true, 19, 21);
                Line(5, 21);
                Arc(2, 2, 0, false, true, 3, 19);
                Line(3, 5);
                Arc(2, 2, 0, false, true, 5, 3);
                Close();
                break;
            case SelfUIIconKind.Wrench:
                Move(14.7, 6.3);
                Arc(1, 1, 0, false, false, 14.7, 7.7);
                Line(16.3, 9.3);
                Arc(1, 1, 0, false, false, 17.7, 9.3);
                Line(20.806, 6.195);
                Cubic(21.126, 5.873, 21.669, 5.975, 21.789, 6.413);
                Arc(6, 6, 0, false, true, 13.53, 13.47);
                Line(5.62, 21.38);
                Arc(1, 1, 0, false, true, 2.621, 18.38);
                Line(10.531, 10.47);
                Arc(6, 6, 0, false, true, 17.588, 2.211);
                Cubic(18.026, 2.331, 18.128, 2.873, 17.807, 3.195);
                Close();
                break;
            case SelfUIIconKind.Globe:
                Move(22, 12);
                Arc(10, 10, 0, false, true, 2, 12);
                Arc(10, 10, 0, false, true, 22, 12);
                Close();
                Move(12, 2);
                Arc(14.5, 14.5, 0, false, false, 12, 22);
                Arc(14.5, 14.5, 0, false, false, 12, 2);
                Move(2, 12);
                Line(22, 12);
                break;
            case SelfUIIconKind.Sparkles:
                Move(11.017, 2.814);
                Arc(1, 1, 0, false, true, 12.983, 2.814);
                Line(14.034, 8.372);
                Arc(2, 2, 0, false, false, 15.628, 9.966);
                Line(21.186, 11.017);
                Arc(1, 1, 0, false, true, 21.186, 12.983);
                Line(15.628, 14.034);
                Arc(2, 2, 0, false, false, 14.034, 15.628);
                Line(12.983, 21.186);
                Arc(1, 1, 0, false, true, 11.017, 21.186);
                Line(9.966, 15.628);
                Arc(2, 2, 0, false, false, 8.372, 14.034);
                Line(2.814, 12.983);
                Arc(1, 1, 0, false, true, 2.814, 11.017);
                Line(8.372, 9.966);
                Arc(2, 2, 0, false, false, 9.966, 8.372);
                Close();
                Move(20, 2);
                Line(20, 6);
                Move(22, 4);
                Line(18, 4);
                Move(6, 20);
                Arc(2, 2, 0, false, true, 2, 20);
                Arc(2, 2, 0, false, true, 6, 20);
                Close();
                break;
            case SelfUIIconKind.Calendar:
                Move(8, 2);
                Line(8, 5);
                Move(16, 2);
                Line(16, 5);
                Move(5, 3);
                Line(19, 3);
                Arc(2, 2, 0, false, true, 21, 5);
                Line(21, 19);
                Arc(2, 2, 0, false, true, 19, 21);
                Line(5, 21);
                Arc(2, 2, 0, false, true, 3, 19);
                Line(3, 5);
                Arc(2, 2, 0, false, true, 5, 3);
                Close();
                Move(3, 9);
                Line(21, 9);
                break;
            case SelfUIIconKind.Tag:
                Move(12.586, 2.586);
                Arc(2, 2, 0, false, false, 11.172, 2);
                Line(4, 2);
                Arc(2, 2, 0, false, false, 2, 4);
                Line(2, 11.172);
                Arc(2, 2, 0, false, false, 2.586, 12.586);
                Line(11.29, 21.29);
                Arc(2.426, 2.426, 0, false, false, 14.71, 21.29);
                Line(21.29, 14.71);
                Arc(2.426, 2.426, 0, false, false, 21.29, 11.29);
                Close();
                Move(8, 7.5);
                Arc(0.5, 0.5, 0, false, true, 7, 7.5);
                Arc(0.5, 0.5, 0, false, true, 8, 7.5);
                Close();
                break;
            case SelfUIIconKind.SlidersHorizontal:
                Move(10, 5);
                Line(3, 5);
                Move(12, 19);
                Line(3, 19);
                Move(14, 3);
                Line(14, 7);
                Move(16, 17);
                Line(16, 21);
                Move(21, 12);
                Line(12, 12);
                Move(21, 19);
                Line(16, 19);
                Move(21, 5);
                Line(14, 5);
                Move(8, 10);
                Line(8, 14);
                Move(8, 12);
                Line(3, 12);
                break;
            case SelfUIIconKind.Eraser:
                Move(21, 21);
                Line(8, 21);
                Arc(2, 2, 0, false, true, 6.58, 20.413);
                Line(2.586, 16.414);
                Arc(2, 2, 0, false, true, 2.586, 13.586);
                Line(12.586, 3.586);
                Arc(2, 2, 0, false, true, 15.415, 3.586);
                Line(21.414, 9.586);
                Arc(2, 2, 0, false, true, 21.414, 12.414);
                Line(12.834, 21);
                Move(5.082, 11.09);
                Line(13.91, 19.918);
                break;
            case SelfUIIconKind.GitFork:
                Move(15, 18);
                Arc(3, 3, 0, false, true, 9, 18);
                Arc(3, 3, 0, false, true, 15, 18);
                Close();
                Move(9, 6);
                Arc(3, 3, 0, false, true, 3, 6);
                Arc(3, 3, 0, false, true, 9, 6);
                Close();
                Move(21, 6);
                Arc(3, 3, 0, false, true, 15, 6);
                Arc(3, 3, 0, false, true, 21, 6);
                Close();
                Move(18, 9);
                Line(18, 11);
                Cubic(18, 11.6, 17.6, 12, 17, 12);
                Line(7, 12);
                Cubic(6.4, 12, 6, 11.6, 6, 11);
                Line(6, 9);
                Move(12, 12);
                Line(12, 15);
                break;
            case SelfUIIconKind.Send:
                Move(14.536, 21.686);
                Arc(0.5, 0.5, 0, false, false, 15.473, 21.662);
                Line(21.973, 2.662);
                Arc(0.496, 0.496, 0, false, false, 21.338, 2.027);
                Line(2.338, 8.527);
                Arc(0.5, 0.5, 0, false, false, 2.314, 9.464);
                Line(10.244, 12.644);
                Arc(2, 2, 0, false, true, 11.356, 13.754);
                Close();
                Move(21.854, 2.147);
                Line(10.914, 13.086);
                break;
            case SelfUIIconKind.Square:
                Move(5, 3);
                Line(19, 3);
                Arc(2, 2, 0, false, true, 21, 5);
                Line(21, 19);
                Arc(2, 2, 0, false, true, 19, 21);
                Line(5, 21);
                Arc(2, 2, 0, false, true, 3, 19);
                Line(3, 5);
                Arc(2, 2, 0, false, true, 5, 3);
                Close();
                break;
            case SelfUIIconKind.ThumbsUp:
                Move(15, 5.88);
                Line(14, 10);
                Line(19.83, 10);
                Arc(2, 2, 0, false, true, 21.75, 12.56);
                Line(19.42, 20.56);
                Arc(2, 2, 0, false, true, 17.5, 22);
                Line(4, 22);
                Arc(2, 2, 0, false, true, 2, 20);
                Line(2, 12);
                Arc(2, 2, 0, false, true, 4, 10);
                Line(6.76, 10);
                Arc(2, 2, 0, false, false, 8.55, 8.89);
                Line(12, 2);
                Arc(3.13, 3.13, 0, false, true, 15, 5.88);
                Close();
                Move(7, 10);
                Line(7, 22);
                break;
            case SelfUIIconKind.ThumbsDown:
                Move(9, 18.12);
                Line(10, 14);
                Line(4.17, 14);
                Arc(2, 2, 0, false, true, 2.25, 11.44);
                Line(4.58, 3.44);
                Arc(2, 2, 0, false, true, 6.5, 2);
                Line(20, 2);
                Arc(2, 2, 0, false, true, 22, 4);
                Line(22, 12);
                Arc(2, 2, 0, false, true, 20, 14);
                Line(17.24, 14);
                Arc(2, 2, 0, false, false, 15.45, 15.11);
                Line(12, 22);
                Arc(3.13, 3.13, 0, false, true, 9, 18.12);
                Close();
                Move(17, 14);
                Line(17, 2);
                break;
            case SelfUIIconKind.RotateCcw:
                Move(3, 12);
                Arc(9, 9, 0, true, false, 12, 3);
                Arc(9.75, 9.75, 0, false, false, 5.26, 5.74);
                Line(3, 8);
                Move(3, 3);
                Line(3, 8);
                Line(8, 8);
                break;
            case SelfUIIconKind.Star:
                Move(11.525, 2.295);
                Arc(0.53, 0.53, 0, false, true, 12.475, 2.295);
                Line(14.785, 6.974);
                Arc(2.123, 2.123, 0, false, false, 16.38, 8.134);
                Line(21.546, 8.89);
                Arc(0.53, 0.53, 0, false, true, 21.84, 9.794);
                Line(18.104, 13.432);
                Arc(2.123, 2.123, 0, false, false, 17.493, 15.31);
                Line(18.375, 20.45);
                Arc(0.53, 0.53, 0, false, true, 17.604, 21.01);
                Line(12.986, 18.582);
                Arc(2.122, 2.122, 0, false, false, 11.013, 18.582);
                Line(6.396, 21.01);
                Arc(0.53, 0.53, 0, false, true, 5.626, 20.45);
                Line(6.507, 15.311);
                Arc(2.122, 2.122, 0, false, false, 5.896, 13.432);
                Line(2.16, 9.795);
                Arc(0.53, 0.53, 0, false, true, 2.454, 8.889);
                Line(7.619, 8.134);
                Arc(2.122, 2.122, 0, false, false, 9.216, 6.974);
                Close();
                break;
            case SelfUIIconKind.CheckCheck:
                Move(18, 6);
                Line(7, 17);
                Line(2, 12);
                Move(22, 10);
                Line(14.5, 17.5);
                Line(13, 16);
                break;
            case SelfUIIconKind.Circle:
                Move(22, 12);
                Arc(10, 10, 0, false, true, 2, 12);
                Arc(10, 10, 0, false, true, 22, 12);
                Close();
                break;
            case SelfUIIconKind.Laptop:
                Move(18, 5);
                Arc(2, 2, 0, false, true, 20, 7);
                Line(20, 15.526);
                Arc(2, 2, 0, false, false, 20.212, 16.423);
                Line(21.28, 18.55);
                Arc(1, 1, 0, false, true, 20.38, 20);
                Line(3.62, 20);
                Arc(1, 1, 0, false, true, 2.72, 18.55);
                Line(3.788, 16.423);
                Arc(2, 2, 0, false, false, 4, 15.526);
                Line(4, 7);
                Arc(2, 2, 0, false, true, 6, 5);
                Close();
                Move(20.054, 15.987);
                Line(3.946, 15.987);
                break;
            case SelfUIIconKind.Power:
                Move(12, 2);
                Line(12, 12);
                Move(18.4, 6.6);
                Arc(9, 9, 0, true, true, 5.63, 6.64);
                break;
            case SelfUIIconKind.Languages:
                Move(5, 8);
                Line(11, 14);
                Move(4, 14);
                Line(10, 8);
                Line(12, 5);
                Move(2, 5);
                Line(14, 5);
                Move(7, 2);
                Line(8, 2);
                Move(22, 22);
                Line(17, 12);
                Line(12, 22);
                Move(14, 18);
                Line(20, 18);
                break;
            case SelfUIIconKind.Monitor:
                Move(4, 3);
                Line(20, 3);
                Arc(2, 2, 0, false, true, 22, 5);
                Line(22, 15);
                Arc(2, 2, 0, false, true, 20, 17);
                Line(4, 17);
                Arc(2, 2, 0, false, true, 2, 15);
                Line(2, 5);
                Arc(2, 2, 0, false, true, 4, 3);
                Close();
                Move(8, 21);
                Line(16, 21);
                Move(12, 17);
                Line(12, 21);
                break;
            case SelfUIIconKind.Server:
                Move(4, 2);
                Line(20, 2);
                Arc(2, 2, 0, false, true, 22, 4);
                Line(22, 8);
                Arc(2, 2, 0, false, true, 20, 10);
                Line(4, 10);
                Arc(2, 2, 0, false, true, 2, 8);
                Line(2, 4);
                Arc(2, 2, 0, false, true, 4, 2);
                Close();
                Move(4, 14);
                Line(20, 14);
                Arc(2, 2, 0, false, true, 22, 16);
                Line(22, 20);
                Arc(2, 2, 0, false, true, 20, 22);
                Line(4, 22);
                Arc(2, 2, 0, false, true, 2, 20);
                Line(2, 16);
                Arc(2, 2, 0, false, true, 4, 14);
                Close();
                Move(6, 6);
                Line(6.01, 6);
                Move(6, 18);
                Line(6.01, 18);
                break;
            case SelfUIIconKind.Layers:
                Move(12.83, 2.18);
                Arc(2, 2, 0, false, false, 11.17, 2.18);
                Line(2.6, 6.08);
                Arc(1, 1, 0, false, false, 2.6, 7.91);
                Line(11.18, 11.82);
                Arc(2, 2, 0, false, false, 12.84, 11.82);
                Line(21.42, 7.92);
                Arc(1, 1, 0, false, false, 21.42, 6.09);
                Close();
                Move(22, 17.65);
                Line(12.83, 21.81);
                Arc(2, 2, 0, false, true, 11.17, 21.81);
                Line(2, 17.65);
                Move(22, 12.65);
                Line(12.83, 16.81);
                Arc(2, 2, 0, false, true, 11.17, 16.81);
                Line(2, 12.65);
                break;
            case SelfUIIconKind.User:
                Move(20, 21);
                Arc(8, 8, 0, false, false, 4, 21);
                Move(8, 7);
                Arc(4, 4, 0, true, true, 16, 7);
                Arc(4, 4, 0, true, true, 8, 7);
                Close();
                break;
        }
        return geometry;
    }

    public static FrameworkElement CreateBrandMark(double size = 48)
    {
        var canvas = new Canvas { Width = 48, Height = 48 };
        canvas.Children.Add(new Rectangle { Width = 48, Height = 48, RadiusX = 13, RadiusY = 13, Fill = BrushHex(0x1E, 0x26, 0x33) });
        var sGeom = new PathGeometry();
        var sFig = new PathFigure { StartPoint = new Point(33.5, 15), IsFilled = false };
        sFig.Segments.Add(new LineSegment { Point = new Point(20.5, 15) });
        sFig.Segments.Add(new BezierSegment { Point1 = new Point(17.46, 15), Point2 = new Point(15, 17.46), Point3 = new Point(15, 20.5) });
        sFig.Segments.Add(new BezierSegment { Point1 = new Point(15, 23.54), Point2 = new Point(17.46, 26), Point3 = new Point(20.5, 26) });
        sFig.Segments.Add(new LineSegment { Point = new Point(27.5, 26) });
        sFig.Segments.Add(new BezierSegment { Point1 = new Point(30.54, 26), Point2 = new Point(33, 28.46), Point3 = new Point(33, 31.5) });
        sFig.Segments.Add(new BezierSegment { Point1 = new Point(33, 34.54), Point2 = new Point(30.54, 37), Point3 = new Point(27.5, 37) });
        sFig.Segments.Add(new LineSegment { Point = new Point(14.5, 37) });
        sGeom.Figures.Add(sFig);
        canvas.Children.Add(new Microsoft.UI.Xaml.Shapes.Path { Width = 48, Height = 48, Data = sGeom, Stroke = BrushHex(0xF8, 0xF9, 0xFF), StrokeThickness = 5, StrokeStartLineCap = PenLineCap.Round, StrokeEndLineCap = PenLineCap.Round, StrokeLineJoin = PenLineJoin.Round });
        var node1 = new Rectangle { Width = 5, Height = 5, RadiusX = 1.5, RadiusY = 1.5, Fill = BrushHex(0xB7, 0xC2, 0xCC) };
        Canvas.SetLeft(node1, 31); Canvas.SetTop(node1, 12.5); canvas.Children.Add(node1);
        var node2 = new Rectangle { Width = 5, Height = 5, RadiusX = 1.5, RadiusY = 1.5, Fill = BrushHex(0xB7, 0xC2, 0xCC) };
        Canvas.SetLeft(node2, 12); Canvas.SetTop(node2, 34.5); canvas.Children.Add(node2);
        return new Viewbox { Width = size, Height = size, Stretch = Stretch.Uniform, Child = canvas };
    }

    public static FrameworkElement CreateSampleCover(string kind, double width, double height)
    {
        if (kind == "layout" || kind == "changes")
        {
            var c = new Canvas { Width = 80, Height = 80 };
            void Rect(double x, double y, double w, double h, double r, SolidColorBrush fill, SolidColorBrush? stroke = null)
            {
                var rect = new Rectangle { Width = w, Height = h, RadiusX = r, RadiusY = r, Fill = fill, Stroke = stroke, StrokeThickness = stroke is null ? 0 : 1 };
                Canvas.SetLeft(rect, x); Canvas.SetTop(rect, y); c.Children.Add(rect);
            }
            void Seg(double x1, double y1, double x2, double y2, SolidColorBrush stroke)
            {
                c.Children.Add(new Line { X1 = x1, Y1 = y1, X2 = x2, Y2 = y2, Stroke = stroke, StrokeThickness = 2 });
            }
            Rect(0, 0, 80, 80, 5, new SolidColorBrush(Colors.White));
            if (kind == "layout")
            {
                Rect(5, 6, 70, 8, 2, BrushHex(0xED, 0xF0, 0xF5));
                Seg(9, 10, 27, 10, BrushHex(0xA6, 0xAF, 0xC0));
                Seg(55, 10, 70, 10, BrushHex(0xA6, 0xAF, 0xC0));
                Rect(5, 19, 16, 55, 2, BrushHex(0xF4, 0xF5, 0xF8));
                Seg(9, 25, 17, 25, BrushHex(0xB7, 0xBD, 0xCA));
                Seg(9, 32, 16, 32, BrushHex(0xB7, 0xBD, 0xCA));
                Seg(9, 39, 17, 39, BrushHex(0xB7, 0xBD, 0xCA));
                Rect(27, 21, 45, 9, 3, BrushHex(0xE6, 0xEB, 0xF9));
                Seg(28, 38, 69, 38, BrushHex(0xAE, 0xB6, 0xC6));
                Seg(28, 44, 63, 44, BrushHex(0xAE, 0xB6, 0xC6));
                Seg(28, 50, 66, 50, BrushHex(0xAE, 0xB6, 0xC6));
                Rect(26, 58, 48, 16, 5, BrushHex(0xF5, 0xF6, 0xF8), BrushHex(0xD9, 0xDD, 0xE5));
                Seg(31, 63, 53, 63, BrushHex(0xB9, 0xC1, 0xD0));
                Seg(31, 68, 48, 68, BrushHex(0xB9, 0xC1, 0xD0));
            }
            else
            {
                Rect(5, 6, 70, 9, 2, BrushHex(0xED, 0xF0, 0xF5));
                Seg(9, 10, 28, 10, BrushHex(0xA6, 0xAF, 0xC0));
                Seg(55, 10, 70, 10, BrushHex(0xA6, 0xAF, 0xC0));
                Rect(6, 21, 68, 25, 3, BrushHex(0xF7, 0xF8, 0xFB));
                Seg(11, 27, 51, 27, BrushHex(0xB7, 0xBD, 0xCA));
                Seg(11, 33, 58, 33, BrushHex(0xB7, 0xBD, 0xCA));
                Seg(11, 39, 44, 39, BrushHex(0xB7, 0xBD, 0xCA));
                Seg(11, 54, 36, 54, BrushHex(0x8C, 0xA9, 0x9B));
                Seg(11, 61, 44, 61, BrushHex(0x8C, 0xA9, 0x9B));
                Seg(11, 68, 32, 68, BrushHex(0x8C, 0xA9, 0x9B));
                Rect(52, 53, 21, 18, 4, BrushHex(0xEE, 0xF1, 0xF7), BrushHex(0xD9, 0xDD, 0xE5));
                Seg(57, 59, 68, 59, BrushHex(0xA6, 0xAF, 0xC0));
                Seg(57, 65, 66, 65, BrushHex(0xA6, 0xAF, 0xC0));
            }
            return new Viewbox { Width = width, Height = height, Stretch = Stretch.Uniform, Child = c };
        }
        var box = new Grid
        {
            HorizontalAlignment = HorizontalAlignment.Stretch,
            Height = height,
            Background = BrushHex(0xD9, 0xE7, 0xF1),
        };
        var d = System.Math.Min(width, height) * 0.6;
        box.Children.Add(new Ellipse { Width = d, Height = d, Fill = BrushHex(0x38, 0x59, 0x70), HorizontalAlignment = HorizontalAlignment.Center, VerticalAlignment = VerticalAlignment.Center });
        return box;
    }

    private static SolidColorBrush BrushHex(byte r, byte g, byte b) => new(Color.FromArgb(0xFF, r, g, b));
}
