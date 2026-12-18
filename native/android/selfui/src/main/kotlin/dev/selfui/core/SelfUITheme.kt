package dev.selfui.core

import androidx.compose.material3.ColorScheme
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.LocalMinimumInteractiveComponentSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.ProvidableCompositionLocal
import androidx.compose.runtime.ReadOnlyComposable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.sp
import dev.selfui.core.generated.SelfUITokens

/** Semantic colors provided through [SelfUITheme] for light and dark surfaces. */
@Immutable
public data class SelfUIColors(
    public val colorCanvas: Color,
    public val colorSurface: Color,
    public val colorSurfaceSoft: Color,
    public val colorInk: Color,
    public val colorMuted: Color,
    public val colorLine: Color,
    public val colorLineStrong: Color,
    public val colorAccent: Color,
    public val colorAccentHover: Color,
    public val colorAccentSoft: Color,
    public val colorAccentInk: Color,
    public val colorOnAccent: Color,
    public val colorSuccess: Color,
    public val colorSuccessSoft: Color,
    public val colorDanger: Color,
    public val colorDangerSoft: Color,
    public val colorWarning: Color,
    public val colorWarningSoft: Color,
)

public val SelfUILightColors: SelfUIColors = SelfUIColors(
    colorCanvas = SelfUITokens.colorCanvas,
    colorSurface = SelfUITokens.colorSurface,
    colorSurfaceSoft = SelfUITokens.colorSurfaceSoft,
    colorInk = SelfUITokens.colorInk,
    colorMuted = SelfUITokens.colorMuted,
    colorLine = SelfUITokens.colorLine,
    colorLineStrong = SelfUITokens.colorLineStrong,
    colorAccent = SelfUITokens.colorAccent,
    colorAccentHover = SelfUITokens.colorAccentHover,
    colorAccentSoft = SelfUITokens.colorAccentSoft,
    colorAccentInk = SelfUITokens.colorAccentInk,
    colorOnAccent = SelfUITokens.colorOnAccent,
    colorSuccess = SelfUITokens.colorSuccess,
    colorSuccessSoft = SelfUITokens.colorSuccessSoft,
    colorDanger = SelfUITokens.colorDanger,
    colorDangerSoft = SelfUITokens.colorDangerSoft,
    colorWarning = SelfUITokens.colorWarning,
    colorWarningSoft = SelfUITokens.colorWarningSoft,
)

public val SelfUIDarkColors: SelfUIColors = SelfUIColors(
    colorCanvas = Color(0xFF11161E),
    colorSurface = Color(0xFF1B222D),
    colorSurfaceSoft = Color(0xFF232D3B),
    colorInk = Color(0xFFEDF1F7),
    colorMuted = Color(0xFFADB8C8),
    colorLine = Color(0xFF344153),
    colorLineStrong = Color(0xFF58697F),
    colorAccent = Color(0xFFC9D8EB),
    colorAccentHover = Color(0xFFE8F0FB),
    colorAccentSoft = Color(0xFF2A3A50),
    colorAccentInk = Color(0xFFD7E6FA),
    colorOnAccent = Color(0xFF152135),
    colorSuccess = Color(0xFF79D4AC),
    colorSuccessSoft = Color(0xFF183D30),
    colorDanger = Color(0xFFFF9DA8),
    colorDangerSoft = Color(0xFF48262D),
    colorWarning = Color(0xFFECC47E),
    colorWarningSoft = Color(0xFF42351F),
)

public val LocalSelfUIColors: ProvidableCompositionLocal<SelfUIColors> =
    staticCompositionLocalOf { SelfUILightColors }

