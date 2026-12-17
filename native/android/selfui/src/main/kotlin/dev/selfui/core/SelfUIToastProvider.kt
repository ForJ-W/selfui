package dev.selfui.core

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.background
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.ui.draw.clip
import androidx.compose.ui.unit.dp
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import dev.selfui.core.generated.SelfUIToastPosition
import dev.selfui.core.generated.SelfUITokens
import kotlinx.coroutines.delay

/** One host-local, replaceable short message. No system notification or global singleton. */
public class SelfUIToastState {
    internal class Entry(val text: String)
    internal var current: Entry? by mutableStateOf(null)
        private set
    public fun show(message: String): Unit { current = if (message.isEmpty()) null else Entry(message) }
    public fun dismiss(): Unit { current = null }
    internal fun expire(entry: Entry) { if (current === entry) dismiss() }
}

@Composable
public fun rememberSelfUIToastState(): SelfUIToastState = remember { SelfUIToastState() }

public val LocalSelfUIToast: ProvidableCompositionLocal<SelfUIToastState?> = staticCompositionLocalOf { null }

/** A native toast host. */
@Composable
public fun SelfUIToastHost(
    state: SelfUIToastState,
    modifier: Modifier = Modifier,
): Unit {
    val entry = state.current
    LaunchedEffect(state, entry) { if (entry != null) { delay(3800); state.expire(entry) } }
    DisposableEffect(state) { onDispose { state.dismiss() } }
    val message = entry?.text ?: return
    Box(modifier = modifier.fillMaxWidth().semantics { liveRegion = LiveRegionMode.Polite }, contentAlignment = Alignment.Center) {
        Text(
            text = message,
            modifier = Modifier
                .clip(RoundedCornerShape(999.dp))
                .background(SelfUIThemeColors.colorAccent)
                .padding(horizontal = SelfUITokens.spaceLg, vertical = SelfUITokens.spaceSm),
            color = SelfUIThemeColors.colorOnAccent,
            fontSize = SelfUITokens.fontUi,
        )
    }
}

@Composable
public fun SelfUIToastProvider(
    modifier: Modifier = Modifier, state: SelfUIToastState = rememberSelfUIToastState(),
    position: SelfUIToastPosition = SelfUIToastPosition.BOTTOM, content: @Composable () -> Unit,
): Unit = CompositionLocalProvider(LocalSelfUIToast provides state) {
    Box(modifier) {
        content()
        SelfUIToastHost(state, Modifier.align(if (position == SelfUIToastPosition.TOP) Alignment.TopCenter else Alignment.BottomCenter).padding(SelfUITokens.spaceMd))
    }
}
