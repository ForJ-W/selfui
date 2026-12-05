import SwiftUI

private struct SelfUIFoundationPreview: View {
    @State private var email = "notice@example.com"
    @State private var notifications = true

    var body: some View {
        SelfUIThemeProvider {
            ScrollView {
                VStack(alignment: .leading, spacing: SelfUITokens.Spacing.lg) {
                    HStack {
                        SelfUIButton("主操作", variant: .primary) {}
                        SelfUIButton("次操作") {}
                    }
                    SelfUIButton("危险操作", variant: .danger) {}
                    SelfUIButton("正在保存", isBusy: true) {}
                    SelfUITextField(
                        text: $email,
                        label: "邮箱",
                        description: "用于接收安全通知。"
                    )
                    SelfUITextField(
                        text: .constant(""),
                        label: "邮箱",
                        error: "请输入有效的邮箱地址。"
                    )
                    SelfUISwitch(
                        isOn: $notifications,
                        label: "启用通知",
                        description: "只在安全事件发生时发送邮件。"
                    )
                }
                .padding(SelfUITokens.Spacing.xl)
            }
            .background(SelfUITokens.Colors.canvas)
        }
    }
}

struct SelfUIPreviews: PreviewProvider {
    static var previews: some View {
        SelfUIFoundationPreview()
            .frame(minWidth: 360, minHeight: 640)
    }
}
