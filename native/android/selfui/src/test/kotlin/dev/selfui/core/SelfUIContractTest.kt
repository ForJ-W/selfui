package dev.selfui.core

import dev.selfui.core.generated.SelfUIButtonVariant
import dev.selfui.core.generated.SelfUIControlSize
import dev.selfui.core.generated.SelfUITokens
import org.junit.Assert.assertEquals
import org.junit.Test

class SelfUIContractTest {
    @Test
    fun generatedContractValuesRemainStable() {
        assertEquals("1.0.0", SelfUITokens.contractVersion)
        assertEquals(
            listOf("small", "default", "large"),
            SelfUIControlSize.entries.map { it.contractValue },
        )
        assertEquals(
            listOf("primary", "secondary", "ghost", "danger"),
            SelfUIButtonVariant.entries.map { it.contractValue },
        )
        assertEquals(44f, SelfUITokens.sizeTouchTarget.value)
    }
}
