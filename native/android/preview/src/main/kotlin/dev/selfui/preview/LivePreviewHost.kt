package dev.selfui.preview

import android.app.Presentation
import android.hardware.display.DisplayManager
import android.hardware.display.VirtualDisplay
import android.media.MediaCodec
import android.media.MediaCodecInfo
import android.media.MediaFormat
import android.net.LocalServerSocket
import android.net.LocalSocket
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.util.Log
import android.view.Display
import android.view.InputDevice
import android.view.KeyEvent
import android.view.MotionEvent
import android.view.Surface
import android.view.View
import android.view.ViewGroup.LayoutParams.MATCH_PARENT
import android.view.Window
import android.view.WindowManager
import android.view.inputmethod.EditorInfo
import android.view.inspector.WindowInspector
import androidx.activity.OnBackPressedDispatcher
import androidx.activity.OnBackPressedDispatcherOwner
import androidx.activity.compose.LocalOnBackPressedDispatcherOwner
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.platform.ComposeView
import androidx.lifecycle.setViewTreeLifecycleOwner
import androidx.lifecycle.setViewTreeViewModelStoreOwner
import androidx.savedstate.setViewTreeSavedStateRegistryOwner
import java.io.BufferedInputStream
import java.io.BufferedOutputStream
import java.io.DataOutputStream
import java.io.EOFException
import java.io.InputStream
import java.nio.charset.StandardCharsets
import java.util.concurrent.FutureTask
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicBoolean
import kotlin.concurrent.thread
import org.json.JSONObject

private const val SocketName = "selfui-preview-v1"
private const val StreamMagic = "SUP1"
internal const val PreviewWidth = 480
internal const val PreviewHeight = 848
private const val MimeType = MediaFormat.MIMETYPE_VIDEO_VP8

/**
 * The encoder is the only surface of a private Android display. The main emulator
 * framebuffer and other apps are never captured. Inputs are dispatched only to
 * windows belonging to this process on that private display, not through the
 * Android system input service.
 */
