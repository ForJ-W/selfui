import SwiftUI

public struct SelfUIButton: View {
    public let title: String
    public var variant: SelfUIButtonVariant
    public var size: SelfUIControlSize
    public var isBusy: Bool
    public var isEnabled: Bool
    public var busyLabel: String
    public let action: () -> Void

    @Environment(\.selfUITheme) private var theme
    @State private var isHovering = false

    public init(
        _ title: String,
        variant: SelfUIButtonVariant = .secondary,
        size: SelfUIControlSize = .standard,
        isBusy: Bool = false,
        isEnabled: Bool = true,
        busyLabel: String = "正在加载",
        action: @escaping () -> Void
    ) {
        self.title = title
        self.variant = variant
        self.size = size
        self.isBusy = isBusy
        self.isEnabled = isEnabled
        self.busyLabel = busyLabel
        self.action = action
    }

    public var body: some View {
        Button(action: action) {
            HStack(spacing: SelfUITokens.Spacing.sm) {
                if isBusy {
                    ProgressView()
                        .controlSize(.small)
                        .accessibilityHidden(true)
                }
                Text(title)
                    .font(.system(size: metrics.fontSize, weight: .medium))
                    .lineLimit(1)
            }
        }
        .buttonStyle(
            SelfUIButtonStyle(
                variant: variant,
                metrics: metrics,
                isHovering: isHovering,
                theme: theme
            )
        )
        .disabled(!isEnabled || isBusy)
        .onHover { isHovering = $0 }
        .accessibilityValue(isBusy ? busyLabel : "")
        .accessibilityAddTraits(.isButton)
    }

    private var metrics: SelfUIButtonMetrics {
        switch size {
        case .small:
            return SelfUIButtonMetrics(
                minHeight: SelfUITokens.Size.controlSmall,
                horizontalPadding: 10,
                verticalPadding: 5,
                fontSize: CGFloat(SelfUITokens.Typography.small)
            )
        case .standard:
            return SelfUIButtonMetrics(
                minHeight: SelfUITokens.Size.controlDefault,
                horizontalPadding: 14,
                verticalPadding: 9,
                fontSize: CGFloat(SelfUITokens.Typography.ui)
            )
        case .large:
            return SelfUIButtonMetrics(
                minHeight: SelfUITokens.Size.controlLarge,
                horizontalPadding: 18,
                verticalPadding: 11,
                fontSize: CGFloat(SelfUITokens.Typography.large)
            )
        }
    }
}

private struct SelfUIButtonMetrics {
    let minHeight: CGFloat
    let horizontalPadding: CGFloat
    let verticalPadding: CGFloat
    let fontSize: CGFloat
}

private struct SelfUIButtonStyle: ButtonStyle {
    let variant: SelfUIButtonVariant
    let metrics: SelfUIButtonMetrics
    let isHovering: Bool
    let theme: SelfUITheme

    @Environment(\.isEnabled) private var isEnabled

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .foregroundStyle(foregroundColor)
            .padding(.horizontal, metrics.horizontalPadding)
            .padding(.vertical, metrics.verticalPadding)
            .frame(minHeight: metrics.minHeight)
            .background(
                RoundedRectangle(cornerRadius: SelfUITokens.Radius.control)
                    .fill(backgroundColor(pressed: configuration.isPressed))
            )
            .overlay {
                RoundedRectangle(cornerRadius: SelfUITokens.Radius.control)
                    .stroke(borderColor, lineWidth: SelfUITokens.Border.width)
            }
            .contentShape(RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
            .opacity(isEnabled ? 1 : 0.5)
    }

    private var foregroundColor: Color {
        switch variant {
        case .primary: return theme.colors.onAccent
        case .secondary: return theme.colors.ink
        case .ghost: return isHovering ? theme.colors.ink : theme.colors.muted
        case .danger: return theme.colors.danger
        }
    }

    private func backgroundColor(pressed: Bool) -> Color {
        switch variant {
        case .primary:
            return pressed || isHovering ? theme.colors.accentHover : theme.colors.accent
        case .secondary:
            return isHovering || pressed ? theme.colors.surfaceSoft : theme.colors.surface
        case .ghost:
            return isHovering || pressed ? theme.colors.surfaceSoft : .clear
        case .danger:
            return theme.colors.dangerSoft
        }
    }

    private var borderColor: Color {
        switch variant {
        case .primary: return theme.colors.accent
        case .secondary: return isHovering ? theme.colors.muted : theme.colors.lineStrong
        case .ghost: return .clear
        case .danger: return theme.colors.danger.opacity(0.25)
        }
    }
}
