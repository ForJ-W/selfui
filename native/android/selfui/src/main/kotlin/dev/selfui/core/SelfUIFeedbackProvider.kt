package dev.selfui.core

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp
import dev.selfui.core.generated.SelfUITone
import dev.selfui.core.generated.SelfUITokens
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import java.util.UUID

/** UI-thread, host-local feedback. A peer or a late completion cannot dismiss the next dialog. */
public class SelfUIFeedbackState {
    internal data class Notice(val id: String, val text: String, val title: String?, val tone: SelfUITone, val duration: Long, val closable: Boolean)
    internal data class Request(val id: String, val title: String, val message: String, val yes: suspend () -> Unit, val no: suspend () -> Unit)
    internal val notices = mutableStateListOf<Notice>()
    internal val requests = mutableStateListOf<Request>()
    internal var busy: Boolean by mutableStateOf(false); private set
    internal var failed: Boolean by mutableStateOf(false); private set
    public fun message(text: String, tone: SelfUITone = SelfUITone.INFO, durationMs: Long = 3200, closable: Boolean = true): String = add(null, text, tone, durationMs, closable)
    public fun notify(title: String, text: String, durationMs: Long = 0, closable: Boolean = true): String = add(title, text, SelfUITone.INFO, durationMs, closable)
    private fun add(title: String?, text: String, tone: SelfUITone, duration: Long, closable: Boolean): String {
        val id = UUID.randomUUID().toString(); notices.add(Notice(id, text, title, tone, duration, closable)); return id
    }
    public fun confirm(title: String, message: String, onCancel: suspend () -> Unit = {}, onConfirm: suspend () -> Unit): String {
        val id = UUID.randomUUID().toString(); requests.add(Request(id, title, message, onConfirm, onCancel)); return id
    }
    public fun dismiss(id: String): Unit {
        notices.removeAll { it.id == id }
        if (requests.firstOrNull()?.id == id) { busy = false; failed = false }
        requests.removeAll { it.id == id }
    }
    internal suspend fun choose(id: String, accept: Boolean) {
        val head = requests.firstOrNull() ?: return
        if (head.id != id || busy) return
        busy = true; failed = false
        try {
            if (accept) head.yes() else head.no()
            if (requests.firstOrNull() === head) dismiss(id)
        } catch (e: CancellationException) { throw e }
        catch (_: Exception) { if (requests.firstOrNull() === head) failed = true }
        finally { if (requests.firstOrNull() === head) busy = false }
    }
    internal fun clear() { notices.clear(); requests.clear(); busy = false; failed = false }
}

public val LocalSelfUIFeedback: ProvidableCompositionLocal<SelfUIFeedbackState?> = staticCompositionLocalOf { null }

@Composable
public fun rememberSelfUIFeedbackState(): SelfUIFeedbackState = remember { SelfUIFeedbackState() }

@Composable
public fun SelfUIFeedbackProvider(modifier: Modifier = Modifier, state: SelfUIFeedbackState = rememberSelfUIFeedbackState(), content: @Composable () -> Unit): Unit {
    val scope = rememberCoroutineScope()
    DisposableEffect(state) { onDispose { state.clear() } }
    CompositionLocalProvider(LocalSelfUIFeedback provides state) {
        Column(modifier, verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
            content()
            if (state.notices.isNotEmpty()) Column(Modifier.heightIn(max = 240.dp).verticalScroll(rememberScrollState())) {
                state.notices.forEach { n -> key(n.id) {
                    LaunchedEffect(n.id) { if (n.duration > 0) { delay(n.duration); state.dismiss(n.id) } }
                    Row(Modifier.fillMaxWidth().semantics { liveRegion = LiveRegionMode.Polite }, verticalAlignment = Alignment.CenterVertically) {
                        Box(Modifier.weight(1f)) { SelfUIInlineAlert(title = n.title, message = n.text, tone = n.tone) }
                        if (n.closable) SelfUIButton("关闭", { state.dismiss(n.id) })
                    }
                } }
            }
        }
        state.requests.firstOrNull()?.let { req -> key(req.id) {
            val choose: (Boolean) -> Unit = { accept -> scope.launch { state.choose(req.id, accept) } }
            SelfUIDialog(true, { choose(false) }, req.title, description = req.message, footer = {
                Row(horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
                    SelfUIButton("取消", { choose(false) }, enabled = !state.busy)
                    SelfUIButton("确定", { choose(true) }, enabled = !state.busy)
                }
            }) { if (state.failed) Text("操作未完成，请重试。", color = SelfUIThemeColors.colorDanger) }
        } }
    }
}
