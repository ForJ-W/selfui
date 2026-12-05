package dev.selfui.core

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import dev.selfui.core.generated.SelfUIButtonVariant

@Preview(showBackground = true, widthDp = 420)
@Composable
private fun SelfUIFoundationPreview() {
    var email by remember { mutableStateOf("notice@example.com") }
    var notifications by remember { mutableStateOf(true) }
    var region by remember { mutableStateOf<String?>("cn-east") }
    var acceptedTerms by remember { mutableStateOf(false) }
    val regions = remember {
        listOf(
            SelfUISelectOption("cn-east", "华东"),
            SelfUISelectOption("cn-north", "华北"),
        )
    }
    SelfUITheme {
        Column(
            modifier = Modifier.padding(24.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp),
        ) {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                SelfUIButton("主操作", {}, variant = SelfUIButtonVariant.PRIMARY)
                SelfUIButton("次操作", {})
            }
            SelfUIButton("危险操作", {}, variant = SelfUIButtonVariant.DANGER)
            SelfUIButton("正在保存", {}, busy = true)
            SelfUITextField(
                value = email,
                onValueChange = { email = it },
                label = "邮箱",
                description = "用于接收安全通知。",
            )
            SelfUITextField(
                value = "",
                onValueChange = {},
                label = "邮箱",
                error = "请输入有效的邮箱地址。",
            )
            SelfUISwitch(
                checked = notifications,
                onCheckedChange = { notifications = it },
                label = "启用通知",
                description = "只在安全事件发生时发送邮件。",
            )
            SelfUISelect(
                value = region,
                options = regions,
                onValueChange = { region = it },
                label = "部署区域",
                description = "决定资源所在的数据中心。",
            )
            SelfUICheckboxField(
                checked = acceptedTerms,
                onCheckedChange = { acceptedTerms = it },
                label = "接受服务条款",
                description = "继续前需要确认已阅读并接受条款。",
            )
        }
    }
}
