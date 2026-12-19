package dev.selfui.preview

import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import dev.selfui.core.SelfUIAccountOAuthDialog
import dev.selfui.core.SelfUIAccountPasswordDialog
import dev.selfui.core.generated.SelfUIButtonVariant
import dev.selfui.core.SelfUIButton
import dev.selfui.core.SelfUIFormDialog
import dev.selfui.core.SelfUIFormField
import dev.selfui.core.SelfUIFormFieldKind
import dev.selfui.core.SelfUISelectOption
import dev.selfui.core.SelfUISecretDialog

private val projectFields = listOf(
    SelfUIFormField("name", "名称", required = true),
    SelfUIFormField("strategy", "策略", kind = SelfUIFormFieldKind.SELECT, value = "balanced", options = listOf(
        SelfUISelectOption("balanced", "均衡"), SelfUISelectOption("fast", "快速"),
    )),
    SelfUIFormField("replicas", "副本数", kind = SelfUIFormFieldKind.NUMBER, value = "2", minimum = 1.0, maximum = 10.0),
    SelfUIFormField("confirm", "确认创建", kind = SelfUIFormFieldKind.CHECKBOX, required = true),
)

@Composable
internal fun ApplicationDialogFixture(fixture: PreviewFixture, stateId: String = "default") {
    var open by remember(fixture, stateId) { mutableStateOf(stateId == "open") }
    var status by remember { mutableStateOf("") }
    var passwordError by remember { mutableStateOf<String?>(null) }
    fun close(next: Boolean) {
        open = next
        if (!next) status = ""
    }
    when (fixture) {
        PreviewFixture.FormDialog -> {
            SelfUIButton("打开结构化表单", { open = true }, variant = SelfUIButtonVariant.PRIMARY)
            Text("包含必填、选择、数值和确认字段。")
            SelfUIFormDialog(open, ::close, "创建示例资源", projectFields, onSubmit = { values ->
                open = false
                status = "已创建 ${values["name"]}"
            }, description = "提交只修改实验台内存状态。")
        }
        PreviewFixture.SecretDialog -> {
            SelfUIButton("显示一次性密钥", { open = true }, variant = SelfUIButtonVariant.PRIMARY)
            SelfUISecretDialog(
                open = open,
                onOpenChange = ::close,
                title = "新访问密钥",
                label = "一次性密钥",
                onSubmit = {
                    open = false
                    status = "一次性值已从页面移除"
                },
                description = "此密钥仅展示一次，请妥善保存。",
                secretValue = "DEMO_ONLY_7J5H3K2M9Q",
            )
        }
        PreviewFixture.AccountPasswordDialog -> {
            SelfUIButton("打开修改密码", { open = true; passwordError = null }, variant = SelfUIButtonVariant.PRIMARY)
            SelfUIAccountPasswordDialog(open, ::close, onSubmit = { _, next ->
                if (next.length < 8) passwordError = "密码至少需要 8 位字符"
                else { open = false; status = "示例密码已更新" }
            }, error = passwordError)
        }
        PreviewFixture.AccountOAuthDialog -> {
            SelfUIButton("打开绑定 OAuth", { open = true }, variant = SelfUIButtonVariant.PRIMARY)
            SelfUIAccountOAuthDialog(open, ::close, "Enterprise OIDC", onContinue = {
                open = false
                status = "示例绑定完成"
            })
        }
        else -> error("Not an application dialog fixture: $fixture")
    }
    if (status.isNotEmpty()) Text(status)
}
