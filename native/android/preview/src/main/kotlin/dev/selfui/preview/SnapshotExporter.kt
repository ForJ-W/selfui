package dev.selfui.preview

import android.graphics.Bitmap
import android.graphics.Canvas
import android.os.Handler
import android.os.Looper
import android.util.Log
import android.view.View
import android.widget.FrameLayout
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.platform.ComposeView
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.Density
import java.io.File
import java.io.FileOutputStream
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.TimeZone
import kotlin.math.abs
import kotlin.math.roundToInt
import org.json.JSONArray
import org.json.JSONObject

private data class ViewportSpec(
    val logicalWidth: Int,
    val logicalHeight: Int,
    val scale: Float,
    val cropToContent: Boolean,
) {
    val pxWidth: Int get() = (logicalWidth * scale).roundToInt()
    val pxHeight: Int get() = (logicalHeight * scale).roundToInt()
}

internal object SnapshotExporter {
    private val desktopWideFixtures = setOf(
        "sign-in",
        "auth-settings",
        "account-settings",
        "chat",
        "app-shell",
        "chat-workspace",
        "data-workspace",
        "resource-workspace",
        "resource-browser-layout",
    )

    private val fullHeightDesktopFixtures = setOf(
        "sign-in",
        "auth-settings",
        "account-settings",
        "chat",
        "app-shell",
    )

    private val tallModalStates = setOf(
        "form-dialog:open",
        "account-password-dialog:open",
        "image-viewer:open",
    )

    private val extraTallModalStates = setOf(
        "date-field:open",
    )

    private val fullHeightAuthFixture = setOf("auth-layout")

    private fun viewportFor(fixtureId: String, state: SnapshotStateSpec): ViewportSpec = when {
        desktopWideFixtures.contains(fixtureId) -> ViewportSpec(1120, 720, 1.25f, cropToContent = !fullHeightDesktopFixtures.contains(fixtureId))
        extraTallModalStates.contains("$fixtureId:${state.id}") -> ViewportSpec(480, 660, 1.5f, cropToContent = false)
        tallModalStates.contains("$fixtureId:${state.id}") -> ViewportSpec(480, 560, 1.5f, cropToContent = false)
        state.fullHeight -> ViewportSpec(480, 420, 1.5f, cropToContent = false)
        fullHeightAuthFixture.contains(fixtureId) -> ViewportSpec(480, 460, 1.5f, cropToContent = false)
        else -> ViewportSpec(480, 848, 1.5f, cropToContent = true)
    }

