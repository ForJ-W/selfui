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
                var form = new SelfUIFormDialog { Title = "编辑项目", Description = "修改仅保留在本次预览。" };
                form.Fields.Add(new("title", "项目名称", Required: true, Placeholder: "演示工作区"));
                form.Fields.Add(new("team", "团队", Kind: SelfUIFormFieldKind.Select, Value: "design", Options: [
                    new("design", "设计"), new("build", "研发"), new("archived", "已归档") { Disabled = true },
                ]));
                form.Fields.Add(new("notes", "备注", Kind: SelfUIFormFieldKind.Textarea, Value: "本地演示"));
                form.Fields.Add(new("notify", "通知成员", Kind: SelfUIFormFieldKind.Checkbox));
                panel.Children.Add(form);
                if (stateId == "open") pendingStateAction = async () => { popupAnchor = null; _ = form.ShowAsync(); await Task.Delay(260); };
                panel.Children.Add(Button("编辑示例项目", async () => {
                    var accepted = await form.ShowAsync();
                    EndDialogInput();
                    var result = form.SubmittedValues;
                    status.Text = accepted && result is not null
                        ? string.IsNullOrWhiteSpace(result["title"]) ? "项目名称为空，未保存。" :
                            $"已保存示例：{result["title"]} · {result["notes"]} · 团队 {result["team"]} · 通知{(result["notify"] == "true" ? "开启" : "关闭")}"
                        : "已取消，未保存任何更改。";
                }));
                break;
            case "secret-dialog":
                var secret = new SelfUISecretDialog { Title = "演示密钥", Description = "请使用任意演示文本，不要填写真正的密钥。" };
                panel.Children.Add(secret);
                if (stateId == "open") pendingStateAction = async () => { popupAnchor = null; _ = secret.ShowAsync(); await Task.Delay(260); };
                panel.Children.Add(Button("输入演示密钥", async () => {
                    var accepted = await secret.ShowAsync();
                    EndDialogInput();
                    status.Text = accepted && !string.IsNullOrWhiteSpace(secret.SubmittedValue)
                        ? "已接收演示密钥，未回显。" : "已关闭，未提交。";
                }));
                break;
            case "account-password-dialog":
                var password = new SelfUIAccountPasswordDialog();
                panel.Children.Add(Text("这是本地演示，请勿输入真实密码。"));
                panel.Children.Add(password);
                if (stateId == "open") pendingStateAction = async () => { popupAnchor = null; _ = password.ShowAsync(); await Task.Delay(260); };
                password.Submitted += (_, values) => status.Text = values.NewPassword.Length >= 8
                    ? "本地密码流程完成，未修改账户。" : "演示新密码至少需要 8 个字符。";
                panel.Children.Add(Button("更改演示密码", async () => {
                    if (!await password.ShowAsync()) status.Text = "已关闭，未提交。";
                    EndDialogInput();
                }));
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
