package dev.selfui.core

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.graphics.vector.path
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

public enum class SelfUIIconKind(public val wireName: String) {
    Plus("plus"),
    X("x"),
    Check("check"),
    ChevronDown("chevron-down"),
    ChevronRight("chevron-right"),
    ChevronLeft("chevron-left"),
    ChevronUp("chevron-up"),
    ArrowLeft("arrow-left"),
    ArrowRight("arrow-right"),
    ArrowUp("arrow-up"),
    ArrowUpRight("arrow-up-right"),
    Search("search"),
    Ellipsis("ellipsis"),
    Eye("eye"),
    EyeOff("eye-off"),
    Copy("copy"),
    Download("download"),
    TextWrap("text-wrap"),
    Upload("upload"),
    FileText("file-text"),
    FileCode("file-code"),
    FileDiff("file-diff"),
    Folder("folder"),
    Archive("archive"),
    Image("image"),
    Sun("sun"),
    Moon("moon"),
    Bell("bell"),
    ShieldCheck("shield-check"),
    Shield("shield"),
    ShieldAlert("shield-alert"),
    KeyRound("key-round"),
    Link2("link-2"),
    LogOut("log-out"),
    Settings("settings"),
    Users("users"),
    LayoutDashboard("layout-dashboard"),
    Menu("menu"),
    PanelLeft("panel-left"),
    Inbox("inbox"),
    CircleAlert("circle-alert"),
    TriangleAlert("triangle-alert"),
    CircleCheckBig("circle-check-big"),
    Info("info"),
    RotateCw("rotate-cw"),
    RefreshCw("refresh-cw"),
    Save("save"),
    Trash("trash"),
    Pencil("pencil"),
    SquarePen("square-pen"),
    Mic("mic"),
    AudioLines("audio-lines"),
    Volume2("volume-2"),
    VolumeX("volume-x"),
    Zap("zap"),
    ListChecks("list-checks"),
    ListEnd("list-end"),
    MessageCircle("message-circle"),
    SquareTerminal("square-terminal"),
    Wrench("wrench"),
    Globe("globe"),
    Sparkles("sparkles"),
    Calendar("calendar"),
    Tag("tag"),
    SlidersHorizontal("sliders-horizontal"),
    Eraser("eraser"),
    GitFork("git-fork"),
    Send("send"),
    Square("square"),
    ThumbsUp("thumbs-up"),
    ThumbsDown("thumbs-down"),
    RotateCcw("rotate-ccw"),
    Star("star"),
    CheckCheck("check-check"),
    Circle("circle"),
    Laptop("laptop");

    public companion object {
        private val byName: Map<String, SelfUIIconKind> = entries.associateBy { it.wireName }
        public fun fromName(name: String): SelfUIIconKind? = byName[name]
    }
}

public object SelfUIIcons {
    private val cache: MutableMap<Pair<SelfUIIconKind, Boolean>, ImageVector> = mutableMapOf()

    public fun vector(kind: SelfUIIconKind, filled: Boolean = false): ImageVector =
        cache.getOrPut(kind to filled) { buildVector(kind, filled) }

