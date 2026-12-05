package dev.selfui.core

import androidx.activity.ComponentActivity
import androidx.compose.foundation.layout.width
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.compose.runtime.*
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import org.junit.Assert.*
import org.junit.Rule
import org.junit.Test

class NativeInteractionTest {
    @get:Rule val ui = createAndroidComposeRule<ComponentActivity>()

    @Test fun rejectedFormKeepsDraftAndUsesNativeSecureAndChoiceControls() {
        val fields = listOf(
            SelfUIFormField("key", "演示密码", SelfUIFormFieldKind.PASSWORD, required = true),
            SelfUIFormField("team", "团队", SelfUIFormFieldKind.SELECT, required = true, options = listOf(
                SelfUISelectOption("build", "研发"), SelfUISelectOption("retired", "已归档", disabled = true))),
            SelfUIFormField("confirm", "确认", SelfUIFormFieldKind.CHECKBOX, required = true),
        )
        var result: Map<String, String>? = null
        ui.setContent {
            var open by remember { mutableStateOf(true) }
            SelfUIButton("重开", { open = true })
            SelfUIFormDialog(open, { open = it }, "原生表单", fields, { result = it; open = false })
        }
        ui.onNodeWithText("保存").performClick()
        ui.onNodeWithText("请先确认此项").assertExists()
        val secure = ui.onNode(SemanticsMatcher.keyIsDefined(SemanticsProperties.Password) and hasSetTextAction())
        secure.performTextInput(" demo ")
        ui.onNodeWithText("团队 *").performClick()
        ui.onNodeWithText("已归档").assertIsNotEnabled()
        ui.onNodeWithText("研发").performClick()
        ui.onNodeWithText("确认 *").performClick()
        ui.onNodeWithText("保存").performClick()
        ui.runOnIdle { assertEquals(mapOf("key" to " demo ", "team" to "build", "confirm" to "true"), result) }
        ui.onNodeWithText("重开").performClick()
        secure.assertTextContains("", substring = false)
        ui.onNodeWithText("取消").performClick()
        ui.onNodeWithText("原生表单").assertDoesNotExist()
    }

    @Test fun contextActionsNeverDiscardTheComposerDraft() {
        ui.setContent {
            var draft by remember { mutableStateOf("保留草稿") }
            var plan by remember { mutableStateOf(true) }
            var references by remember { mutableStateOf(listOf(SelfUIChatComposerReference("n", "清单"))) }
            SelfUIChatComposer(draft, { draft = it }, {}, references = references,
                onRemoveReference = { id -> references = references.filterNot { it.id == id } },
                tools = { SelfUIChatComposerPlanButton(plan, { plan = it }) })
        }
        ui.onNodeWithContentDescription("移除引用 清单").performClick()
        ui.onNodeWithText("清单").assertDoesNotExist()
        ui.onNodeWithContentDescription("关闭计划模式").performClick()
        ui.onNodeWithContentDescription("关闭计划模式").assertDoesNotExist()
        ui.onNodeWithText("保留草稿").assertExists()
    }

    @Test fun identicalToastRestartsItsTimeout() {
        val state = SelfUIToastState()
        ui.mainClock.autoAdvance = false
        ui.setContent { SelfUIToastProvider(state = state) { androidx.compose.material3.Text("宿主") } }
        ui.runOnIdle { state.show("保存成功") }; ui.mainClock.advanceTimeBy(32)
        ui.onNodeWithText("保存成功").assertExists()
        ui.mainClock.advanceTimeBy(3000)
        ui.runOnIdle { state.show("保存成功") }; ui.mainClock.advanceTimeBy(1600)
        ui.onNodeWithText("保存成功").assertExists()
        ui.mainClock.advanceTimeBy(2400)
        ui.onNodeWithText("保存成功").assertDoesNotExist()
    }

    @Test fun tableCaptionsStayOutsideOneSharedHorizontalScroller() {
        ui.setContent {
            SelfUITable(listOf(SelfUITableColumn("a", "名称"), SelfUITableColumn("b", "状态")),
                listOf(SelfUITableRow(mapOf("a" to "Alpha", "b" to "通过"))), Modifier.width(140.dp), caption = "验收记录")
        }
        val scroller = SemanticsMatcher.keyIsDefined(SemanticsProperties.HorizontalScrollAxisRange)
        ui.onAllNodes(scroller).assertCountEquals(1)
        ui.onNodeWithText("验收记录").assert(hasAnyAncestor(scroller).not())
        ui.onNodeWithText("名称").assert(hasAnyAncestor(scroller))
        ui.onNodeWithText("通过").assert(hasAnyAncestor(scroller))
    }
}
