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
                            $"已创建 {result["name"]} · 策略 {result["strategy"]} · 副本 {result["replicas"]}"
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
                panel.Children.Add(Text("这是本地演示，请勿输入真实密码。"));
                panel.Children.Add(password);
                if (stateId == "open") pendingStateAction = async () => { popupAnchor = null; _ = password.ShowAsync(); await Task.Delay(260); };
                password.Submitted += (_, values) => status.Text = values.NewPassword.Length >= 8
                    ? "本地密码流程完成，未修改账户。" : "演示新密码至少需要 8 个字符。";
                panel.Children.Add(Button("修改密码", async () => {
                    if (!await password.ShowAsync()) status.Text = "已关闭，未提交。";
                    EndDialogInput();
                }, SelfUIButtonVariant.Primary));
                break;
            case "account-oauth-dialog":
                var oauth = new SelfUIAccountOAuthDialog { Provider = "示例身份源" };
                panel.Children.Add(Text("不会打开浏览器，也不会请求授权。"));
                panel.Children.Add(oauth);
                if (stateId == "open") pendingStateAction = async () => { popupAnchor = null; _ = oauth.ShowAsync(); await Task.Delay(260); };
                panel.Children.Add(Button("关联演示账号", async () => {
                    status.Text = await oauth.ShowAsync() ? "本地关联流程完成，未发起 OAuth 请求。" : "已取消，未保存任何更改。";
                    EndDialogInput();
                }, SelfUIButtonVariant.Primary));
                break;
        }
        panel.Children.Add(status);
    }
}
