package dev.selfui.core

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.ColorScheme
import androidx.compose.material3.LocalMinimumInteractiveComponentSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.ProvidableCompositionLocal
import androidx.compose.runtime.ReadOnlyComposable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import dev.selfui.core.generated.SelfUITokens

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
    public val colorBubble: Color = colorSurfaceSoft,
    public val colorSubtle: Color = colorSurfaceSoft,
    public val colorComposerSurface: Color = colorSurface,
    public val colorSidebarSurface: Color = colorSurfaceSoft,
    public val colorSidebarBorder: Color = colorLine,
    public val colorSidebarText: Color = colorInk,
    public val colorSidebarLabel: Color = colorMuted,
    public val colorActivityBadge: Color = colorAccent,
    public val isDark: Boolean = false,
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
    isDark = false,
)

public val SelfUIDarkColors: SelfUIColors = SelfUIColors(
    colorCanvas = SelfUITokens.darkColorCanvas,
    colorSurface = SelfUITokens.darkColorSurface,
    colorSurfaceSoft = SelfUITokens.darkColorSurfaceSoft,
    colorInk = SelfUITokens.darkColorInk,
    colorMuted = SelfUITokens.darkColorMuted,
    colorLine = SelfUITokens.darkColorLine,
    colorLineStrong = SelfUITokens.darkColorLineStrong,
    colorAccent = SelfUITokens.darkColorAccent,
    colorAccentHover = SelfUITokens.darkColorAccentHover,
    colorAccentSoft = SelfUITokens.darkColorAccentSoft,
    colorAccentInk = SelfUITokens.darkColorAccentInk,
    colorOnAccent = SelfUITokens.darkColorOnAccent,
    colorSuccess = SelfUITokens.darkColorSuccess,
    colorSuccessSoft = SelfUITokens.darkColorSuccessSoft,
    colorDanger = SelfUITokens.darkColorDanger,
    colorDangerSoft = SelfUITokens.darkColorDangerSoft,
    colorWarning = SelfUITokens.darkColorWarning,
    colorWarningSoft = SelfUITokens.darkColorWarningSoft,
    isDark = true,
)

public val SelfUIAgentLightColors: SelfUIColors = SelfUIColors(
    colorCanvas = SelfUITokens.agentLightColorCanvas,
    colorSurface = SelfUITokens.agentLightColorSurface,
    colorSurfaceSoft = SelfUITokens.agentLightColorSurfaceSoft,
    colorInk = SelfUITokens.agentLightColorInk,
    colorMuted = SelfUITokens.agentLightColorMuted,
    colorLine = SelfUITokens.agentLightColorLine,
    colorLineStrong = SelfUITokens.agentLightColorLineStrong,
    colorAccent = SelfUITokens.agentLightColorAccent,
    colorAccentHover = SelfUITokens.agentLightColorAccentHover,
    colorAccentSoft = SelfUITokens.agentLightColorAccentSoft,
    colorAccentInk = SelfUITokens.agentLightColorAccentInk,
    colorOnAccent = SelfUITokens.agentLightColorOnAccent,
    colorSuccess = SelfUITokens.agentLightColorSuccess,
    colorSuccessSoft = SelfUITokens.agentLightColorSuccessSoft,
    colorDanger = SelfUITokens.agentLightColorDanger,
    colorDangerSoft = SelfUITokens.agentLightColorDangerSoft,
    colorWarning = SelfUITokens.agentLightColorWarning,
    colorWarningSoft = SelfUITokens.agentLightColorWarningSoft,
    colorBubble = SelfUITokens.agentLightColorBubble,
    colorSubtle = SelfUITokens.agentLightColorSubtle,
    colorComposerSurface = SelfUITokens.agentLightColorComposerSurface,
    colorSidebarSurface = SelfUITokens.agentLightColorSidebarSurface,
    colorSidebarBorder = SelfUITokens.agentLightColorSidebarBorder,
    colorSidebarText = SelfUITokens.agentLightColorSidebarText,
    colorSidebarLabel = SelfUITokens.agentLightColorSidebarLabel,
    colorActivityBadge = SelfUITokens.agentLightColorActivityBadge,
    isDark = false,
)

