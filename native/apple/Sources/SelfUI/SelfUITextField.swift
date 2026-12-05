import SwiftUI

public struct SelfUITextField: View {
    @Binding private var text: String
    public let label: String
    public var placeholder: String?
    public var description: String?
    public var error: String?
    public var size: SelfUIControlSize
    public var isEnabled: Bool
    public var isReadOnly: Bool
    public var isRequired: Bool
    public var isSecure: Bool

    @Environment(\.selfUITheme) private var theme
    @FocusState private var isFocused: Bool

    public init(
        text: Binding<String>,
        label: String,
        placeholder: String? = nil,
        description: String? = nil,
        error: String? = nil,
        size: SelfUIControlSize = .standard,
        isEnabled: Bool = true,
        isReadOnly: Bool = false,
        isRequired: Bool = false,
        isSecure: Bool = false
    ) {
        _text = text
        self.label = label
        self.placeholder = placeholder
        self.description = description
        self.error = error
        self.size = size
        self.isEnabled = isEnabled
        self.isReadOnly = isReadOnly
        self.isRequired = isRequired
        self.isSecure = isSecure
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.xs + 3) {
            Text(isRequired ? "\(label) *" : label)
                .font(.system(size: SelfUITokens.Typography.label, weight: .medium))
                .foregroundStyle(isEnabled ? theme.colors.ink : theme.colors.muted)

            Group {
                if isReadOnly {
                    Text(readOnlyText)
                        .textSelection(.enabled)
                } else if isSecure {
                    SecureField(placeholder ?? "", text: $text)
                } else {
                    TextField(placeholder ?? "", text: $text)
                }
            }
            .textFieldStyle(.plain)
            .font(.system(size: fontSize))
            .foregroundStyle(isEnabled ? theme.colors.ink : theme.colors.muted)
            .padding(.horizontal, SelfUITokens.Spacing.md)
            .frame(maxWidth: .infinity, minHeight: controlHeight, alignment: .leading)
            .background(
                RoundedRectangle(cornerRadius: SelfUITokens.Radius.control)
                    .fill(isEnabled && !isReadOnly ? theme.colors.surface : theme.colors.surfaceSoft)
            )
            .overlay {
                RoundedRectangle(cornerRadius: SelfUITokens.Radius.control)
                    .stroke(borderColor, lineWidth: isFocused ? SelfUITokens.Border.focusWidth : SelfUITokens.Border.width)
            }
            .focused($isFocused)
            .disabled(!isEnabled)
            .accessibilityLabel(isRequired ? "\(label)，必填" : label)
            .accessibilityHint(accessibilityHint)

            if let message = error ?? description {
                Text(message)
                    .font(.system(size: SelfUITokens.Typography.small))
                    .foregroundStyle(error == nil ? theme.colors.muted : theme.colors.danger)
            }
        }
        .onChange(of: error) { if let message = $0 { selfUIAnnounce(message, isError: true) } }
    }

    private var controlHeight: CGFloat {
        switch size {
        case .small: return SelfUITokens.Size.controlSmall
        case .standard: return SelfUITokens.Size.controlDefault
        case .large: return SelfUITokens.Size.controlLarge
        }
    }

    private var fontSize: CGFloat {
        switch size {
        case .small: return CGFloat(SelfUITokens.Typography.small)
        case .standard: return CGFloat(SelfUITokens.Typography.ui)
        case .large: return CGFloat(SelfUITokens.Typography.large)
        }
    }

    private var borderColor: Color {
        if error != nil { return theme.colors.danger }
        if !isReadOnly && isFocused { return theme.colors.accent }
        return theme.colors.lineStrong
    }

    private var readOnlyText: String {
        if text.isEmpty { return placeholder ?? "" }
        if isSecure { return String(repeating: "•", count: text.count) }
        return text
    }

    private var accessibilityHint: String {
        let details = [description, error].compactMap { $0 }
        return (isReadOnly ? ["只读"] + details : details).joined(separator: " ")
    }
}