internal class LivePreviewHost(
    private val owner: PreviewActivity,
    private val fixture: PreviewFixture,
    private val token: String,
) {
    private val stopped = AtomicBoolean(false)
    private val main = Handler(Looper.getMainLooper())
    @Volatile private var listener: LocalServerSocket? = null
    @Volatile private var client: LocalSocket? = null
    private var display: VirtualDisplay? = null // main thread
    private var presentation: FixturePresentation? = null // main thread

    fun start() {
        try {
            listener = LocalServerSocket(SocketName)
            thread(name = "SelfUI preview encoder") { serve() }
        } catch (e: Exception) {
            Log.w("SelfUIPreview", "Could not open the local fixture listener", e)
            close()
        }
    }

    private fun serve() {
        try {
            val server = listener ?: return
            while (!stopped.get()) {
                val socket = server.accept()
                client = socket
                if (stopped.get()) {
                    socket.close()
                    return
                }
                socket.soTimeout = 1_500
                val input = BufferedInputStream(socket.inputStream)
                val authenticated = runCatching { input.readLineBounded(64) == token }.getOrDefault(false)
                if (!authenticated) {
                    socket.close()
                    continue
                }
                socket.soTimeout = 0
                DataOutputStream(BufferedOutputStream(socket.outputStream)).use { output ->
                    output.writeBytes(StreamMagic)
                    output.flush()
                    encode(output, input)
                }
                return
            }
        } catch (e: Exception) {
            if (!stopped.get()) Log.w("SelfUIPreview", "Local preview ended", e)
        } finally {
            close()
        }
    }

    private fun encode(output: DataOutputStream, input: InputStream) {
        val codec = MediaCodec.createEncoderByType(MimeType)
        var surface: Surface? = null
        try {
            val format = MediaFormat.createVideoFormat(MimeType, PreviewWidth, PreviewHeight).apply {
                setInteger(MediaFormat.KEY_COLOR_FORMAT, MediaCodecInfo.CodecCapabilities.COLOR_FormatSurface)
                setInteger(MediaFormat.KEY_BIT_RATE, 900_000)
                setInteger(MediaFormat.KEY_FRAME_RATE, 24)
                setInteger(MediaFormat.KEY_I_FRAME_INTERVAL, 1)
            }
            codec.configure(format, null, null, MediaCodec.CONFIGURE_FLAG_ENCODE)
            val encoderSurface = codec.createInputSurface()
            surface = encoderSurface
            codec.start()
            val setup = FutureTask { showFixture(encoderSurface) }
            main.post(setup)
            try {
                setup.get(5, TimeUnit.SECONDS)
            } catch (e: Exception) {
                setup.cancel(false)
                throw e
            }
            thread(name = "SelfUI preview input") { receiveInput(input) }

            val info = MediaCodec.BufferInfo()
            var bytes = ByteArray(64 * 1024)
            while (!stopped.get()) {
                val index = codec.dequeueOutputBuffer(info, 20_000)
                if (index < 0) continue
                try {
                    if (info.size == 0 || info.flags and MediaCodec.BUFFER_FLAG_CODEC_CONFIG != 0) continue
                    check(info.size <= 2 * 1024 * 1024) { "Preview frame exceeds the protocol limit" }
                    val buffer = checkNotNull(codec.getOutputBuffer(index))
                    buffer.position(info.offset)
                    buffer.limit(info.offset + info.size)
                    if (bytes.size < info.size) bytes = ByteArray(info.size)
                    buffer.get(bytes, 0, info.size)
                    output.writeInt(info.size)
                    output.writeLong(info.presentationTimeUs)
                    output.writeByte(if (info.flags and MediaCodec.BUFFER_FLAG_KEY_FRAME != 0) 1 else 0)
                    output.write(bytes, 0, info.size)
                    output.flush()
                } finally {
                    codec.releaseOutputBuffer(index, false)
                }
            }
        } finally {
            // Stop composing into the surface before freeing the encoder.
            val teardown = FutureTask { releaseDisplay() }
            main.post(teardown)
            runCatching { teardown.get(2, TimeUnit.SECONDS) }
            surface?.release()
            codec.release()
        }
    }

    private fun showFixture(surface: Surface) {
        check(!stopped.get())
        val manager = owner.getSystemService(DisplayManager::class.java)
        val virtual = checkNotNull(manager.createVirtualDisplay(
            "SelfUI private preview", PreviewWidth, PreviewHeight, 160, surface,
            DisplayManager.VIRTUAL_DISPLAY_FLAG_PRESENTATION or DisplayManager.VIRTUAL_DISPLAY_FLAG_OWN_CONTENT_ONLY,
        ))
        display = virtual
        presentation = FixturePresentation(owner, virtual.display, fixture).apply { show() }
    }

    private fun releaseDisplay() {
        presentation?.dismiss()
        presentation = null
        display?.release()
        display = null
    }

    private fun receiveInput(input: InputStream) {
        try {
            while (!stopped.get()) {
                val message = JSONObject(input.readLineBounded(1024))
                main.post { if (!stopped.get()) presentation?.acceptInput(message) }
            }
        } catch (_: Exception) {
            // EOF or malformed input closes the only session; input is not logged.
            close()
        }
    }

    fun close() {
        if (!stopped.compareAndSet(false, true)) return
        runCatching { client?.close() }
        runCatching { listener?.close() }
        main.post {
            releaseDisplay()
            if (!owner.isFinishing && !owner.isDestroyed) owner.finish()
        }
    }
}

private fun InputStream.readLineBounded(max: Int): String {
    val bytes = ByteArray(max)
    var size = 0
    while (true) {
        val byte = read()
        if (byte < 0) throw EOFException()
        if (byte == '\n'.code) return String(bytes, 0, size, StandardCharsets.UTF_8)
        require(size < max) { "Preview input line too long" }
        bytes[size++] = byte.toByte()
    }
}

