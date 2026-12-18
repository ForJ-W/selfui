package dev.selfui.preview

import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import dev.selfui.core.SelfUIAccountOAuthDialog
import dev.selfui.core.SelfUIAccountPasswordDialog
import dev.selfui.core.SelfUIButton
import dev.selfui.core.SelfUIFormDialog
import dev.selfui.core.SelfUIFormField
import dev.selfui.core.SelfUIFormFieldKind
import dev.selfui.core.SelfUISelectOption
import dev.selfui.core.SelfUISecretDialog

private val projectFields = listOf(
    SelfUIFormField("title", "项目名称", required = true, placeholder = "演示工作区"),
    SelfUIFormField("team", "团队", kind = SelfUIFormFieldKind.SELECT, value = "design", options = listOf(
        SelfUISelectOption("design", "设计"), SelfUISelectOption("build", "研发"), SelfUISelectOption("archived", "已归档", disabled = true),
    )),
    SelfUIFormField("notes", "备注", kind = SelfUIFormFieldKind.TEXTAREA, value = "本地演示"),
    SelfUIFormField("notify", "通知成员", kind = SelfUIFormFieldKind.CHECKBOX),
)

@Composable
internal fun ApplicationDialogFixture(fixture: PreviewFixture, stateId: String = "default") {
    var open by remember(fixture, stateId) { mutableStateOf(stateId == "open") }
    var status by remember { mutableStateOf("") }
    var passwordError by remember { mutableStateOf<String?>(null) }
    fun close(next: Boolean) {
        open = next
        if (!next) status = "已取消，未保存任何更改。"
    }
    when (fixture) {
        PreviewFixture.FormDialog -> {
            SelfUIButton("打开结构化表单", { open = true })
            SelfUIFormDialog(open, ::close, "编辑项目", projectFields, onSubmit = { values ->
                open = false
                status = "已保存示例：${values["title"]} · ${values["notes"]} · 团队 ${values["team"]} · 通知${if (values["notify"] == "true") "开启" else "关闭"}"
            }, description = "修改仅保留在本次预览。")
        }
        PreviewFixture.SecretDialog -> {
            SelfUIButton("显示一次性密钥", { open = true })
            SelfUISecretDialog(
                open = open,
                onOpenChange = ::close,
                title = "新访问密钥",
                label = "一次性密钥",
                onSubmit = { value ->
                    open = false
                    status = "已接收 ${value.length} 个字符，未保存或回显密钥。"
                },
                description = "此密钥仅展示一次，请妥善保存。",
                secretValue = "sk_demo_9f8a_selfui_2M9Q",
            )
        }
        PreviewFixture.AccountPasswordDialog -> {
            Text("这是本地演示，请勿输入真实密码。")
            SelfUIButton("更改演示密码", { open = true; passwordError = null })
            SelfUIAccountPasswordDialog(open, ::close, onSubmit = { _, next ->
                if (next.length < 8) passwordError = "演示新密码至少需要 8 个字符。"
                else { open = false; status = "本地密码流程完成，未修改账户。" }
            }, error = passwordError)
        }
        PreviewFixture.AccountOAuthDialog -> {
            Text("不会打开浏览器，也不会请求授权。")
            SelfUIButton("关联演示账号", { open = true })
            SelfUIAccountOAuthDialog(open, ::close, "示例身份源", onContinue = {
                open = false
                status = "本地关联流程完成，未发起 OAuth 请求。"
            })
        }
        else -> error("Not an application dialog fixture: $fixture")
    }
    if (status.isNotEmpty()) Text(status)
}
