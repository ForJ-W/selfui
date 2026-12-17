package dev.selfui.preview

import android.graphics.Bitmap
import android.graphics.Canvas
import android.os.Handler
import android.os.Looper
import android.util.Log
import android.view.View
import android.view.ViewGroup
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

internal const val SnapshotLogicalWidth = 480
internal const val SnapshotLogicalHeight = 848
internal const val SnapshotScale = 1.5f
internal const val SnapshotWidth = 720
internal const val SnapshotHeight = 1272

internal object SnapshotExporter {
    private val fullHeightFixtures = setOf(
        "sign-in",
        "auth-settings",
        "account-settings",
        "chat",
        "app-shell",
        "auth-layout",
        "chat-workspace",
        "dialog",
        "confirm-dialog",
        "form-dialog",
        "secret-dialog",
        "account-password-dialog",
        "account-oauth-dialog",
        "chat-project-dialog",
        "scroll-area",
    )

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
            layoutParams = ViewGroup.LayoutParams(SnapshotWidth, SnapshotHeight)
        }
        activity.setContentView(container)

        val fragmentFixtures = JSONObject()
        var index = 0
        val tasks = fixtures.flatMap { fixture -> activeThemes.map { theme -> fixture to theme } }
        lateinit var step: () -> Unit

        fun captureAndSave(fixture: PreviewFixture, theme: String, attempt: Int) {
            val widthSpec = View.MeasureSpec.makeMeasureSpec(SnapshotWidth, View.MeasureSpec.EXACTLY)
            val heightSpec = View.MeasureSpec.makeMeasureSpec(SnapshotHeight, View.MeasureSpec.EXACTLY)
            container.measure(widthSpec, heightSpec)
            container.layout(0, 0, SnapshotWidth, SnapshotHeight)

            val full = Bitmap.createBitmap(SnapshotWidth, SnapshotHeight, Bitmap.Config.ARGB_8888)
            val canvas = Canvas(full)
            container.draw(canvas)

            if (attempt == 0 && isUniformBitmap(full)) {
                full.recycle()
                handler.postDelayed({ captureAndSave(fixture, theme, 1) }, 180)
                return
            }

            val croppedHeight = if (fullHeightFixtures.contains(fixture.id)) {
                SnapshotHeight
            } else {
                measureContentHeight(full)
            }
            val outputBitmap = if (croppedHeight < SnapshotHeight) {
                Bitmap.createBitmap(full, 0, 0, SnapshotWidth, croppedHeight).also { full.recycle() }
            } else {
                full
            }

            val filename = "${fixture.id}-$theme.png"
            FileOutputStream(File(outputDir, filename)).use { stream ->
                outputBitmap.compress(Bitmap.CompressFormat.PNG, 100, stream)
            }
            outputBitmap.recycle()

            val dark = theme == "dark"
            val list = fragmentFixtures.optJSONArray(fixture.id) ?: JSONArray().also {
                fragmentFixtures.put(fixture.id, it)
            }
            list.put(JSONObject().apply {
                put("id", if (dark) "dark-default" else "default")
                put("label", if (dark) "深色默认" else "浅色默认")
                put("theme", theme)
                put("src", "android/$filename")
                put("width", SnapshotLogicalWidth)
                put("height", (croppedHeight / SnapshotScale).roundToInt())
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
                val (fixture, theme) = tasks[index++]
                val dark = theme == "dark"
                container.setContent {
                    CompositionLocalProvider(LocalDensity provides Density(density = SnapshotScale, fontScale = 1f)) {
                        PreviewContent(fixture = fixture, darkTheme = dark)
                    }
                }
                handler.postDelayed({ captureAndSave(fixture, theme, 0) }, 120)
            }
        }

        handler.post { step() }
    }

    private fun isUniformBitmap(bitmap: Bitmap): Boolean {
        val bg = bitmap.getPixel(0, 0)
        val bgR = (bg shr 16) and 0xFF
        val bgG = (bg shr 8) and 0xFF
        val bgB = bg and 0xFF
        for (y in 0 until SnapshotHeight step 8) {
            for (x in 0 until SnapshotWidth step 8) {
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

    private fun measureContentHeight(bitmap: Bitmap): Int {
        val bg = bitmap.getPixel(0, 0)
        val bgR = (bg shr 16) and 0xFF
        val bgG = (bg shr 8) and 0xFF
        val bgB = bg and 0xFF
        val rowPixels = IntArray(SnapshotWidth)
        var lastRow = 120
        for (y in SnapshotHeight - 1 downTo 0) {
            bitmap.getPixels(rowPixels, 0, SnapshotWidth, 0, y, SnapshotWidth, 1)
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
        return (lastRow + 42).coerceIn(160, SnapshotHeight)
    }

    private fun isoNow(): String {
        val fmt = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss'Z'", Locale.US)
        fmt.timeZone = TimeZone.getTimeZone("UTC")
        return fmt.format(Date())
    }
}
