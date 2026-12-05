package dev.selfui.preview

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.material3.Text
import androidx.compose.ui.Modifier

/** Local-only fixture host; the lab never controls the emulator's shared display. */
class PreviewActivity : ComponentActivity() {
    private var livePreview: LivePreviewHost? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val token = intent.getStringExtra("previewToken")
        val fixture = PreviewFixture.fromId(intent.getStringExtra("previewFixture"))
        if (token != null && token.matches(Regex("[0-9a-f]{64}")) && fixture != null) {
            setContent { Text("Local SelfUI preview host") }
            livePreview = LivePreviewHost(this, fixture, token).also { it.start() }
        } else {
            enableEdgeToEdge()
            setContent { PreviewContent(PreviewFixture.Button, Modifier.safeDrawingPadding()) }
        }
    }

    override fun onDestroy() {
        livePreview?.close()
        super.onDestroy()
    }
}