    private fun buildVector(kind: SelfUIIconKind, filled: Boolean = false): ImageVector {
        val builder = ImageVector.Builder(
            name = kind.wireName,
            defaultWidth = 24.dp,
            defaultHeight = 24.dp,
            viewportWidth = 24f,
            viewportHeight = 24f,
        )
        builder.path(
            fill = if (filled) SolidColor(Color.Black) else null,
            stroke = SolidColor(Color.Black),
            strokeLineWidth = 1.8f,
            strokeLineCap = StrokeCap.Round,
            strokeLineJoin = StrokeJoin.Round,
        ) {
            when (kind) {
                SelfUIIconKind.Plus -> {
                    moveTo(5f, 12f)
                    lineTo(19f, 12f)
                    moveTo(12f, 5f)
                    lineTo(12f, 19f)
                }
                SelfUIIconKind.X -> {
                    moveTo(18f, 6f)
                    lineTo(6f, 18f)
                    moveTo(6f, 6f)
                    lineTo(18f, 18f)
                }
                SelfUIIconKind.Check -> {
                    moveTo(20f, 6f)
                    lineTo(9f, 17f)
                    lineTo(4f, 12f)
                }
                SelfUIIconKind.ChevronDown -> {
                    moveTo(6f, 9f)
                    lineTo(12f, 15f)
                    lineTo(18f, 9f)
                }
                SelfUIIconKind.ChevronRight -> {
                    moveTo(9f, 18f)
                    lineTo(15f, 12f)
                    lineTo(9f, 6f)
                }
                SelfUIIconKind.ChevronLeft -> {
                    moveTo(15f, 18f)
                    lineTo(9f, 12f)
                    lineTo(15f, 6f)
                }
                SelfUIIconKind.ChevronUp -> {
                    moveTo(18f, 15f)
                    lineTo(12f, 9f)
                    lineTo(6f, 15f)
                }
                SelfUIIconKind.ArrowLeft -> {
                    moveTo(12f, 19f)
                    lineTo(5f, 12f)
                    lineTo(12f, 5f)
                    moveTo(19f, 12f)
                    lineTo(5f, 12f)
                }
                SelfUIIconKind.ArrowRight -> {
                    moveTo(5f, 12f)
                    lineTo(19f, 12f)
                    moveTo(12f, 5f)
                    lineTo(19f, 12f)
                    lineTo(12f, 19f)
                }
                SelfUIIconKind.ArrowUp -> {
                    moveTo(5f, 12f)
                    lineTo(12f, 5f)
                    lineTo(19f, 12f)
                    moveTo(12f, 19f)
                    lineTo(12f, 5f)
                }
                SelfUIIconKind.ArrowUpRight -> {
                    moveTo(7f, 7f)
                    lineTo(17f, 7f)
                    lineTo(17f, 17f)
                    moveTo(7f, 17f)
                    lineTo(17f, 7f)
                }
                SelfUIIconKind.Search -> {
                    moveTo(21f, 21f)
                    lineTo(16.66f, 16.66f)
                    moveTo(19f, 11f)
                    arcTo(8f, 8f, 0f, false, true, 3f, 11f)
                    arcTo(8f, 8f, 0f, false, true, 19f, 11f)
                    close()
                }
                SelfUIIconKind.Ellipsis -> {
                    moveTo(13f, 12f)
                    arcTo(1f, 1f, 0f, false, true, 11f, 12f)
                    arcTo(1f, 1f, 0f, false, true, 13f, 12f)
                    close()
                    moveTo(20f, 12f)
                    arcTo(1f, 1f, 0f, false, true, 18f, 12f)
                    arcTo(1f, 1f, 0f, false, true, 20f, 12f)
                    close()
                    moveTo(6f, 12f)
                    arcTo(1f, 1f, 0f, false, true, 4f, 12f)
                    arcTo(1f, 1f, 0f, false, true, 6f, 12f)
                    close()
                }
                SelfUIIconKind.Eye -> {
                    moveTo(2.062f, 12.348f)
                    arcTo(1f, 1f, 0f, false, true, 2.062f, 11.652f)
                    arcTo(10.75f, 10.75f, 0f, false, true, 21.938f, 11.652f)
                    arcTo(1f, 1f, 0f, false, true, 21.938f, 12.348f)
                    arcTo(10.75f, 10.75f, 0f, false, true, 2.062f, 12.348f)
                    moveTo(15f, 12f)
                    arcTo(3f, 3f, 0f, false, true, 9f, 12f)
                    arcTo(3f, 3f, 0f, false, true, 15f, 12f)
                    close()
                }
                SelfUIIconKind.EyeOff -> {
                    moveTo(10.733f, 5.076f)
                    arcTo(10.744f, 10.744f, 0f, false, true, 21.938f, 11.651f)
                    arcTo(1f, 1f, 0f, false, true, 21.938f, 12.347f)
                    arcTo(10.747f, 10.747f, 0f, false, true, 20.494f, 14.837f)
                    moveTo(14.084f, 14.158f)
                    arcTo(3f, 3f, 0f, false, true, 9.842f, 9.916f)
                    moveTo(17.479f, 17.499f)
                    arcTo(10.75f, 10.75f, 0f, false, true, 2.062f, 12.348f)
                    arcTo(1f, 1f, 0f, false, true, 2.062f, 11.652f)
                    arcTo(10.75f, 10.75f, 0f, false, true, 6.508f, 6.509f)
                    moveTo(2f, 2f)
                    lineTo(22f, 22f)
                }
                SelfUIIconKind.Copy -> {
                    moveTo(10f, 8f)
                    lineTo(20f, 8f)
                    arcTo(2f, 2f, 0f, false, true, 22f, 10f)
                    lineTo(22f, 20f)
                    arcTo(2f, 2f, 0f, false, true, 20f, 22f)
                    lineTo(10f, 22f)
                    arcTo(2f, 2f, 0f, false, true, 8f, 20f)
                    lineTo(8f, 10f)
                    arcTo(2f, 2f, 0f, false, true, 10f, 8f)
                    close()
                    moveTo(4f, 16f)
                    curveTo(2.9f, 16f, 2f, 15.1f, 2f, 14f)
                    lineTo(2f, 4f)
                    curveTo(2f, 2.9f, 2.9f, 2f, 4f, 2f)
                    lineTo(14f, 2f)
                    curveTo(15.1f, 2f, 16f, 2.9f, 16f, 4f)
                }
                SelfUIIconKind.Download -> {
                    moveTo(12f, 15f)
                    lineTo(12f, 3f)
                    moveTo(21f, 15f)
                    lineTo(21f, 19f)
                    arcTo(2f, 2f, 0f, false, true, 19f, 21f)
                    lineTo(5f, 21f)
                    arcTo(2f, 2f, 0f, false, true, 3f, 19f)
                    lineTo(3f, 15f)
                    moveTo(7f, 10f)
                    lineTo(12f, 15f)
                    lineTo(17f, 10f)
                }
                SelfUIIconKind.TextWrap -> {
                    moveTo(16f, 16f)
                    lineTo(13f, 19f)
                    lineTo(16f, 22f)
                    moveTo(3f, 12f)
                    lineTo(17.5f, 12f)
                    arcTo(1f, 1f, 0f, false, true, 17.5f, 19f)
                    lineTo(13f, 19f)
                    moveTo(3f, 19f)
                    lineTo(9f, 19f)
                    moveTo(3f, 5f)
                    lineTo(21f, 5f)
                }
                SelfUIIconKind.Upload -> {
                    moveTo(12f, 3f)
                    lineTo(12f, 15f)
                    moveTo(17f, 8f)
                    lineTo(12f, 3f)
                    lineTo(7f, 8f)
                    moveTo(21f, 15f)
                    lineTo(21f, 19f)
                    arcTo(2f, 2f, 0f, false, true, 19f, 21f)
                    lineTo(5f, 21f)
                    arcTo(2f, 2f, 0f, false, true, 3f, 19f)
                    lineTo(3f, 15f)
                }
                SelfUIIconKind.FileText -> {
                    moveTo(6f, 22f)
                    arcTo(2f, 2f, 0f, false, true, 4f, 20f)
                    lineTo(4f, 4f)
                    arcTo(2f, 2f, 0f, false, true, 6f, 2f)
                    lineTo(14f, 2f)
                    arcTo(2.4f, 2.4f, 0f, false, true, 15.704f, 2.706f)
                    lineTo(19.292f, 6.294f)
                    arcTo(2.4f, 2.4f, 0f, false, true, 20f, 8f)
                    lineTo(20f, 20f)
                    arcTo(2f, 2f, 0f, false, true, 18f, 22f)
                    close()
                    moveTo(14f, 2f)
                    lineTo(14f, 7f)
                    arcTo(1f, 1f, 0f, false, false, 15f, 8f)
                    lineTo(20f, 8f)
                    moveTo(10f, 9f)
                    lineTo(8f, 9f)
                    moveTo(16f, 13f)
                    lineTo(8f, 13f)
                    moveTo(16f, 17f)
                    lineTo(8f, 17f)
                }
                SelfUIIconKind.FileCode -> {
                    moveTo(6f, 22f)
                    arcTo(2f, 2f, 0f, false, true, 4f, 20f)
                    lineTo(4f, 4f)
                    arcTo(2f, 2f, 0f, false, true, 6f, 2f)
                    lineTo(14f, 2f)
                    arcTo(2.4f, 2.4f, 0f, false, true, 15.704f, 2.706f)
                    lineTo(19.292f, 6.294f)
                    arcTo(2.4f, 2.4f, 0f, false, true, 20f, 8f)
                    lineTo(20f, 20f)
                    arcTo(2f, 2f, 0f, false, true, 18f, 22f)
                    close()
                    moveTo(14f, 2f)
                    lineTo(14f, 7f)
                    arcTo(1f, 1f, 0f, false, false, 15f, 8f)
                    lineTo(20f, 8f)
                    moveTo(10f, 12.5f)
                    lineTo(8f, 15f)
                    lineTo(10f, 17.5f)
                    moveTo(14f, 12.5f)
                    lineTo(16f, 15f)
                    lineTo(14f, 17.5f)
                }
                SelfUIIconKind.FileDiff -> {
                    moveTo(6f, 22f)
                    arcTo(2f, 2f, 0f, false, true, 4f, 20f)
                    lineTo(4f, 4f)
                    arcTo(2f, 2f, 0f, false, true, 6f, 2f)
                    lineTo(14f, 2f)
                    arcTo(2.4f, 2.4f, 0f, false, true, 15.704f, 2.706f)
                    lineTo(19.292f, 6.294f)
                    arcTo(2.4f, 2.4f, 0f, false, true, 20f, 8f)
                    lineTo(20f, 20f)
                    arcTo(2f, 2f, 0f, false, true, 18f, 22f)
                    close()
                    moveTo(9f, 10f)
                    lineTo(15f, 10f)
                    moveTo(12f, 13f)
                    lineTo(12f, 7f)
                    moveTo(9f, 17f)
                    lineTo(15f, 17f)
                }
                SelfUIIconKind.Folder -> {
                    moveTo(20f, 20f)
                    arcTo(2f, 2f, 0f, false, false, 22f, 18f)
                    lineTo(22f, 8f)
                    arcTo(2f, 2f, 0f, false, false, 20f, 6f)
                    lineTo(12.1f, 6f)
                    arcTo(2f, 2f, 0f, false, true, 10.41f, 5.1f)
                    lineTo(9.6f, 3.9f)
                    arcTo(2f, 2f, 0f, false, false, 7.93f, 3f)
                    lineTo(4f, 3f)
                    arcTo(2f, 2f, 0f, false, false, 2f, 5f)
                    lineTo(2f, 18f)
                    arcTo(2f, 2f, 0f, false, false, 4f, 20f)
                    close()
                }
                SelfUIIconKind.Archive -> {
                    moveTo(3f, 3f)
                    lineTo(21f, 3f)
                    arcTo(1f, 1f, 0f, false, true, 22f, 4f)
                    lineTo(22f, 7f)
                    arcTo(1f, 1f, 0f, false, true, 21f, 8f)
                    lineTo(3f, 8f)
                    arcTo(1f, 1f, 0f, false, true, 2f, 7f)
                    lineTo(2f, 4f)
                    arcTo(1f, 1f, 0f, false, true, 3f, 3f)
                    close()
                    moveTo(4f, 8f)
                    lineTo(4f, 19f)
                    arcTo(2f, 2f, 0f, false, false, 6f, 21f)
                    lineTo(18f, 21f)
                    arcTo(2f, 2f, 0f, false, false, 20f, 19f)
                    lineTo(20f, 8f)
                    moveTo(10f, 12f)
                    lineTo(14f, 12f)
                }
                SelfUIIconKind.Image -> {
                    moveTo(5f, 3f)
                    lineTo(19f, 3f)
                    arcTo(2f, 2f, 0f, false, true, 21f, 5f)
                    lineTo(21f, 19f)
                    arcTo(2f, 2f, 0f, false, true, 19f, 21f)
                    lineTo(5f, 21f)
                    arcTo(2f, 2f, 0f, false, true, 3f, 19f)
                    lineTo(3f, 5f)
                    arcTo(2f, 2f, 0f, false, true, 5f, 3f)
                    close()
                    moveTo(11f, 9f)
                    arcTo(2f, 2f, 0f, false, true, 7f, 9f)
                    arcTo(2f, 2f, 0f, false, true, 11f, 9f)
                    close()
                    moveTo(21f, 15f)
                    lineTo(17.914f, 11.914f)
                    arcTo(2f, 2f, 0f, false, false, 15.086f, 11.914f)
                    lineTo(6f, 21f)
                }
                SelfUIIconKind.Sun -> {
                    moveTo(16f, 12f)
                    arcTo(4f, 4f, 0f, false, true, 8f, 12f)
                    arcTo(4f, 4f, 0f, false, true, 16f, 12f)
                    close()
                    moveTo(12f, 2f)
                    lineTo(12f, 4f)
                    moveTo(12f, 20f)
                    lineTo(12f, 22f)
                    moveTo(4.93f, 4.93f)
                    lineTo(6.34f, 6.34f)
                    moveTo(17.66f, 17.66f)
                    lineTo(19.07f, 19.07f)
                    moveTo(2f, 12f)
                    lineTo(4f, 12f)
                    moveTo(20f, 12f)
                    lineTo(22f, 12f)
                    moveTo(6.34f, 17.66f)
                    lineTo(4.93f, 19.07f)
                    moveTo(19.07f, 4.93f)
                    lineTo(17.66f, 6.34f)
                }
                SelfUIIconKind.Moon -> {
                    moveTo(20.985f, 12.486f)
                    arcTo(9f, 9f, 0f, true, true, 11.512f, 3.014f)
                    curveTo(11.917f, 2.992f, 12.129f, 3.474f, 11.914f, 3.817f)
                    arcTo(6f, 6f, 0f, false, false, 20.182f, 12.085f)
                    curveTo(20.526f, 11.87f, 21.007f, 12.081f, 20.985f, 12.486f)
                }
                SelfUIIconKind.Bell -> {
                    moveTo(10.268f, 21f)
                    arcTo(2f, 2f, 0f, false, false, 13.732f, 21f)
                    moveTo(3.262f, 15.326f)
                    arcTo(1f, 1f, 0f, false, false, 4f, 17f)
                    lineTo(20f, 17f)
                    arcTo(1f, 1f, 0f, false, false, 20.74f, 15.327f)
                    curveTo(19.41f, 13.956f, 18f, 12.499f, 18f, 8f)
                    arcTo(6f, 6f, 0f, false, false, 6f, 8f)
                    curveTo(6f, 12.499f, 4.589f, 13.956f, 3.262f, 15.326f)
                }
                SelfUIIconKind.ShieldCheck -> {
                    moveTo(20f, 13f)
                    curveTo(20f, 18f, 16.5f, 20.5f, 12.34f, 21.95f)
                    arcTo(1f, 1f, 0f, false, true, 11.67f, 21.94f)
                    curveTo(7.5f, 20.5f, 4f, 18f, 4f, 13f)
                    lineTo(4f, 6f)
                    arcTo(1f, 1f, 0f, false, true, 5f, 5f)
                    curveTo(7f, 5f, 9.5f, 3.8f, 11.24f, 2.28f)
                    arcTo(1.17f, 1.17f, 0f, false, true, 12.76f, 2.28f)
                    curveTo(14.51f, 3.81f, 17f, 5f, 19f, 5f)
                    arcTo(1f, 1f, 0f, false, true, 20f, 6f)
                    close()
                    moveTo(9f, 12f)
                    lineTo(11f, 14f)
                    lineTo(15f, 10f)
                }
                SelfUIIconKind.Shield -> {
                    moveTo(20f, 13f)
                    curveTo(20f, 18f, 16.5f, 20.5f, 12.34f, 21.95f)
                    arcTo(1f, 1f, 0f, false, true, 11.67f, 21.94f)
                    curveTo(7.5f, 20.5f, 4f, 18f, 4f, 13f)
                    lineTo(4f, 6f)
                    arcTo(1f, 1f, 0f, false, true, 5f, 5f)
                    curveTo(7f, 5f, 9.5f, 3.8f, 11.24f, 2.28f)
                    arcTo(1.17f, 1.17f, 0f, false, true, 12.76f, 2.28f)
                    curveTo(14.51f, 3.81f, 17f, 5f, 19f, 5f)
                    arcTo(1f, 1f, 0f, false, true, 20f, 6f)
                    close()
                }
                SelfUIIconKind.ShieldAlert -> {
                    moveTo(20f, 13f)
                    curveTo(20f, 18f, 16.5f, 20.5f, 12.34f, 21.95f)
                    arcTo(1f, 1f, 0f, false, true, 11.67f, 21.94f)
                    curveTo(7.5f, 20.5f, 4f, 18f, 4f, 13f)
                    lineTo(4f, 6f)
                    arcTo(1f, 1f, 0f, false, true, 5f, 5f)
                    curveTo(7f, 5f, 9.5f, 3.8f, 11.24f, 2.28f)
                    arcTo(1.17f, 1.17f, 0f, false, true, 12.76f, 2.28f)
                    curveTo(14.51f, 3.81f, 17f, 5f, 19f, 5f)
                    arcTo(1f, 1f, 0f, false, true, 20f, 6f)
                    close()
                    moveTo(12f, 8f)
                    lineTo(12f, 12f)
                    moveTo(12f, 16f)
                    lineTo(12.01f, 16f)
                }
                SelfUIIconKind.KeyRound -> {
                    moveTo(2.586f, 17.414f)
                    arcTo(2f, 2f, 0f, false, false, 2f, 18.828f)
                    lineTo(2f, 21f)
                    arcTo(1f, 1f, 0f, false, false, 3f, 22f)
                    lineTo(6f, 22f)
                    arcTo(1f, 1f, 0f, false, false, 7f, 21f)
                    lineTo(7f, 20f)
                    arcTo(1f, 1f, 0f, false, true, 8f, 19f)
                    lineTo(9f, 19f)
                    arcTo(1f, 1f, 0f, false, false, 10f, 18f)
                    lineTo(10f, 17f)
                    arcTo(1f, 1f, 0f, false, true, 11f, 16f)
                    lineTo(11.172f, 16f)
                    arcTo(2f, 2f, 0f, false, false, 12.586f, 15.414f)
                    lineTo(13.4f, 14.6f)
                    arcTo(6.5f, 6.5f, 0f, true, false, 9.4f, 10.6f)
                    close()
                    moveTo(17f, 7.5f)
                    arcTo(0.5f, 0.5f, 0f, false, true, 16f, 7.5f)
                    arcTo(0.5f, 0.5f, 0f, false, true, 17f, 7.5f)
                    close()
                }
                SelfUIIconKind.Link2 -> {
                    moveTo(9f, 17f)
                    lineTo(7f, 17f)
                    arcTo(5f, 5f, 0f, false, true, 7f, 7f)
                    lineTo(9f, 7f)
                    moveTo(15f, 7f)
                    lineTo(17f, 7f)
                    arcTo(5f, 5f, 0f, true, true, 17f, 17f)
                    lineTo(15f, 17f)
                    moveTo(8f, 12f)
                    lineTo(16f, 12f)
                }
                SelfUIIconKind.LogOut -> {
                    moveTo(16f, 17f)
                    lineTo(21f, 12f)
                    lineTo(16f, 7f)
                    moveTo(21f, 12f)
                    lineTo(9f, 12f)
                    moveTo(9f, 21f)
                    lineTo(5f, 21f)
                    arcTo(2f, 2f, 0f, false, true, 3f, 19f)
                    lineTo(3f, 5f)
                    arcTo(2f, 2f, 0f, false, true, 5f, 3f)
                    lineTo(9f, 3f)
                }
                SelfUIIconKind.Settings -> {
                    moveTo(9.671f, 4.136f)
                    arcTo(2.34f, 2.34f, 0f, false, true, 14.33f, 4.136f)
                    arcTo(2.34f, 2.34f, 0f, false, false, 17.649f, 6.051f)
                    arcTo(2.34f, 2.34f, 0f, false, true, 19.979f, 10.084f)
                    arcTo(2.34f, 2.34f, 0f, false, false, 19.979f, 13.915f)
                    arcTo(2.34f, 2.34f, 0f, false, true, 17.649f, 17.948f)
                    arcTo(2.34f, 2.34f, 0f, false, false, 14.33f, 19.863f)
                    arcTo(2.34f, 2.34f, 0f, false, true, 9.671f, 19.863f)
                    arcTo(2.34f, 2.34f, 0f, false, false, 6.351f, 17.948f)
                    arcTo(2.34f, 2.34f, 0f, false, true, 4.021f, 13.915f)
                    arcTo(2.34f, 2.34f, 0f, false, false, 4.021f, 10.084f)
                    arcTo(2.34f, 2.34f, 0f, false, true, 6.35f, 6.051f)
                    arcTo(2.34f, 2.34f, 0f, false, false, 9.669f, 4.136f)
                    moveTo(15f, 12f)
                    arcTo(3f, 3f, 0f, false, true, 9f, 12f)
                    arcTo(3f, 3f, 0f, false, true, 15f, 12f)
                    close()
                }
                SelfUIIconKind.Users -> {
                    moveTo(16f, 21f)
                    lineTo(16f, 19f)
                    arcTo(4f, 4f, 0f, false, false, 12f, 15f)
                    lineTo(6f, 15f)
                    arcTo(4f, 4f, 0f, false, false, 2f, 19f)
                    lineTo(2f, 21f)
                    moveTo(16f, 3.128f)
                    arcTo(4f, 4f, 0f, false, true, 16f, 10.872f)
                    moveTo(22f, 21f)
                    lineTo(22f, 19f)
                    arcTo(4f, 4f, 0f, false, false, 19f, 15.13f)
                    moveTo(13f, 7f)
                    arcTo(4f, 4f, 0f, false, true, 5f, 7f)
                    arcTo(4f, 4f, 0f, false, true, 13f, 7f)
                    close()
                }
                SelfUIIconKind.LayoutDashboard -> {
                    moveTo(4f, 3f)
                    lineTo(9f, 3f)
                    arcTo(1f, 1f, 0f, false, true, 10f, 4f)
                    lineTo(10f, 11f)
                    arcTo(1f, 1f, 0f, false, true, 9f, 12f)
                    lineTo(4f, 12f)
                    arcTo(1f, 1f, 0f, false, true, 3f, 11f)
                    lineTo(3f, 4f)
                    arcTo(1f, 1f, 0f, false, true, 4f, 3f)
                    close()
                    moveTo(15f, 3f)
                    lineTo(20f, 3f)
                    arcTo(1f, 1f, 0f, false, true, 21f, 4f)
                    lineTo(21f, 7f)
                    arcTo(1f, 1f, 0f, false, true, 20f, 8f)
                    lineTo(15f, 8f)
                    arcTo(1f, 1f, 0f, false, true, 14f, 7f)
                    lineTo(14f, 4f)
                    arcTo(1f, 1f, 0f, false, true, 15f, 3f)
                    close()
                    moveTo(15f, 12f)
                    lineTo(20f, 12f)
                    arcTo(1f, 1f, 0f, false, true, 21f, 13f)
                    lineTo(21f, 20f)
                    arcTo(1f, 1f, 0f, false, true, 20f, 21f)
                    lineTo(15f, 21f)
                    arcTo(1f, 1f, 0f, false, true, 14f, 20f)
                    lineTo(14f, 13f)
                    arcTo(1f, 1f, 0f, false, true, 15f, 12f)
                    close()
                    moveTo(4f, 16f)
                    lineTo(9f, 16f)
                    arcTo(1f, 1f, 0f, false, true, 10f, 17f)
                    lineTo(10f, 20f)
                    arcTo(1f, 1f, 0f, false, true, 9f, 21f)
                    lineTo(4f, 21f)
                    arcTo(1f, 1f, 0f, false, true, 3f, 20f)
                    lineTo(3f, 17f)
                    arcTo(1f, 1f, 0f, false, true, 4f, 16f)
                    close()
                }
                SelfUIIconKind.Menu -> {
                    moveTo(4f, 5f)
                    lineTo(20f, 5f)
                    moveTo(4f, 12f)
                    lineTo(20f, 12f)
                    moveTo(4f, 19f)
                    lineTo(20f, 19f)
                }
                SelfUIIconKind.PanelLeft -> {
                    moveTo(5f, 3f)
                    lineTo(19f, 3f)
                    arcTo(2f, 2f, 0f, false, true, 21f, 5f)
                    lineTo(21f, 19f)
                    arcTo(2f, 2f, 0f, false, true, 19f, 21f)
                    lineTo(5f, 21f)
                    arcTo(2f, 2f, 0f, false, true, 3f, 19f)
                    lineTo(3f, 5f)
                    arcTo(2f, 2f, 0f, false, true, 5f, 3f)
                    close()
                    moveTo(9f, 3f)
                    lineTo(9f, 21f)
                }
                SelfUIIconKind.Inbox -> {
                    moveTo(22f, 12f)
                    lineTo(16f, 12f)
                    lineTo(14f, 15f)
                    lineTo(10f, 15f)
                    lineTo(8f, 12f)
                    lineTo(2f, 12f)
                    moveTo(5.45f, 5.11f)
                    lineTo(2f, 12f)
                    lineTo(2f, 18f)
                    arcTo(2f, 2f, 0f, false, false, 4f, 20f)
                    lineTo(20f, 20f)
                    arcTo(2f, 2f, 0f, false, false, 22f, 18f)
                    lineTo(22f, 12f)
                    lineTo(18.55f, 5.11f)
                    arcTo(2f, 2f, 0f, false, false, 16.76f, 4f)
                    lineTo(7.24f, 4f)
                    arcTo(2f, 2f, 0f, false, false, 5.45f, 5.11f)
                    close()
                }
                SelfUIIconKind.CircleAlert -> {
                    moveTo(22f, 12f)
                    arcTo(10f, 10f, 0f, false, true, 2f, 12f)
                    arcTo(10f, 10f, 0f, false, true, 22f, 12f)
                    close()
                    moveTo(12f, 8f)
                    lineTo(12f, 12f)
                    moveTo(12f, 16f)
                    lineTo(12.01f, 16f)
                }
                SelfUIIconKind.TriangleAlert -> {
                    moveTo(21.73f, 18f)
                    lineTo(13.73f, 4f)
                    arcTo(2f, 2f, 0f, false, false, 10.25f, 4f)
                    lineTo(2.25f, 18f)
                    arcTo(2f, 2f, 0f, false, false, 4f, 21f)
                    lineTo(20f, 21f)
                    arcTo(2f, 2f, 0f, false, false, 21.73f, 18f)
                    moveTo(12f, 9f)
                    lineTo(12f, 13f)
                    moveTo(12f, 17f)
                    lineTo(12.01f, 17f)
                }
                SelfUIIconKind.CircleCheckBig -> {
                    moveTo(21.801f, 10f)
                    arcTo(10f, 10f, 0f, true, true, 17f, 3.335f)
                    moveTo(9f, 11f)
                    lineTo(12f, 14f)
                    lineTo(22f, 4f)
                }
                SelfUIIconKind.Info -> {
                    moveTo(22f, 12f)
                    arcTo(10f, 10f, 0f, false, true, 2f, 12f)
                    arcTo(10f, 10f, 0f, false, true, 22f, 12f)
                    close()
                    moveTo(12f, 16f)
                    lineTo(12f, 12f)
                    moveTo(12f, 8f)
                    lineTo(12.01f, 8f)
                }
                SelfUIIconKind.RotateCw -> {
                    moveTo(21f, 12f)
                    arcTo(9f, 9f, 0f, true, true, 12f, 3f)
                    curveTo(14.52f, 3f, 16.93f, 4f, 18.74f, 5.74f)
                    lineTo(21f, 8f)
                    moveTo(21f, 3f)
                    lineTo(21f, 8f)
                    lineTo(16f, 8f)
                }
                SelfUIIconKind.RefreshCw -> {
                    moveTo(3f, 12f)
                    arcTo(9f, 9f, 0f, false, true, 12f, 3f)
                    arcTo(9.75f, 9.75f, 0f, false, true, 18.74f, 5.74f)
                    lineTo(21f, 8f)
                    moveTo(21f, 3f)
                    lineTo(21f, 8f)
                    lineTo(16f, 8f)
                    moveTo(21f, 12f)
                    arcTo(9f, 9f, 0f, false, true, 12f, 21f)
                    arcTo(9.75f, 9.75f, 0f, false, true, 5.26f, 18.26f)
                    lineTo(3f, 16f)
                    moveTo(8f, 16f)
                    lineTo(3f, 16f)
                    lineTo(3f, 21f)
                }
                SelfUIIconKind.Save -> {
                    moveTo(15.2f, 3f)
                    arcTo(2f, 2f, 0f, false, true, 16.6f, 3.6f)
                    lineTo(20.4f, 7.4f)
                    arcTo(2f, 2f, 0f, false, true, 21f, 8.8f)
                    lineTo(21f, 19f)
                    arcTo(2f, 2f, 0f, false, true, 19f, 21f)
                    lineTo(5f, 21f)
                    arcTo(2f, 2f, 0f, false, true, 3f, 19f)
                    lineTo(3f, 5f)
                    arcTo(2f, 2f, 0f, false, true, 5f, 3f)
                    close()
                    moveTo(17f, 21f)
                    lineTo(17f, 14f)
                    arcTo(1f, 1f, 0f, false, false, 16f, 13f)
                    lineTo(8f, 13f)
                    arcTo(1f, 1f, 0f, false, false, 7f, 14f)
                    lineTo(7f, 21f)
                    moveTo(7f, 3f)
                    lineTo(7f, 7f)
                    arcTo(1f, 1f, 0f, false, false, 8f, 8f)
                    lineTo(15f, 8f)
                }
                SelfUIIconKind.Trash -> {
                    moveTo(10f, 11f)
                    lineTo(10f, 17f)
                    moveTo(14f, 11f)
                    lineTo(14f, 17f)
                    moveTo(19f, 6f)
                    lineTo(19f, 20f)
                    arcTo(2f, 2f, 0f, false, true, 17f, 22f)
                    lineTo(7f, 22f)
                    arcTo(2f, 2f, 0f, false, true, 5f, 20f)
                    lineTo(5f, 6f)
                    moveTo(3f, 6f)
                    lineTo(21f, 6f)
                    moveTo(8f, 6f)
                    lineTo(8f, 4f)
                    arcTo(2f, 2f, 0f, false, true, 10f, 2f)
                    lineTo(14f, 2f)
                    arcTo(2f, 2f, 0f, false, true, 16f, 4f)
                    lineTo(16f, 6f)
                }
                SelfUIIconKind.Pencil -> {
                    moveTo(21.174f, 6.812f)
                    arcTo(1f, 1f, 0f, false, false, 17.188f, 2.825f)
                    lineTo(3.842f, 16.174f)
                    arcTo(2f, 2f, 0f, false, false, 3.342f, 17.004f)
                    lineTo(2.021f, 21.356f)
                    arcTo(0.5f, 0.5f, 0f, false, false, 2.644f, 21.978f)
                    lineTo(6.997f, 20.658f)
                    arcTo(2f, 2f, 0f, false, false, 7.827f, 20.161f)
                    close()
                    moveTo(15f, 5f)
                    lineTo(19f, 9f)
                }
                SelfUIIconKind.SquarePen -> {
                    moveTo(12f, 3f)
                    lineTo(5f, 3f)
                    arcTo(2f, 2f, 0f, false, false, 3f, 5f)
                    lineTo(3f, 19f)
                    arcTo(2f, 2f, 0f, false, false, 5f, 21f)
                    lineTo(19f, 21f)
                    arcTo(2f, 2f, 0f, false, false, 21f, 19f)
                    lineTo(21f, 12f)
                    moveTo(18.375f, 2.625f)
                    arcTo(1f, 1f, 0f, false, true, 21.375f, 5.625f)
                    lineTo(12.362f, 14.639f)
                    arcTo(2f, 2f, 0f, false, true, 11.509f, 15.144f)
                    lineTo(8.636f, 15.984f)
                    arcTo(0.5f, 0.5f, 0f, false, true, 8.016f, 15.364f)
                    lineTo(8.856f, 12.491f)
                    arcTo(2f, 2f, 0f, false, true, 9.362f, 11.639f)
                    close()
                }
                SelfUIIconKind.Mic -> {
                    moveTo(12f, 19f)
                    lineTo(12f, 22f)
                    moveTo(19f, 10f)
                    lineTo(19f, 12f)
                    arcTo(7f, 7f, 0f, false, true, 5f, 12f)
                    lineTo(5f, 10f)
                    moveTo(12f, 2f)
                    lineTo(12f, 2f)
                    arcTo(3f, 3f, 0f, false, true, 15f, 5f)
                    lineTo(15f, 12f)
                    arcTo(3f, 3f, 0f, false, true, 12f, 15f)
                    lineTo(12f, 15f)
                    arcTo(3f, 3f, 0f, false, true, 9f, 12f)
                    lineTo(9f, 5f)
                    arcTo(3f, 3f, 0f, false, true, 12f, 2f)
                    close()
                }
                SelfUIIconKind.AudioLines -> {
                    moveTo(2f, 10f)
                    lineTo(2f, 13f)
                    moveTo(6f, 6f)
                    lineTo(6f, 17f)
                    moveTo(10f, 3f)
                    lineTo(10f, 21f)
                    moveTo(14f, 8f)
                    lineTo(14f, 15f)
                    moveTo(18f, 5f)
                    lineTo(18f, 18f)
                    moveTo(22f, 10f)
                    lineTo(22f, 13f)
                }
                SelfUIIconKind.Volume2 -> {
                    moveTo(11f, 4.702f)
                    arcTo(0.705f, 0.705f, 0f, false, false, 9.797f, 4.204f)
                    lineTo(6.413f, 7.587f)
                    arcTo(1.4f, 1.4f, 0f, false, true, 5.416f, 8f)
                    lineTo(3f, 8f)
                    arcTo(1f, 1f, 0f, false, false, 2f, 9f)
                    lineTo(2f, 15f)
                    arcTo(1f, 1f, 0f, false, false, 3f, 16f)
                    lineTo(5.416f, 16f)
                    arcTo(1.4f, 1.4f, 0f, false, true, 6.413f, 16.413f)
                    lineTo(9.796f, 19.797f)
                    arcTo(0.705f, 0.705f, 0f, false, false, 11f, 19.298f)
                    close()
                    moveTo(16f, 9f)
                    arcTo(5f, 5f, 0f, false, true, 16f, 15f)
                    moveTo(19.364f, 18.364f)
                    arcTo(9f, 9f, 0f, false, false, 19.364f, 5.636f)
                }
                SelfUIIconKind.VolumeX -> {
                    moveTo(11f, 4.702f)
                    arcTo(0.7f, 0.7f, 0f, false, false, 9.797f, 4.204f)
                    lineTo(6.413f, 7.587f)
                    arcTo(1.4f, 1.4f, 0f, false, true, 5.416f, 8f)
                    lineTo(3f, 8f)
                    arcTo(1f, 1f, 0f, false, false, 2f, 9f)
                    lineTo(2f, 15f)
                    arcTo(1f, 1f, 0f, false, false, 3f, 16f)
                    lineTo(5.416f, 16f)
                    arcTo(1.4f, 1.4f, 0f, false, true, 6.413f, 16.413f)
                    lineTo(9.796f, 19.797f)
                    arcTo(0.7f, 0.7f, 0f, false, false, 11f, 19.298f)
                    close()
                    moveTo(16.5f, 14.5f)
                    lineTo(21.5f, 9.5f)
                    moveTo(16.5f, 9.5f)
                    lineTo(21.5f, 14.5f)
                }
                SelfUIIconKind.Zap -> {
                    moveTo(15.914f, 4f)
                    arcTo(1.5f, 1.5f, 0f, false, false, 13.44f, 2.439f)
                    lineTo(4.44f, 11.439f)
                    arcTo(1.5f, 1.5f, 0f, false, false, 5.5f, 14f)
                    lineTo(9.502f, 14f)
                    arcTo(0.5f, 0.5f, 0f, false, true, 9.973f, 14.666f)
                    lineTo(8.086f, 20f)
                    arcTo(1.5f, 1.5f, 0f, false, false, 10.561f, 21.56f)
                    lineTo(19.561f, 12.56f)
                    arcTo(1.5f, 1.5f, 0f, false, false, 18.5f, 10f)
                    lineTo(14.503f, 10f)
                    arcTo(0.5f, 0.5f, 0f, false, true, 14.031f, 9.333f)
                    close()
                }
                SelfUIIconKind.ListChecks -> {
                    moveTo(13f, 5f)
                    lineTo(21f, 5f)
                    moveTo(13f, 12f)
                    lineTo(21f, 12f)
                    moveTo(13f, 19f)
                    lineTo(21f, 19f)
                    moveTo(3f, 17f)
                    lineTo(5f, 19f)
                    lineTo(9f, 15f)
                    moveTo(3f, 7f)
                    lineTo(5f, 9f)
                    lineTo(9f, 5f)
                }
                SelfUIIconKind.ListEnd -> {
                    moveTo(16f, 5f)
                    lineTo(3f, 5f)
                    moveTo(16f, 12f)
                    lineTo(3f, 12f)
                    moveTo(9f, 19f)
                    lineTo(3f, 19f)
                    moveTo(16f, 16f)
                    lineTo(13f, 19f)
                    lineTo(16f, 22f)
                    moveTo(21f, 5f)
                    lineTo(21f, 17f)
                    arcTo(2f, 2f, 0f, false, true, 19f, 19f)
                    lineTo(13f, 19f)
                }
                SelfUIIconKind.MessageCircle -> {
                    moveTo(2.992f, 16.342f)
                    arcTo(2f, 2f, 0f, false, true, 3.086f, 17.509f)
                    lineTo(2.021f, 20.799f)
                    arcTo(1f, 1f, 0f, false, false, 3.257f, 21.967f)
                    lineTo(6.67f, 20.969f)
                    arcTo(2f, 2f, 0f, false, true, 7.769f, 21.061f)
                    arcTo(10f, 10f, 0f, true, false, 2.992f, 16.342f)
                }
                SelfUIIconKind.SquareTerminal -> {
                    moveTo(7f, 11f)
                    lineTo(9f, 9f)
                    lineTo(7f, 7f)
                    moveTo(11f, 13f)
                    lineTo(15f, 13f)
                    moveTo(5f, 3f)
                    lineTo(19f, 3f)
                    arcTo(2f, 2f, 0f, false, true, 21f, 5f)
                    lineTo(21f, 19f)
                    arcTo(2f, 2f, 0f, false, true, 19f, 21f)
                    lineTo(5f, 21f)
                    arcTo(2f, 2f, 0f, false, true, 3f, 19f)
                    lineTo(3f, 5f)
                    arcTo(2f, 2f, 0f, false, true, 5f, 3f)
                    close()
                }
                SelfUIIconKind.Wrench -> {
                    moveTo(14.7f, 6.3f)
                    arcTo(1f, 1f, 0f, false, false, 14.7f, 7.7f)
                    lineTo(16.3f, 9.3f)
                    arcTo(1f, 1f, 0f, false, false, 17.7f, 9.3f)
                    lineTo(20.806f, 6.195f)
                    curveTo(21.126f, 5.873f, 21.669f, 5.975f, 21.789f, 6.413f)
                    arcTo(6f, 6f, 0f, false, true, 13.53f, 13.47f)
                    lineTo(5.62f, 21.38f)
                    arcTo(1f, 1f, 0f, false, true, 2.621f, 18.38f)
                    lineTo(10.531f, 10.47f)
                    arcTo(6f, 6f, 0f, false, true, 17.588f, 2.211f)
                    curveTo(18.026f, 2.331f, 18.128f, 2.873f, 17.807f, 3.195f)
                    close()
                }
                SelfUIIconKind.Globe -> {
                    moveTo(22f, 12f)
                    arcTo(10f, 10f, 0f, false, true, 2f, 12f)
                    arcTo(10f, 10f, 0f, false, true, 22f, 12f)
                    close()
                    moveTo(12f, 2f)
                    arcTo(14.5f, 14.5f, 0f, false, false, 12f, 22f)
                    arcTo(14.5f, 14.5f, 0f, false, false, 12f, 2f)
                    moveTo(2f, 12f)
                    lineTo(22f, 12f)
                }
                SelfUIIconKind.Sparkles -> {
                    moveTo(11.017f, 2.814f)
                    arcTo(1f, 1f, 0f, false, true, 12.983f, 2.814f)
                    lineTo(14.034f, 8.372f)
                    arcTo(2f, 2f, 0f, false, false, 15.628f, 9.966f)
                    lineTo(21.186f, 11.017f)
                    arcTo(1f, 1f, 0f, false, true, 21.186f, 12.983f)
                    lineTo(15.628f, 14.034f)
                    arcTo(2f, 2f, 0f, false, false, 14.034f, 15.628f)
                    lineTo(12.983f, 21.186f)
                    arcTo(1f, 1f, 0f, false, true, 11.017f, 21.186f)
                    lineTo(9.966f, 15.628f)
                    arcTo(2f, 2f, 0f, false, false, 8.372f, 14.034f)
                    lineTo(2.814f, 12.983f)
                    arcTo(1f, 1f, 0f, false, true, 2.814f, 11.017f)
                    lineTo(8.372f, 9.966f)
                    arcTo(2f, 2f, 0f, false, false, 9.966f, 8.372f)
                    close()
                    moveTo(20f, 2f)
                    lineTo(20f, 6f)
                    moveTo(22f, 4f)
                    lineTo(18f, 4f)
                    moveTo(6f, 20f)
                    arcTo(2f, 2f, 0f, false, true, 2f, 20f)
                    arcTo(2f, 2f, 0f, false, true, 6f, 20f)
                    close()
                }
                SelfUIIconKind.Calendar -> {
                    moveTo(8f, 2f)
                    lineTo(8f, 5f)
                    moveTo(16f, 2f)
                    lineTo(16f, 5f)
                    moveTo(5f, 3f)
                    lineTo(19f, 3f)
                    arcTo(2f, 2f, 0f, false, true, 21f, 5f)
                    lineTo(21f, 19f)
                    arcTo(2f, 2f, 0f, false, true, 19f, 21f)
                    lineTo(5f, 21f)
                    arcTo(2f, 2f, 0f, false, true, 3f, 19f)
                    lineTo(3f, 5f)
                    arcTo(2f, 2f, 0f, false, true, 5f, 3f)
                    close()
                    moveTo(3f, 9f)
                    lineTo(21f, 9f)
                }
                SelfUIIconKind.Tag -> {
                    moveTo(12.586f, 2.586f)
                    arcTo(2f, 2f, 0f, false, false, 11.172f, 2f)
                    lineTo(4f, 2f)
                    arcTo(2f, 2f, 0f, false, false, 2f, 4f)
                    lineTo(2f, 11.172f)
                    arcTo(2f, 2f, 0f, false, false, 2.586f, 12.586f)
                    lineTo(11.29f, 21.29f)
                    arcTo(2.426f, 2.426f, 0f, false, false, 14.71f, 21.29f)
                    lineTo(21.29f, 14.71f)
                    arcTo(2.426f, 2.426f, 0f, false, false, 21.29f, 11.29f)
                    close()
                    moveTo(8f, 7.5f)
                    arcTo(0.5f, 0.5f, 0f, false, true, 7f, 7.5f)
                    arcTo(0.5f, 0.5f, 0f, false, true, 8f, 7.5f)
                    close()
                }
                SelfUIIconKind.SlidersHorizontal -> {
                    moveTo(10f, 5f)
                    lineTo(3f, 5f)
                    moveTo(12f, 19f)
                    lineTo(3f, 19f)
                    moveTo(14f, 3f)
                    lineTo(14f, 7f)
                    moveTo(16f, 17f)
                    lineTo(16f, 21f)
                    moveTo(21f, 12f)
                    lineTo(12f, 12f)
                    moveTo(21f, 19f)
                    lineTo(16f, 19f)
                    moveTo(21f, 5f)
                    lineTo(14f, 5f)
                    moveTo(8f, 10f)
                    lineTo(8f, 14f)
                    moveTo(8f, 12f)
                    lineTo(3f, 12f)
                }
                SelfUIIconKind.Eraser -> {
                    moveTo(21f, 21f)
                    lineTo(8f, 21f)
                    arcTo(2f, 2f, 0f, false, true, 6.58f, 20.413f)
                    lineTo(2.586f, 16.414f)
                    arcTo(2f, 2f, 0f, false, true, 2.586f, 13.586f)
                    lineTo(12.586f, 3.586f)
                    arcTo(2f, 2f, 0f, false, true, 15.415f, 3.586f)
                    lineTo(21.414f, 9.586f)
                    arcTo(2f, 2f, 0f, false, true, 21.414f, 12.414f)
                    lineTo(12.834f, 21f)
                    moveTo(5.082f, 11.09f)
                    lineTo(13.91f, 19.918f)
                }
                SelfUIIconKind.GitFork -> {
                    moveTo(15f, 18f)
                    arcTo(3f, 3f, 0f, false, true, 9f, 18f)
                    arcTo(3f, 3f, 0f, false, true, 15f, 18f)
                    close()
                    moveTo(9f, 6f)
                    arcTo(3f, 3f, 0f, false, true, 3f, 6f)
                    arcTo(3f, 3f, 0f, false, true, 9f, 6f)
                    close()
                    moveTo(21f, 6f)
                    arcTo(3f, 3f, 0f, false, true, 15f, 6f)
                    arcTo(3f, 3f, 0f, false, true, 21f, 6f)
                    close()
                    moveTo(18f, 9f)
                    lineTo(18f, 11f)
                    curveTo(18f, 11.6f, 17.6f, 12f, 17f, 12f)
                    lineTo(7f, 12f)
                    curveTo(6.4f, 12f, 6f, 11.6f, 6f, 11f)
                    lineTo(6f, 9f)
                    moveTo(12f, 12f)
                    lineTo(12f, 15f)
                }
                SelfUIIconKind.Send -> {
                    moveTo(14.536f, 21.686f)
                    arcTo(0.5f, 0.5f, 0f, false, false, 15.473f, 21.662f)
                    lineTo(21.973f, 2.662f)
                    arcTo(0.496f, 0.496f, 0f, false, false, 21.338f, 2.027f)
                    lineTo(2.338f, 8.527f)
                    arcTo(0.5f, 0.5f, 0f, false, false, 2.314f, 9.464f)
                    lineTo(10.244f, 12.644f)
                    arcTo(2f, 2f, 0f, false, true, 11.356f, 13.754f)
                    close()
                    moveTo(21.854f, 2.147f)
                    lineTo(10.914f, 13.086f)
                }
                SelfUIIconKind.Square -> {
                    moveTo(5f, 3f)
                    lineTo(19f, 3f)
                    arcTo(2f, 2f, 0f, false, true, 21f, 5f)
                    lineTo(21f, 19f)
                    arcTo(2f, 2f, 0f, false, true, 19f, 21f)
                    lineTo(5f, 21f)
                    arcTo(2f, 2f, 0f, false, true, 3f, 19f)
                    lineTo(3f, 5f)
                    arcTo(2f, 2f, 0f, false, true, 5f, 3f)
                    close()
                }
                SelfUIIconKind.ThumbsUp -> {
                    moveTo(15f, 5.88f)
                    lineTo(14f, 10f)
                    lineTo(19.83f, 10f)
                    arcTo(2f, 2f, 0f, false, true, 21.75f, 12.56f)
                    lineTo(19.42f, 20.56f)
                    arcTo(2f, 2f, 0f, false, true, 17.5f, 22f)
                    lineTo(4f, 22f)
                    arcTo(2f, 2f, 0f, false, true, 2f, 20f)
                    lineTo(2f, 12f)
                    arcTo(2f, 2f, 0f, false, true, 4f, 10f)
                    lineTo(6.76f, 10f)
                    arcTo(2f, 2f, 0f, false, false, 8.55f, 8.89f)
                    lineTo(12f, 2f)
                    arcTo(3.13f, 3.13f, 0f, false, true, 15f, 5.88f)
                    close()
                    moveTo(7f, 10f)
                    lineTo(7f, 22f)
                }
                SelfUIIconKind.ThumbsDown -> {
                    moveTo(9f, 18.12f)
                    lineTo(10f, 14f)
                    lineTo(4.17f, 14f)
                    arcTo(2f, 2f, 0f, false, true, 2.25f, 11.44f)
                    lineTo(4.58f, 3.44f)
                    arcTo(2f, 2f, 0f, false, true, 6.5f, 2f)
                    lineTo(20f, 2f)
                    arcTo(2f, 2f, 0f, false, true, 22f, 4f)
                    lineTo(22f, 12f)
                    arcTo(2f, 2f, 0f, false, true, 20f, 14f)
                    lineTo(17.24f, 14f)
                    arcTo(2f, 2f, 0f, false, false, 15.45f, 15.11f)
                    lineTo(12f, 22f)
                    arcTo(3.13f, 3.13f, 0f, false, true, 9f, 18.12f)
                    close()
                    moveTo(17f, 14f)
                    lineTo(17f, 2f)
                }
                SelfUIIconKind.RotateCcw -> {
                    moveTo(3f, 12f)
                    arcTo(9f, 9f, 0f, true, false, 12f, 3f)
                    arcTo(9.75f, 9.75f, 0f, false, false, 5.26f, 5.74f)
                    lineTo(3f, 8f)
                    moveTo(3f, 3f)
                    lineTo(3f, 8f)
                    lineTo(8f, 8f)
                }
                SelfUIIconKind.Star -> {
                    moveTo(11.525f, 2.295f)
                    arcTo(0.53f, 0.53f, 0f, false, true, 12.475f, 2.295f)
                    lineTo(14.785f, 6.974f)
                    arcTo(2.123f, 2.123f, 0f, false, false, 16.38f, 8.134f)
                    lineTo(21.546f, 8.89f)
                    arcTo(0.53f, 0.53f, 0f, false, true, 21.84f, 9.794f)
                    lineTo(18.104f, 13.432f)
                    arcTo(2.123f, 2.123f, 0f, false, false, 17.493f, 15.31f)
                    lineTo(18.375f, 20.45f)
                    arcTo(0.53f, 0.53f, 0f, false, true, 17.604f, 21.01f)
                    lineTo(12.986f, 18.582f)
                    arcTo(2.122f, 2.122f, 0f, false, false, 11.013f, 18.582f)
                    lineTo(6.396f, 21.01f)
                    arcTo(0.53f, 0.53f, 0f, false, true, 5.626f, 20.45f)
                    lineTo(6.507f, 15.311f)
                    arcTo(2.122f, 2.122f, 0f, false, false, 5.896f, 13.432f)
                    lineTo(2.16f, 9.795f)
                    arcTo(0.53f, 0.53f, 0f, false, true, 2.454f, 8.889f)
                    lineTo(7.619f, 8.134f)
                    arcTo(2.122f, 2.122f, 0f, false, false, 9.216f, 6.974f)
                    close()
                }
                SelfUIIconKind.CheckCheck -> {
                    moveTo(18f, 6f)
                    lineTo(7f, 17f)
                    lineTo(2f, 12f)
                    moveTo(22f, 10f)
                    lineTo(14.5f, 17.5f)
                    lineTo(13f, 16f)
                }
                SelfUIIconKind.Circle -> {
                    moveTo(22f, 12f)
                    arcTo(10f, 10f, 0f, false, true, 2f, 12f)
                    arcTo(10f, 10f, 0f, false, true, 22f, 12f)
                    close()
                }
                SelfUIIconKind.Laptop -> {
                    moveTo(18f, 5f)
                    arcTo(2f, 2f, 0f, false, true, 20f, 7f)
                    lineTo(20f, 15.526f)
                    arcTo(2f, 2f, 0f, false, false, 20.212f, 16.423f)
                    lineTo(21.28f, 18.55f)
                    arcTo(1f, 1f, 0f, false, true, 20.38f, 20f)
                    lineTo(3.62f, 20f)
                    arcTo(1f, 1f, 0f, false, true, 2.72f, 18.55f)
                    lineTo(3.788f, 16.423f)
                    arcTo(2f, 2f, 0f, false, false, 4f, 15.526f)
                    lineTo(4f, 7f)
                    arcTo(2f, 2f, 0f, false, true, 6f, 5f)
                    close()
                    moveTo(20.054f, 15.987f)
                    lineTo(3.946f, 15.987f)
                }
            }
        }
        return builder.build()
    }
}

