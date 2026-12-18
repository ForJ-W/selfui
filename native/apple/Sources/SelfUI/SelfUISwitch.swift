import SwiftUI

public struct SelfUISwitch: View {
    @Binding private var isOn: Bool
    public let label: String
    public var description: String?
    public var error: String?
    public var size: SelfUIControlSize
    public var isEnabled: Bool

    @Environment(\.selfUITheme) private var theme

    public init(
        isOn: Binding<Bool>,
        label: String,
        description: String? = nil,
        error: String? = nil,
        size: SelfUIControlSize = .standard,
        isEnabled: Bool = true
    ) {
        _isOn = isOn
        self.label = label
        self.description = description
        self.error = error
        self.size = size
        self.isEnabled = isEnabled
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.xxs) {
            Toggle(isOn: $isOn) {
                Text(label)
                    .font(.system(size: fontSize))
                    .foregroundStyle(theme.colors.ink)
            }
            .toggleStyle(.switch)
            .tint(theme.colors.accent)
            .disabled(!isEnabled)
            .frame(minHeight: SelfUITokens.Size.touchTarget, alignment: .leading)
            .accessibilityHint(accessibilityHint)

            if let message = error ?? description {
                Text(message)
                    .font(.system(size: SelfUITokens.Typography.small))
                    .foregroundStyle(error == nil ? theme.colors.muted : theme.colors.danger)
            }
        }
    }

    private var fontSize: CGFloat {
        switch size {
        case .small: return CGFloat(SelfUITokens.Typography.small)
        case .standard: return CGFloat(SelfUITokens.Typography.ui)
        case .large: return CGFloat(SelfUITokens.Typography.large)
        }
    }

    private var accessibilityHint: String {
        [description, error].compactMap { $0 }.joined(separator: " ")
    }
}
