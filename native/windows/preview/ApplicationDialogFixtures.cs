using Microsoft.UI.Xaml.Controls;
using SelfUI.WinUI.Generated;

namespace SelfUI.WinUI.Preview;

internal sealed partial class PreviewScene
{
    private void EndDialogInput()
    {
        editor = null;
        ClearPopupPointer();
    }

    private void ApplicationDialogFixture(StackPanel panel)
    {
        var status = Text("");
        switch (fixture)
        {
            case "form-dialog":
                var form = new SelfUIFormDialog { Title = "创建示例资源", Description = "提交只修改实验台内存状态。", SubmitText = "创建资源" };
                form.Fields.Add(new("name", "名称", Required: true, Placeholder: "演示工作区"));
                form.Fields.Add(new("strategy", "策略", Kind: SelfUIFormFieldKind.Select, Value: "balanced", Options: [
                    new("balanced", "均衡"), new("fast", "快速"), new("archived", "已归档") { Disabled = true },
                ]));
                form.Fields.Add(new("replicas", "副本数", Kind: SelfUIFormFieldKind.Number, Value: "2", Minimum: 1, Maximum: 10));
                form.Fields.Add(new("confirm", "确认创建", Kind: SelfUIFormFieldKind.Checkbox, Required: true));
                panel.Children.Add(form);
                if (stateId == "open") pendingStateAction = async () => { popupAnchor = null; _ = form.ShowAsync(); await Task.Delay(260); };
                panel.Children.Add(Button("打开结构化表单", async () => {
                    var accepted = await form.ShowAsync();
                    EndDialogInput();
                    var result = form.SubmittedValues;
                    status.Text = accepted && result is not null
                        ? string.IsNullOrWhiteSpace(result["name"]) ? "名称为空，未保存。" :
                            $"已创建 {result["name"]}"
                        : "已取消，未保存任何更改。";
                }, SelfUIButtonVariant.Primary));
                status.Text = "包含必填、选择、数值和确认字段。";
                break;
            case "secret-dialog":
                var secret = new SelfUISecretDialog { Title = "新访问密钥", Description = "此密钥仅展示一次，请妥善保存。", Value = "DEMO_ONLY_7J5H3K2M9Q" };
                panel.Children.Add(secret);
                if (stateId == "open") pendingStateAction = async () => { popupAnchor = null; _ = secret.ShowAsync(); await Task.Delay(260); };
                panel.Children.Add(Button("显示一次性密钥", async () => {
                    var accepted = await secret.ShowAsync();
                    EndDialogInput();
                    status.Text = accepted ? "一次性值已从页面移除" : "已关闭";
                }, SelfUIButtonVariant.Primary));
                break;
            case "account-password-dialog":
                var password = new SelfUIAccountPasswordDialog();
                panel.Children.Add(password);
                if (stateId == "open") pendingStateAction = async () => { popupAnchor = null; _ = password.ShowAsync(); await Task.Delay(260); };
                password.Submitted += (_, values) => status.Text = values.NewPassword.Length >= 8
                    ? "示例密码已更新" : "密码至少需要 8 位字符";
                panel.Children.Add(Button("打开修改密码", async () => {
                    if (!await password.ShowAsync()) status.Text = "";
                    EndDialogInput();
                }, SelfUIButtonVariant.Primary));
                break;
            case "account-oauth-dialog":
                var oauth = new SelfUIAccountOAuthDialog { Provider = "Enterprise OIDC" };
                panel.Children.Add(oauth);
                if (stateId == "open") pendingStateAction = async () => { popupAnchor = null; _ = oauth.ShowAsync(); await Task.Delay(260); };
                panel.Children.Add(Button("打开绑定 OAuth", async () => {
                    status.Text = await oauth.ShowAsync() ? "示例绑定完成" : "";
                    EndDialogInput();
                }, SelfUIButtonVariant.Primary));
                break;
        }
        panel.Children.Add(status);
    }
}