/** Neutral SelfUI brand mark matching Web apps/lab/src/components/BrandMark.tsx. */
@Composable
public fun SelfUIBrandMark(modifier: Modifier = Modifier, size: Dp = 48.dp): Unit {
    Canvas(modifier = modifier.size(size)) {
        val s = this.size.minDimension / 48f
        drawRoundRect(
            color = Color(0xFF1E2633),
            topLeft = Offset.Zero,
            size = Size(48f * s, 48f * s),
            cornerRadius = CornerRadius(13f * s, 13f * s),
        )
        val p = Path().apply {
            moveTo(33.5f * s, 15f * s)
            lineTo(20.5f * s, 15f * s)
            cubicTo(17.46f * s, 15f * s, 15f * s, 17.46f * s, 15f * s, 20.5f * s)
            cubicTo(15f * s, 23.54f * s, 17.46f * s, 26f * s, 20.5f * s, 26f * s)
            lineTo(27.5f * s, 26f * s)
            cubicTo(30.54f * s, 26f * s, 33f * s, 28.46f * s, 33f * s, 31.5f * s)
            cubicTo(33f * s, 34.54f * s, 30.54f * s, 37f * s, 27.5f * s, 37f * s)
            lineTo(14.5f * s, 37f * s)
        }
        drawPath(
            path = p,
            color = Color(0xFFF8F9FF),
            style = Stroke(width = 5f * s, cap = StrokeCap.Round, join = StrokeJoin.Round),
        )
        drawRoundRect(Color(0xFFB7C2CC), Offset(31f * s, 12.5f * s), Size(5f * s, 5f * s), CornerRadius(1.5f * s, 1.5f * s))
        drawRoundRect(Color(0xFFB7C2CC), Offset(12f * s, 34.5f * s), Size(5f * s, 5f * s), CornerRadius(1.5f * s, 1.5f * s))
    }
}