/** Theme-resolved SelfUI color palette backed by [LocalSelfUIColors]. */
public object SelfUIThemeColors {
    public val colorCanvas: Color
        @Composable @ReadOnlyComposable get() = LocalSelfUIColors.current.colorCanvas
    public val colorSurface: Color
        @Composable @ReadOnlyComposable get() = LocalSelfUIColors.current.colorSurface
    public val colorSurfaceSoft: Color
        @Composable @ReadOnlyComposable get() = LocalSelfUIColors.current.colorSurfaceSoft
    public val colorInk: Color
        @Composable @ReadOnlyComposable get() = LocalSelfUIColors.current.colorInk
    public val colorMuted: Color
        @Composable @ReadOnlyComposable get() = LocalSelfUIColors.current.colorMuted
    public val colorLine: Color
        @Composable @ReadOnlyComposable get() = LocalSelfUIColors.current.colorLine
    public val colorLineStrong: Color
        @Composable @ReadOnlyComposable get() = LocalSelfUIColors.current.colorLineStrong
    public val colorAccent: Color
        @Composable @ReadOnlyComposable get() = LocalSelfUIColors.current.colorAccent
    public val colorAccentHover: Color
        @Composable @ReadOnlyComposable get() = LocalSelfUIColors.current.colorAccentHover
    public val colorAccentSoft: Color
        @Composable @ReadOnlyComposable get() = LocalSelfUIColors.current.colorAccentSoft
    public val colorAccentInk: Color
        @Composable @ReadOnlyComposable get() = LocalSelfUIColors.current.colorAccentInk
    public val colorOnAccent: Color
        @Composable @ReadOnlyComposable get() = LocalSelfUIColors.current.colorOnAccent
    public val colorSuccess: Color
        @Composable @ReadOnlyComposable get() = LocalSelfUIColors.current.colorSuccess
    public val colorSuccessSoft: Color
        @Composable @ReadOnlyComposable get() = LocalSelfUIColors.current.colorSuccessSoft
    public val colorDanger: Color
        @Composable @ReadOnlyComposable get() = LocalSelfUIColors.current.colorDanger
    public val colorDangerSoft: Color
        @Composable @ReadOnlyComposable get() = LocalSelfUIColors.current.colorDangerSoft
    public val colorWarning: Color
        @Composable @ReadOnlyComposable get() = LocalSelfUIColors.current.colorWarning
    public val colorWarningSoft: Color
        @Composable @ReadOnlyComposable get() = LocalSelfUIColors.current.colorWarningSoft
}

private fun SelfUIColors.toMaterialColorScheme(darkTheme: Boolean): ColorScheme =
    if (darkTheme) {
        darkColorScheme(
            primary = colorAccent,
            onPrimary = colorOnAccent,
            primaryContainer = colorAccentSoft,
            onPrimaryContainer = colorAccentInk,
            inversePrimary = colorAccentSoft,
            secondary = colorSurfaceSoft,
            onSecondary = colorInk,
            secondaryContainer = colorSurfaceSoft,
            onSecondaryContainer = colorInk,
            tertiary = colorAccentInk,
            onTertiary = colorOnAccent,
            tertiaryContainer = colorAccentSoft,
            onTertiaryContainer = colorAccentInk,
            background = colorCanvas,
            onBackground = colorInk,
            surface = colorSurface,
            onSurface = colorInk,
            surfaceVariant = colorSurfaceSoft,
            onSurfaceVariant = colorMuted,
            surfaceTint = Color.Transparent,
            inverseSurface = colorAccent,
            inverseOnSurface = colorOnAccent,
            error = colorDanger,
            onError = colorOnAccent,
            errorContainer = colorDangerSoft,
            onErrorContainer = colorDanger,
            outline = colorLineStrong,
            outlineVariant = colorLine,
            scrim = Color.Black.copy(alpha = 0.42f),
            surfaceBright = colorSurface,
            surfaceDim = colorCanvas,
            surfaceContainerLowest = colorCanvas,
            surfaceContainerLow = colorSurface,
            surfaceContainer = colorSurface,
            surfaceContainerHigh = colorSurfaceSoft,
            surfaceContainerHighest = colorSurfaceSoft,
        )
    } else {
        lightColorScheme(
            primary = colorAccent,
            onPrimary = colorOnAccent,
            primaryContainer = colorAccentSoft,
            onPrimaryContainer = colorAccentInk,
            inversePrimary = colorAccentSoft,
            secondary = colorSurfaceSoft,
            onSecondary = colorInk,
            secondaryContainer = colorSurfaceSoft,
            onSecondaryContainer = colorInk,
            tertiary = colorAccentInk,
            onTertiary = colorOnAccent,
            tertiaryContainer = colorAccentSoft,
            onTertiaryContainer = colorAccentInk,
            background = colorCanvas,
            onBackground = colorInk,
            surface = colorSurface,
            onSurface = colorInk,
            surfaceVariant = colorSurfaceSoft,
            onSurfaceVariant = colorMuted,
            surfaceTint = Color.Transparent,
            inverseSurface = colorAccent,
            inverseOnSurface = colorOnAccent,
            error = colorDanger,
            onError = Color.White,
            errorContainer = colorDangerSoft,
            onErrorContainer = colorDanger,
            outline = colorLineStrong,
            outlineVariant = colorLine,
            scrim = Color.Black.copy(alpha = 0.42f),
            surfaceBright = colorSurface,
            surfaceDim = colorCanvas,
            surfaceContainerLowest = colorSurface,
            surfaceContainerLow = colorCanvas,
            surfaceContainer = colorSurface,
            surfaceContainerHigh = colorSurfaceSoft,
            surfaceContainerHighest = colorSurfaceSoft,
        )
    }

