package dev.selfui.preview

import android.os.Bundle
import android.view.WindowManager
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge

/** Standalone SelfUI Android Showcase app and offline snapshot exporter. */
class PreviewActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val exportSnapshots = intent.getBooleanExtra("exportSnapshots", false)
        if (exportSnapshots) {
            setShowWhenLocked(true)
            setTurnScreenOn(true)
            window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
            val version = intent.getStringExtra("snapshotVersion") ?: "1.1.45"
            val filter = intent.getStringExtra("snapshotFixtures")
                ?.split(",")
                ?.map { it.trim() }
                ?.filter { it.isNotEmpty() }
                ?.toSet()
            val themes = intent.getStringExtra("snapshotThemes")
                ?.split(",")
                ?.map { it.trim() }
                ?.filter { it.isNotEmpty() }
                ?: listOf("light", "dark")
            SnapshotExporter.exportAll(this, version, filter, themes)
            return
        }

        enableEdgeToEdge()
        val initialFixture = PreviewFixture.fromId(intent.getStringExtra("previewFixture"))
        setContent { ShowcaseScreen(initialFixture = initialFixture) }
    }
}
