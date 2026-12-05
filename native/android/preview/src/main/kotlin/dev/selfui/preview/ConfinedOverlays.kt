package dev.selfui.preview

import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.sizeIn
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntRect
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Popup
import androidx.compose.ui.window.PopupPositionProvider
import androidx.compose.ui.window.PopupProperties
import dev.selfui.core.SelfUIConfinedPreview
import dev.selfui.core.SelfUIPreviewOnly
import dev.selfui.core.SelfUIPreviewOverlayHost

// On a private Presentation Android refuses TYPE_APPLICATION dialogs. Mount
// the *same* SelfUI and Material dialog content in a native Compose subwindow.
// No dialogs are opened on the emulator's main display.
@OptIn(SelfUIPreviewOnly::class)
@Composable
internal fun ConfinedOverlays(content: @Composable () -> Unit) {
    SelfUIConfinedPreview(SelfUIDialogWindow, content)
}

@OptIn(SelfUIPreviewOnly::class)
private object SelfUIDialogWindow : SelfUIPreviewOverlayHost {
    @Composable
    override fun Show(onDismiss: () -> Unit, content: @Composable () -> Unit) =
        PreviewModal(onDismiss, content)
}

private val origin = object : PopupPositionProvider {
    override fun calculatePosition(
        anchorBounds: IntRect,
        windowSize: IntSize,
        layoutDirection: LayoutDirection,
        popupContentSize: IntSize,
    ): IntOffset = IntOffset.Zero
}

@Composable
private fun PreviewModal(onDismiss: () -> Unit, content: @Composable () -> Unit) {
    Popup(
        popupPositionProvider = origin,
        onDismissRequest = onDismiss,
        properties = PopupProperties(focusable = true, dismissOnClickOutside = false),
    ) {
        Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
            Box(Modifier.matchParentSize().background(Color.Black.copy(alpha = .32f))
                .pointerInput(onDismiss) { detectTapGestures { onDismiss() } })
            Box(Modifier.padding(16.dp).sizeIn(maxWidth = 560.dp).pointerInput(Unit) { detectTapGestures {} }) { content() }
        }
    }
}