    fun exportAll(
        activity: PreviewActivity,
        version: String,
        fixtureFilter: Set<String>?,
        themes: List<String> = listOf("light"),
    ) {
        val outputDir = File(activity.getExternalFilesDir(null), "selfui-snapshots")
        outputDir.mkdirs()

        val fixtures = PreviewFixture.entries.filter { fixtureFilter == null || fixtureFilter.contains(it.id) }
        val activeThemes = themes.filter { it == "light" || it == "dark" }.ifEmpty { listOf("light") }
        val handler = Handler(Looper.getMainLooper())
        val container = ComposeView(activity).apply {
            layoutParams = FrameLayout.LayoutParams(720, 1272)
        }
        activity.setContentView(container)

        val fragmentFixtures = JSONObject()
        var index = 0
        data class ExportTask(
            val fixture: PreviewFixture,
            val theme: String,
            val state: SnapshotStateSpec,
            val multiState: Boolean,
            val viewport: ViewportSpec,
        )
        val tasks = fixtures.flatMap { fixture ->
            val states = SnapshotStates.statesFor(fixture.id)
            val multiState = states.size > 1
            activeThemes.flatMap { theme ->
                states.map { state ->
                    ExportTask(fixture, theme, state, multiState, viewportFor(fixture.id, state))
                }
            }
        }
        lateinit var step: () -> Unit

        fun captureAndSave(task: ExportTask, attempt: Int) {
            val vp = task.viewport
            val widthSpec = View.MeasureSpec.makeMeasureSpec(vp.pxWidth, View.MeasureSpec.EXACTLY)
            val heightSpec = View.MeasureSpec.makeMeasureSpec(vp.pxHeight, View.MeasureSpec.EXACTLY)
            container.measure(widthSpec, heightSpec)
            container.layout(0, 0, vp.pxWidth, vp.pxHeight)

            val full = Bitmap.createBitmap(vp.pxWidth, vp.pxHeight, Bitmap.Config.ARGB_8888)
            val canvas = Canvas(full)
            container.draw(canvas)

            if (attempt == 0 && isUniformBitmap(full, vp.pxWidth, vp.pxHeight)) {
                full.recycle()
                handler.postDelayed({ captureAndSave(task, 1) }, 180)
                return
            }

            val croppedHeight = if (!vp.cropToContent) {
                vp.pxHeight
            } else {
                measureContentHeight(full, vp.pxWidth, vp.pxHeight)
            }
            val outputBitmap = if (croppedHeight < vp.pxHeight) {
                Bitmap.createBitmap(full, 0, 0, vp.pxWidth, croppedHeight).also { full.recycle() }
            } else {
                full
            }

            val filename = if (task.state.id == "default") {
                "${task.fixture.id}-${task.theme}.png"
            } else {
                "${task.fixture.id}--${task.state.id}-${task.theme}.png"
            }
            FileOutputStream(File(outputDir, filename)).use { stream ->
                outputBitmap.compress(Bitmap.CompressFormat.PNG, 100, stream)
            }
            outputBitmap.recycle()

            val dark = task.theme == "dark"
            val variantId = if (task.state.id == "default") {
                if (dark) "dark-default" else "default"
            } else {
                if (dark) "dark-${task.state.id}" else task.state.id
            }
            val variantLabel = if (task.state.id == "default") {
                if (task.multiState) "默认" else if (dark) "深色默认" else "浅色默认"
            } else {
                task.state.label
            }
            val list = fragmentFixtures.optJSONArray(task.fixture.id) ?: JSONArray().also {
                fragmentFixtures.put(task.fixture.id, it)
            }
            list.put(JSONObject().apply {
                put("id", variantId)
                put("label", variantLabel)
                put("theme", task.theme)
                put("src", "android/$filename")
                put("width", vp.logicalWidth)
                put("height", (croppedHeight / vp.scale).roundToInt())
            })
            handler.post { step() }
        }

        step = {
            if (index >= tasks.size) {
                val manifest = JSONObject().apply {
                    put("platform", "android")
                    put("version", version)
                    put("toolkit", "Jetpack Compose")
                    put("capturedAt", isoNow())
                    put("status", "verified")
                    put("download", JSONObject().apply {
                        put("label", "SelfUI Android Showcase")
                        put("format", "Android APK")
                        put("requirements", "Android 10+ (API 29+)")
                        put("note", "包含全部 ${PreviewFixture.entries.size} 个可交互 Jetpack Compose 原生场景与深浅主题切换")
                    })
                    put("fixtures", fragmentFixtures)
                }
                File(outputDir, "manifest-fragment.json").writeText(manifest.toString(2) + "\n")
                File(outputDir, "export-done.txt").writeText("${tasks.size}\n")
                Log.i("SelfUISnapshot", "Exported ${tasks.size} snapshots to ${outputDir.absolutePath}")
                activity.finish()
            } else {
                val task = tasks[index++]
                val vp = task.viewport
                val dark = task.theme == "dark"
                container.layoutParams = FrameLayout.LayoutParams(vp.pxWidth, vp.pxHeight)
                container.setContent {
                    CompositionLocalProvider(LocalDensity provides Density(density = vp.scale, fontScale = 1f)) {
                        androidx.compose.runtime.key(task.fixture, task.theme, task.state.id) {
                            PreviewContent(fixture = task.fixture, darkTheme = dark, stateId = task.state.id)
                        }
                    }
                }
                handler.postDelayed({ captureAndSave(task, 0) }, 200)
            }
        }

        handler.post { step() }
    }

    private fun isUniformBitmap(bitmap: Bitmap, pxWidth: Int, pxHeight: Int): Boolean {
        val bg = bitmap.getPixel(0, 0)
        val bgR = (bg shr 16) and 0xFF
        val bgG = (bg shr 8) and 0xFF
        val bgB = bg and 0xFF
        for (y in 0 until pxHeight step 8) {
            for (x in 0 until pxWidth step 8) {
                val px = bitmap.getPixel(x, y)
                val r = (px shr 16) and 0xFF
                val g = (px shr 8) and 0xFF
                val b = px and 0xFF
                if (abs(r - bgR) > 3 || abs(g - bgG) > 3 || abs(b - bgB) > 3) {
                    return false
                }
            }
        }
        return true
    }

    private fun measureContentHeight(bitmap: Bitmap, pxWidth: Int, pxHeight: Int): Int {
        val bg = bitmap.getPixel(0, 0)
        val bgR = (bg shr 16) and 0xFF
        val bgG = (bg shr 8) and 0xFF
        val bgB = bg and 0xFF
        val rowPixels = IntArray(pxWidth)
        var lastRow = 96
        for (y in pxHeight - 1 downTo 0) {
            bitmap.getPixels(rowPixels, 0, pxWidth, 0, y, pxWidth, 1)
            var hasInk = false
            for (px in rowPixels) {
                val r = (px shr 16) and 0xFF
                val g = (px shr 8) and 0xFF
                val b = px and 0xFF
                if (abs(r - bgR) > 4 || abs(g - bgG) > 4 || abs(b - bgB) > 4) {
                    hasInk = true
                    break
                }
            }
            if (hasInk) {
                lastRow = y
                break
            }
        }
        return (lastRow + 36).coerceIn(132, pxHeight)
    }

    private fun isoNow(): String {
        val fmt = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss'Z'", Locale.US)
        fmt.timeZone = TimeZone.getTimeZone("UTC")
        return fmt.format(Date())
    }
}
