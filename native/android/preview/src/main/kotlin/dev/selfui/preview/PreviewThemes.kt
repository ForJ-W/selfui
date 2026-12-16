package dev.selfui.preview

import androidx.compose.material3.ColorScheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.ui.graphics.Color
import dev.selfui.core.SelfUIColorScheme

internal val PreviewDarkCanvas = Color(0xFF11161E)
internal val PreviewDarkSurface = Color(0xFF1B222D)
internal val PreviewDarkSurfaceSoft = Color(0xFF232D3B)
internal val PreviewDarkInk = Color(0xFFEDF1F7)
internal val PreviewDarkMuted = Color(0xFFADB8C8)
internal val PreviewDarkLine = Color(0xFF344153)
internal val PreviewDarkLineStrong = Color(0xFF58697F)
internal val PreviewDarkAccent = Color(0xFFC9D8EB)
internal val PreviewDarkAccentSoft = Color(0xFF2A3A50)
internal val PreviewDarkAccentInk = Color(0xFFD7E6FA)
internal val PreviewDarkOnAccent = Color(0xFF152135)
internal val PreviewDarkDanger = Color(0xFFFF9DA8)
internal val PreviewDarkDangerSoft = Color(0xFF48262D)

internal val PreviewDarkColorScheme: ColorScheme = darkColorScheme(
    primary = PreviewDarkAccent,
    onPrimary = PreviewDarkOnAccent,
    primaryContainer = PreviewDarkAccentSoft,
    onPrimaryContainer = PreviewDarkAccentInk,
    secondary = PreviewDarkSurfaceSoft,
    onSecondary = PreviewDarkInk,
    tertiary = PreviewDarkAccentInk,
    background = PreviewDarkCanvas,
    onBackground = PreviewDarkInk,
    surface = PreviewDarkSurface,
    onSurface = PreviewDarkInk,
    surfaceVariant = PreviewDarkSurfaceSoft,
    onSurfaceVariant = PreviewDarkMuted,
    outline = PreviewDarkLineStrong,
    outlineVariant = PreviewDarkLine,
    error = PreviewDarkDanger,
    onError = Color.White,
    errorContainer = PreviewDarkDangerSoft,
    onErrorContainer = PreviewDarkDanger,
    scrim = PreviewDarkAccent.copy(alpha = 0.42f),
)

internal fun previewColorScheme(darkTheme: Boolean): ColorScheme =
    if (darkTheme) PreviewDarkColorScheme else SelfUIColorScheme
