package dev.selfui.core

import androidx.compose.material3.ColorScheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.Typography
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp
import dev.selfui.core.generated.SelfUITokens

/** SelfUI colors exposed to hosts that need to derive matching surfaces. */
public val SelfUIColorScheme: ColorScheme = lightColorScheme(
    primary = SelfUITokens.colorAccent,
    onPrimary = SelfUITokens.colorOnAccent,
    primaryContainer = SelfUITokens.colorAccentSoft,
    onPrimaryContainer = SelfUITokens.colorAccentInk,
    secondary = SelfUITokens.colorSurfaceSoft,
    onSecondary = SelfUITokens.colorInk,
    tertiary = SelfUITokens.colorAccentInk,
    background = SelfUITokens.colorCanvas,
    onBackground = SelfUITokens.colorInk,
    surface = SelfUITokens.colorSurface,
    onSurface = SelfUITokens.colorInk,
    surfaceVariant = SelfUITokens.colorSurfaceSoft,
    onSurfaceVariant = SelfUITokens.colorMuted,
    outline = SelfUITokens.colorLineStrong,
    outlineVariant = SelfUITokens.colorLine,
    error = SelfUITokens.colorDanger,
    onError = Color.White,
    errorContainer = SelfUITokens.colorDangerSoft,
    onErrorContainer = SelfUITokens.colorDanger,
    scrim = SelfUITokens.colorAccent.copy(alpha = 0.42f),
)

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
)

/** Applies the SelfUI token set while retaining the host platform font. */
@Composable
public fun SelfUITheme(content: @Composable () -> Unit): Unit {
    MaterialTheme(
        colorScheme = SelfUIColorScheme,
        typography = SelfUITypography,
        shapes = SelfUIShapes,
        content = content,
    )
}