/** SelfUI colors exposed to hosts that need to derive matching surfaces. */
public val SelfUIColorScheme: ColorScheme = SelfUILightColors.toMaterialColorScheme(darkTheme = false)

public val SelfUIDarkColorScheme: ColorScheme = SelfUIDarkColors.toMaterialColorScheme(darkTheme = true)

private val SelfUITypography = Typography(
    bodyLarge = TextStyle(
        fontSize = SelfUITokens.fontBody,
        fontWeight = FontWeight(SelfUITokens.weightUi),
        lineHeight = 22.sp,
    ),
    bodyMedium = TextStyle(
        fontSize = SelfUITokens.fontUi,
        fontWeight = FontWeight(SelfUITokens.weightUi),
        lineHeight = 20.sp,
    ),
    bodySmall = TextStyle(
        fontSize = SelfUITokens.fontSmall,
        fontWeight = FontWeight.Normal,
        lineHeight = 18.sp,
    ),
    labelLarge = TextStyle(
        fontSize = SelfUITokens.fontLarge,
        fontWeight = FontWeight(SelfUITokens.weightLabel),
        lineHeight = 20.sp,
    ),
    titleLarge = TextStyle(
        fontSize = SelfUITokens.fontHeading,
        fontWeight = FontWeight(SelfUITokens.weightHeading),
        lineHeight = 28.sp,
    ),
)

private val SelfUIShapes = Shapes(
    extraSmall = androidx.compose.foundation.shape.RoundedCornerShape(SelfUITokens.radiusSmall),
    small = androidx.compose.foundation.shape.RoundedCornerShape(SelfUITokens.radiusControl),
    medium = androidx.compose.foundation.shape.RoundedCornerShape(SelfUITokens.radiusPanel),
    large = androidx.compose.foundation.shape.RoundedCornerShape(SelfUITokens.radiusDialog),
    extraLarge = androidx.compose.foundation.shape.RoundedCornerShape(SelfUITokens.radiusDialog),
)

/** Applies the SelfUI token set while retaining the host platform font. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun SelfUITheme(
    darkTheme: Boolean = false,
    colors: SelfUIColors = if (darkTheme) SelfUIDarkColors else SelfUILightColors,
    content: @Composable () -> Unit,
): Unit {
    CompositionLocalProvider(
        LocalSelfUIColors provides colors,
        LocalMinimumInteractiveComponentSize provides Dp.Unspecified,
    ) {
        MaterialTheme(
            colorScheme = colors.toMaterialColorScheme(darkTheme),
            typography = SelfUITypography,
            shapes = SelfUIShapes,
            content = content,
        )
    }
}
