package dev.selfui.core

import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.window.Dialog

/** An opt-in app-owned window host for SelfUI's local interactive preview. */
@RequiresOptIn
@Retention(AnnotationRetention.BINARY)
public annotation class SelfUIPreviewOnly

@SelfUIPreviewOnly
public fun interface SelfUIPreviewOverlayHost {
    @Composable
    public fun Show(onDismiss: () -> Unit, content: @Composable () -> Unit)
}

@OptIn(SelfUIPreviewOnly::class)
internal val LocalSelfUIPreviewOverlay = staticCompositionLocalOf<SelfUIPreviewOverlayHost?> { null }

@SelfUIPreviewOnly
@Composable
public fun SelfUIConfinedPreview(host: SelfUIPreviewOverlayHost, content: @Composable () -> Unit): Unit =
    CompositionLocalProvider(LocalSelfUIPreviewOverlay provides host, content = content)

@OptIn(SelfUIPreviewOnly::class)
@Composable
internal fun SelfUIOverlayWindow(onDismiss: () -> Unit, content: @Composable () -> Unit) {
    val host = LocalSelfUIPreviewOverlay.current
    if (host == null) Dialog(onDismissRequest = onDismiss, content = content)
    else host.Show(onDismiss, content)
}
