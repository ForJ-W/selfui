import SwiftUI

/// Both the grid and the sheet use the same field kind, binding and accessibility label.
struct SelfUIFormEditor: View {
    let field: SelfUIFormField
    @Binding var values: [String: String]
    var error: String? = nil
    var busy = false
    var onSubmit: (@MainActor () -> Void)? = nil
    @Environment(\.selfUITracksPreviewControls) private var confinesPreview
    @Environment(\.selfUITheme) private var theme

    private var enabled: Bool { !busy && !field.isDisabled }
    private var label: String { field.isRequired ? "\(field.label) *" : field.label }
    private var value: Binding<String> {
        Binding(get: { field.resolvedValue(values[field.name]) }, set: { if enabled { values[field.name] = $0 } })
    }

    var body: some View {
        Group {
            switch field.kind {
            case .select:
                SelfUISelect(label: label, options: field.options, selection: Binding(
                    get: { value.wrappedValue.isEmpty ? nil : value.wrappedValue }, set: { value.wrappedValue = $0 ?? "" }
                ), placeholder: field.placeholder ?? "请选择", description: field.hint, error: error, isEnabled: enabled)
            case .checkbox:
                let checked = Binding(get: { value.wrappedValue == "true" }, set: { value.wrappedValue = $0 ? "true" : "false" })
                SelfUICheckboxField(isOn: checked, label: label, description: field.hint, error: error, isEnabled: enabled)
                    .selfUIPreviewAction("form:\(field.name)", enabled: enabled) { checked.wrappedValue.toggle() }
            case .textarea:
                SelfUIField(label: field.label, hint: field.hint, error: error, isRequired: field.isRequired) {
                    TextEditor(text: value)
                        .scrollContentBackground(.hidden)
                        .font(.system(size: SelfUITokens.Typography.ui))
                        .foregroundStyle(enabled ? theme.colors.ink : theme.colors.muted)
                        .padding(SelfUITokens.Spacing.sm)
                        .frame(minHeight: 80, maxHeight: confinesPreview ? 100 : nil)
                        .background(
                            RoundedRectangle(cornerRadius: SelfUITokens.Radius.control)
                                .fill(enabled ? theme.colors.surface : theme.colors.surfaceSoft)
                        )
                        .overlay {
                            RoundedRectangle(cornerRadius: SelfUITokens.Radius.control)
                                .stroke(error == nil ? theme.colors.lineStrong : theme.colors.danger, lineWidth: SelfUITokens.Border.width)
                        }
                        .accessibilityLabel(label)
                        .selfUIPreviewEditor("form:\(field.name)", text: enabled ? value : nil, allowsLineBreak: true)
                }
            case .password, .number, .url, .text:
                SelfUITextField(text: value, label: field.label, placeholder: field.placeholder,
                                description: field.hint, error: error, isEnabled: enabled,
                                isRequired: field.isRequired, isSecure: field.kind == .password)
                    #if os(iOS)
                    .keyboardType(field.kind == .number ? .numbersAndPunctuation : field.kind == .url ? .URL : .default)
                    #endif
                    .selfUIPreviewEditor("form:\(field.name)", text: enabled ? value : nil, submit: onSubmit)
            }
        }
        .disabled(!enabled)
    }
}
