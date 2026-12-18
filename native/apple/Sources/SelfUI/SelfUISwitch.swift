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
                    .foregroundStyle(isEnabled ? theme.colors.ink : theme.colors.muted)
            }
            .toggleStyle(SelfUISwitchToggleStyle(theme: theme, isEnabled: isEnabled))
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

private struct SelfUISwitchToggleStyle: ToggleStyle {
    let theme: SelfUITheme
    let isEnabled: Bool

    func makeBody(configuration: Configuration) -> some View {
        Button {
            configuration.isOn.toggle()
        } label: {
            HStack(spacing: SelfUITokens.Spacing.md) {
                ZStack(alignment: configuration.isOn ? .trailing : .leading) {
                    Capsule()
                        .fill(trackFill(isOn: configuration.isOn))
                        .overlay {
                            Capsule().stroke(trackStroke(isOn: configuration.isOn), lineWidth: SelfUITokens.Border.width)
                        }
                        .frame(width: 40, height: 22)
                    Circle()
                        .fill(knobFill(isOn: configuration.isOn))
                        .frame(width: 16, height: 16)
                        .padding(.horizontal, 3)
                }
                configuration.label
            }
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .opacity(isEnabled ? 1 : 0.65)
        .accessibilityAddTraits(.isButton)
        .accessibilityValue(configuration.isOn ? "已开启" : "已关闭")
    }

    private func trackFill(isOn: Bool) -> Color {
        if !isEnabled {
            return isOn ? theme.colors.accentSoft : theme.colors.surfaceSoft
        }
        return isOn ? theme.colors.accent : theme.colors.surface
    }

    private func trackStroke(isOn: Bool) -> Color {
        if !isEnabled {
            return theme.colors.lineStrong
        }
        return isOn ? theme.colors.accent : theme.colors.lineStrong
    }

    private func knobFill(isOn: Bool) -> Color {
        if !isEnabled {
            return isOn ? theme.colors.surface : theme.colors.muted
        }
        return isOn ? theme.colors.onAccent : theme.colors.muted
    }
}