private class FixturePresentation(
    private val owner: PreviewActivity,
    display: Display,
    private val fixture: PreviewFixture,
) : Presentation(owner, display, android.R.style.Theme_Material_Light_NoActionBar) {
    private val fixtureDisplayId = display.displayId
    private val backOwner = object : OnBackPressedDispatcherOwner {
        override val lifecycle get() = owner.lifecycle
        override val onBackPressedDispatcher = OnBackPressedDispatcher()
    }
    private var gesture: Gesture? = null
    private data class Gesture(val view: View, val downTime: Long)

    @Suppress("DEPRECATION")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        requestWindowFeature(Window.FEATURE_NO_TITLE)
        setCanceledOnTouchOutside(false)
        window?.addFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN)
        window?.clearFlags(WindowManager.LayoutParams.FLAG_DIM_BEHIND)
        window?.setLayout(MATCH_PARENT, MATCH_PARENT)
        setContentView(ComposeView(context).apply {
            setViewTreeLifecycleOwner(owner)
            setViewTreeViewModelStoreOwner(owner)
            setViewTreeSavedStateRegistryOwner(owner)
            setContent {
                CompositionLocalProvider(LocalOnBackPressedDispatcherOwner provides backOwner) {
                    ConfinedOverlays { PreviewContent(fixture) }
                }
            }
        })
    }

    internal fun acceptInput(message: JSONObject) {
        when (message.optString("type")) {
            "pointer" -> pointer(message)
            "text" -> {
                val text = message.optString("text")
                if (text.isNotEmpty() && text.length <= 128 && text.none { it.isISOControl() }) {
                    val editor = currentEditor() ?: return
                    try { editor.commitText(text, 1) } finally { editor.closeConnection() }
                }
            }
            "key" -> {
                val key = when (message.optString("key")) {
                    "Backspace" -> KeyEvent.KEYCODE_DEL
                    "Enter" -> KeyEvent.KEYCODE_ENTER
                    "ArrowLeft" -> KeyEvent.KEYCODE_DPAD_LEFT
                    "ArrowRight" -> KeyEvent.KEYCODE_DPAD_RIGHT
                    else -> return
                }
                val view = inputWindow() ?: return
                view.dispatchKeyEvent(KeyEvent(KeyEvent.ACTION_DOWN, key))
                if (isFixtureWindow(view)) view.dispatchKeyEvent(KeyEvent(KeyEvent.ACTION_UP, key))
            }
        }
    }

    private fun currentEditor() = inputWindow()?.findFocus()?.onCreateInputConnection(EditorInfo())

    private fun isFixtureWindow(view: View): Boolean =
        view.isAttachedToWindow && view.isShown && view.display?.displayId == fixtureDisplayId

    private fun inputWindow(): View? {
        // WindowInspector only lists this process's roots. Filter by the exact
        // private display AND an interactive window: never fall back to the
        // emulator display or another application.
        val base = window?.decorView ?: return null
        val overlays = WindowInspector.getGlobalWindowViews().filter { view ->
            view !== base && isFixtureWindow(view) &&
                (((view.layoutParams as? WindowManager.LayoutParams)?.flags ?: 0) and
                    WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE) == 0
        }
        return overlays.lastOrNull { it.hasWindowFocus() } ?: overlays.lastOrNull()
            ?: base.takeIf(::isFixtureWindow)
    }

    private fun pointer(message: JSONObject) {
        val x = message.optDouble("x")
        val y = message.optDouble("y")
        if (x !in 0.0..1.0 || y !in 0.0..1.0) return
        val eventTime = SystemClock.uptimeMillis()
        val action = when (message.optString("phase")) {
            "down" -> {
                if (gesture != null) return
                gesture = Gesture(inputWindow() ?: return, eventTime)
                MotionEvent.ACTION_DOWN
            }
            "move" -> MotionEvent.ACTION_MOVE
            "up" -> MotionEvent.ACTION_UP
            "cancel" -> MotionEvent.ACTION_CANCEL
            else -> return
        }
        val current = gesture ?: return
        if (action == MotionEvent.ACTION_UP || action == MotionEvent.ACTION_CANCEL) gesture = null
        // A dismissal never sends the trailing UP to the uncovered page or a
        // newly created dialog. All coordinates are local to this window.
        if (!isFixtureWindow(current.view)) return
        val position = IntArray(2)
        current.view.getLocationOnScreen(position)
        val event = MotionEvent.obtain(
            current.downTime, eventTime, action,
            (x * (PreviewWidth - 1)).toFloat() - position[0],
            (y * (PreviewHeight - 1)).toFloat() - position[1], 0,
        )
        event.source = InputDevice.SOURCE_TOUCHSCREEN
        try { current.view.dispatchTouchEvent(event) } finally { event.recycle() }
    }
}