public val SelfUIAgentDarkColors: SelfUIColors = SelfUIColors(
    colorCanvas = SelfUITokens.agentDarkColorCanvas,
    colorSurface = SelfUITokens.agentDarkColorSurface,
    colorSurfaceSoft = SelfUITokens.agentDarkColorSurfaceSoft,
    colorInk = SelfUITokens.agentDarkColorInk,
    colorMuted = SelfUITokens.agentDarkColorMuted,
    colorLine = SelfUITokens.agentDarkColorLine,
    colorLineStrong = SelfUITokens.agentDarkColorLineStrong,
    colorAccent = SelfUITokens.agentDarkColorAccent,
    colorAccentHover = SelfUITokens.agentDarkColorAccentHover,
    colorAccentSoft = SelfUITokens.agentDarkColorAccentSoft,
    colorAccentInk = SelfUITokens.agentDarkColorAccentInk,
    colorOnAccent = SelfUITokens.agentDarkColorOnAccent,
    colorSuccess = SelfUITokens.agentDarkColorSuccess,
    colorSuccessSoft = SelfUITokens.agentDarkColorSuccessSoft,
    colorDanger = SelfUITokens.agentDarkColorDanger,
    colorDangerSoft = SelfUITokens.agentDarkColorDangerSoft,
    colorWarning = SelfUITokens.agentDarkColorWarning,
    colorWarningSoft = SelfUITokens.agentDarkColorWarningSoft,
    colorBubble = SelfUITokens.agentDarkColorBubble,
    colorSubtle = SelfUITokens.agentDarkColorSubtle,
    colorComposerSurface = SelfUITokens.agentDarkColorComposerSurface,
    colorSidebarSurface = SelfUITokens.agentDarkColorSidebarSurface,
    colorSidebarBorder = SelfUITokens.agentDarkColorSidebarBorder,
    colorSidebarText = SelfUITokens.agentDarkColorSidebarText,
    colorSidebarLabel = SelfUITokens.agentDarkColorSidebarLabel,
    colorActivityBadge = SelfUITokens.agentDarkColorActivityBadge,
    isDark = true,
)

public val LocalSelfUIColors: ProvidableCompositionLocal<SelfUIColors> =
    staticCompositionLocalOf { SelfUILightColors }

public val LocalSelfUIAgentMode: ProvidableCompositionLocal<Boolean> =
    staticCompositionLocalOf { false }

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
    public val colorBubble: Color
        @Composable @ReadOnlyComposable get() = LocalSelfUIColors.current.colorBubble
    public val colorSubtle: Color
        @Composable @ReadOnlyComposable get() = LocalSelfUIColors.current.colorSubtle
    public val colorComposerSurface: Color
        @Composable @ReadOnlyComposable get() = LocalSelfUIColors.current.colorComposerSurface
    public val colorSidebarSurface: Color
        @Composable @ReadOnlyComposable get() = LocalSelfUIColors.current.colorSidebarSurface
    public val colorSidebarBorder: Color
        @Composable @ReadOnlyComposable get() = LocalSelfUIColors.current.colorSidebarBorder
    public val colorSidebarText: Color
        @Composable @ReadOnlyComposable get() = LocalSelfUIColors.current.colorSidebarText
    public val colorSidebarLabel: Color
        @Composable @ReadOnlyComposable get() = LocalSelfUIColors.current.colorSidebarLabel
    public val colorActivityBadge: Color
        @Composable @ReadOnlyComposable get() = LocalSelfUIColors.current.colorActivityBadge
    public val isDark: Boolean
        @Composable @ReadOnlyComposable get() = LocalSelfUIColors.current.isDark
}

private fun SelfUIColors.toMaterialColorScheme(darkTheme: Boolean): ColorScheme =
    if (darkTheme) {
        darkColorScheme(
            primary = colorAccent,
            onPrimary = colorOnAccent,
            primaryContainer = colorAccentSoft,
            onPrimaryContainer = colorAccentInk,
            secondary = colorSurfaceSoft,
            onSecondary = colorInk,
            secondaryContainer = colorAccentSoft,
            onSecondaryContainer = colorInk,
            background = colorCanvas,
            onBackground = colorInk,
            surface = colorSurface,
            onSurface = colorInk,
            surfaceVariant = colorSurfaceSoft,
            onSurfaceVariant = colorMuted,
            surfaceContainerLowest = colorCanvas,
            surfaceContainerLow = colorSurface,
            surfaceContainer = colorSurfaceSoft,
            surfaceContainerHigh = colorSurfaceSoft,
            surfaceContainerHighest = colorSurface,
            outline = colorLineStrong,
            outlineVariant = colorLine,
            error = colorDanger,
            onError = colorOnAccent,
            errorContainer = colorDangerSoft,
            onErrorContainer = colorDanger,
        )
    } else {
        lightColorScheme(
            primary = colorAccent,
            onPrimary = colorOnAccent,
            primaryContainer = colorAccentSoft,
            onPrimaryContainer = colorAccentInk,
            secondary = colorSurfaceSoft,
            onSecondary = colorInk,
            secondaryContainer = colorAccentSoft,
            onSecondaryContainer = colorInk,
            background = colorCanvas,
            onBackground = colorInk,
            surface = colorSurface,
            onSurface = colorInk,
            surfaceVariant = colorSurfaceSoft,
            onSurfaceVariant = colorMuted,
            surfaceContainerLowest = colorSurface,
            surfaceContainerLow = colorCanvas,
            surfaceContainer = colorSurfaceSoft,
            surfaceContainerHigh = colorSurfaceSoft,
            surfaceContainerHighest = colorSurfaceSoft,
            outline = colorLineStrong,
            outlineVariant = colorLine,
            error = colorDanger,
            onError = colorOnAccent,
            errorContainer = colorDangerSoft,
            onErrorContainer = colorDanger,
        )
    }