/** Neutral sample cover / attachment SVG artwork matching Web lab fixtures. */
@Composable
public fun SelfUISampleCover(kind: String, modifier: Modifier = Modifier): Unit {
    Canvas(modifier = modifier) {
        when (kind) {
            "layout" -> {
                val sx = size.width / 80f
                val sy = size.height / 80f
                val s = minOf(sx, sy)
                drawRoundRect(Color.White, Offset.Zero, size, CornerRadius(5f * s, 5f * s))
                drawRoundRect(Color(0xFFEDF0F5), Offset(5f * sx, 6f * sy), Size(70f * sx, 8f * sy), CornerRadius(2f * s, 2f * s))
                drawLine(Color(0xFFA6AFC0), Offset(9f * sx, 10f * sy), Offset(27f * sx, 10f * sy), 2f * s)
                drawLine(Color(0xFFA6AFC0), Offset(55f * sx, 10f * sy), Offset(70f * sx, 10f * sy), 2f * s)
                drawRoundRect(Color(0xFFF4F5F8), Offset(5f * sx, 19f * sy), Size(16f * sx, 55f * sy), CornerRadius(2f * s, 2f * s))
                drawLine(Color(0xFFB7BDCA), Offset(9f * sx, 25f * sy), Offset(17f * sx, 25f * sy), 2f * s)
                drawLine(Color(0xFFB7BDCA), Offset(9f * sx, 32f * sy), Offset(16f * sx, 32f * sy), 2f * s)
                drawLine(Color(0xFFB7BDCA), Offset(9f * sx, 39f * sy), Offset(17f * sx, 39f * sy), 2f * s)
                drawRoundRect(Color(0xFFE6EBF9), Offset(27f * sx, 21f * sy), Size(45f * sx, 9f * sy), CornerRadius(3f * s, 3f * s))
                drawLine(Color(0xFFAEB6C6), Offset(28f * sx, 38f * sy), Offset(69f * sx, 38f * sy), 2f * s)
                drawLine(Color(0xFFAEB6C6), Offset(28f * sx, 44f * sy), Offset(63f * sx, 44f * sy), 2f * s)
                drawLine(Color(0xFFAEB6C6), Offset(28f * sx, 50f * sy), Offset(66f * sx, 50f * sy), 2f * s)
                drawRoundRect(Color(0xFFF5F6F8), Offset(26f * sx, 58f * sy), Size(48f * sx, 16f * sy), CornerRadius(5f * s, 5f * s))
                drawRoundRect(Color(0xFFD9DDE5), Offset(26f * sx, 58f * sy), Size(48f * sx, 16f * sy), CornerRadius(5f * s, 5f * s), style = Stroke(1f * s))
                drawLine(Color(0xFFB9C1D0), Offset(31f * sx, 63f * sy), Offset(53f * sx, 63f * sy), 2f * s)
                drawLine(Color(0xFFB9C1D0), Offset(31f * sx, 68f * sy), Offset(48f * sx, 68f * sy), 2f * s)
            }
            "changes" -> {
                val sx = size.width / 80f
                val sy = size.height / 80f
                val s = minOf(sx, sy)
                drawRoundRect(Color.White, Offset.Zero, size, CornerRadius(5f * s, 5f * s))
                drawRoundRect(Color(0xFFEDF0F5), Offset(5f * sx, 6f * sy), Size(70f * sx, 9f * sy), CornerRadius(2f * s, 2f * s))
                drawLine(Color(0xFFA6AFC0), Offset(9f * sx, 10f * sy), Offset(28f * sx, 10f * sy), 2f * s)
                drawLine(Color(0xFFA6AFC0), Offset(55f * sx, 10f * sy), Offset(70f * sx, 10f * sy), 2f * s)
                drawRoundRect(Color(0xFFF7F8FB), Offset(6f * sx, 21f * sy), Size(68f * sx, 25f * sy), CornerRadius(3f * s, 3f * s))
                drawLine(Color(0xFFB7BDCA), Offset(11f * sx, 27f * sy), Offset(51f * sx, 27f * sy), 2f * s)
                drawLine(Color(0xFFB7BDCA), Offset(11f * sx, 33f * sy), Offset(58f * sx, 33f * sy), 2f * s)
                drawLine(Color(0xFFB7BDCA), Offset(11f * sx, 39f * sy), Offset(44f * sx, 39f * sy), 2f * s)
                drawLine(Color(0xFF8CA99B), Offset(11f * sx, 54f * sy), Offset(36f * sx, 54f * sy), 2f * s)
                drawLine(Color(0xFF8CA99B), Offset(11f * sx, 61f * sy), Offset(44f * sx, 61f * sy), 2f * s)
                drawLine(Color(0xFF8CA99B), Offset(11f * sx, 68f * sy), Offset(32f * sx, 68f * sy), 2f * s)
                drawRoundRect(Color(0xFFEEF1F7), Offset(52f * sx, 53f * sy), Size(21f * sx, 18f * sy), CornerRadius(4f * s, 4f * s))
                drawRoundRect(Color(0xFFD9DDE5), Offset(52f * sx, 53f * sy), Size(21f * sx, 18f * sy), CornerRadius(4f * s, 4f * s), style = Stroke(1f * s))
                drawLine(Color(0xFFA6AFC0), Offset(57f * sx, 59f * sy), Offset(68f * sx, 59f * sy), 2f * s)
                drawLine(Color(0xFFA6AFC0), Offset(57f * sx, 65f * sy), Offset(66f * sx, 65f * sy), 2f * s)
            }
            else -> {
                drawRect(Color(0xFFD9E7F1))
                drawCircle(Color(0xFF385970), radius = minOf(size.width, size.height) * 0.30f)
            }
        }
    }
}