public val SelfUIColorScheme: ColorScheme = SelfUILightColors.toMaterialColorScheme(darkTheme = false)

public val SelfUIDarkColorScheme: ColorScheme = SelfUIDarkColors.toMaterialColorScheme(darkTheme = true)

private val SelfUITypography = Typography(
    headlineLarge = TextStyle(
        fontSize = SelfUITokens.fontH1,
        fontWeight = FontWeight(SelfUITokens.weightHeading),
    ),
    headlineMedium = TextStyle(
        fontSize = SelfUITokens.fontHeading,
        fontWeight = FontWeight(SelfUITokens.weightHeading),
    ),
    titleLarge = TextStyle(
        fontSize = SelfUITokens.fontH2,
        fontWeight = FontWeight(SelfUITokens.weightStrong),
    ),
    titleMedium = TextStyle(
        fontSize = SelfUITokens.fontH3,
        fontWeight = FontWeight(SelfUITokens.weightStrong),
    ),
    bodyLarge = TextStyle(
        fontSize = SelfUITokens.fontBody,
        fontWeight = FontWeight(SelfUITokens.weightRegular),
    ),
    bodyMedium = TextStyle(
        fontSize = SelfUITokens.fontUi,
        fontWeight = FontWeight(SelfUITokens.weightUi),
    ),
    labelLarge = TextStyle(
        fontSize = SelfUITokens.fontUi,
        fontWeight = FontWeight(SelfUITokens.weightStrong),
    ),
    labelMedium = TextStyle(
        fontSize = SelfUITokens.fontLabel,
        fontWeight = FontWeight(SelfUITokens.weightLabel),
    ),
    labelSmall = TextStyle(
        fontSize = SelfUITokens.fontSmall,
        fontWeight = FontWeight(SelfUITokens.weightUi),
    ),
)

private val SelfUIShapes = Shapes(
    extraSmall = RoundedCornerShape(SelfUITokens.radiusSmall),
    small = RoundedCornerShape(SelfUITokens.radiusControl),
    medium = RoundedCornerShape(SelfUITokens.radiusPanel),
    large = RoundedCornerShape(SelfUITokens.radiusDialog),
    extraLarge = RoundedCornerShape(SelfUITokens.radiusDialog),
)

/** Provides SelfUI tokens and Material 3 mappings across Compose screens. */
@Composable
public fun SelfUITheme(
    darkTheme: Boolean = false,
    colors: SelfUIColors = if (darkTheme) SelfUIDarkColors else SelfUILightColors,
    content: @Composable () -> Unit,
): Unit {
    CompositionLocalProvider(
        LocalSelfUIColors provides colors,
        LocalMinimumInteractiveComponentSize provides 44.dp,
    ) {
        MaterialTheme(
            colorScheme = colors.toMaterialColorScheme(darkTheme = darkTheme || colors.isDark),
            typography = SelfUITypography,
            shapes = SelfUIShapes,
            content = content,
        )
    }
}

/** Provides the Codex/Chat monochrome agent color palette matching Web `[data-agent-mode]`. */
@Composable
public fun SelfUIAgentTheme(
    darkTheme: Boolean = LocalSelfUIColors.current.isDark,
    content: @Composable () -> Unit,
): Unit {
    val agentColors = if (darkTheme) SelfUIAgentDarkColors else SelfUIAgentLightColors
    CompositionLocalProvider(
        LocalSelfUIColors provides agentColors,
        LocalSelfUIAgentMode provides true,
    ) {
        MaterialTheme(
            colorScheme = agentColors.toMaterialColorScheme(darkTheme = darkTheme),
            typography = SelfUITypography,
            shapes = SelfUIShapes,
            content = content,
        )
    }
}
