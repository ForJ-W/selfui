import SwiftUI

public struct SelfUIButton: View {
    public let title: String
    public var variant: SelfUIButtonVariant
    public var size: SelfUIControlSize
    public var isBusy: Bool
    public var isEnabled: Bool
    public var busyLabel: String
    public var fullWidth: Bool
    public var leadingIcon: SelfUIIconKind?
    public var trailingIcon: SelfUIIconKind?
    public var iconOnly: Bool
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
        fullWidth: Bool = false,
        leadingIcon: SelfUIIconKind? = nil,
        trailingIcon: SelfUIIconKind? = nil,
        iconOnly: Bool = false,
        action: @escaping () -> Void
    ) {
        self.title = title
        self.variant = variant
        self.size = size
        self.isBusy = isBusy
        self.isEnabled = isEnabled
        self.busyLabel = busyLabel
        self.fullWidth = fullWidth
        self.leadingIcon = leadingIcon
        self.trailingIcon = trailingIcon
        self.iconOnly = iconOnly
        self.action = action
    }

    public var body: some View {
        Button(action: action) {
            HStack(spacing: SelfUITokens.Spacing.sm) {
                if isBusy {
                    ProgressView()
                        .controlSize(.small)
                        .tint(variant == .primary ? theme.colors.onAccent : theme.colors.ink)
                        .accessibilityHidden(true)
                } else if let leadingIcon {
                    Image(systemName: leadingIcon.systemName)
                        .font(.system(size: SelfUITokens.Size.icon - 1, weight: .medium))
                        .accessibilityHidden(true)
                }
                if !iconOnly || leadingIcon == nil {
                    Text(title)
                        .font(.system(size: metrics.fontSize, weight: .medium))
                        .lineLimit(1)
                }
                if !iconOnly, let trailingIcon {
                    Image(systemName: trailingIcon.systemName)
                        .font(.system(size: SelfUITokens.Size.icon - 1, weight: .medium))
                        .accessibilityHidden(true)
                }
            }
        }
        .buttonStyle(
            SelfUIButtonStyle(
                variant: variant,
                metrics: metrics,
                isHovering: isHovering,
                fullWidth: fullWidth,
                iconOnly: iconOnly,
                theme: theme
            )
        )
        .disabled(!isEnabled || isBusy)
        .onHover { isHovering = $0 }
        .accessibilityLabel(title)
        .accessibilityValue(isBusy ? busyLabel : "")
        .accessibilityAddTraits(.isButton)
    }

    private var metrics: SelfUIButtonMetrics {
        switch size {
        case .small:
            return SelfUIButtonMetrics(
                minHeight: SelfUITokens.Size.controlSmall,
                horizontalPadding: iconOnly ? 0 : 10,
                verticalPadding: iconOnly ? 0 : 5,
                fontSize: CGFloat(SelfUITokens.Typography.small)
            )
        case .standard:
            return SelfUIButtonMetrics(
                minHeight: SelfUITokens.Size.controlDefault,
                horizontalPadding: iconOnly ? 0 : 14,
                verticalPadding: iconOnly ? 0 : 9,
                fontSize: CGFloat(SelfUITokens.Typography.ui)
            )
        case .large:
            return SelfUIButtonMetrics(
                minHeight: SelfUITokens.Size.controlLarge,
                horizontalPadding: iconOnly ? 0 : 18,
                verticalPadding: iconOnly ? 0 : 11,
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
    let fullWidth: Bool
    let iconOnly: Bool
    let theme: SelfUITheme

    @Environment(\.isEnabled) private var isEnabled

    func makeBody(configuration: Configuration) -> some View {
        let cornerRadius: CGFloat = iconOnly ? SelfUITokens.Radius.pill : SelfUITokens.Radius.control
        let borderWidth: CGFloat = variant == .ghost ? 0 : SelfUITokens.Border.width
        configuration.label
            .foregroundStyle(foregroundColor)
            .padding(.horizontal, metrics.horizontalPadding)
            .padding(.vertical, metrics.verticalPadding)
            .frame(
                width: iconOnly ? metrics.minHeight : nil,
                height: iconOnly ? metrics.minHeight : nil
            )
            .frame(maxWidth: fullWidth && !iconOnly ? .infinity : nil, minHeight: metrics.minHeight)
            .background(
                RoundedRectangle(cornerRadius: cornerRadius)
                    .fill(backgroundColor(pressed: configuration.isPressed))
            )
            .overlay {
                if borderWidth > 0 {
                    RoundedRectangle(cornerRadius: cornerRadius)
                        .stroke(borderColor, lineWidth: borderWidth)
                }
            }
            .contentShape(RoundedRectangle(cornerRadius: cornerRadius))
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
            return isHovering || pressed ? theme.colors.danger.opacity(0.16) : theme.colors.dangerSoft
        }
    }

    private var borderColor: Color {
        switch variant {
        case .primary: return theme.colors.accent
        case .secondary: return isHovering ? theme.colors.muted : theme.colors.lineStrong
        case .ghost: return .clear
        case .danger: return theme.colors.danger.opacity(0.28)
        }
    }
}

struct SelfUISurfaceButtonStyle: ButtonStyle {
    var variant: SelfUIButtonVariant = .secondary
    var compact: Bool = false
    var fullWidth: Bool = false
    let theme: SelfUITheme

    @Environment(\.isEnabled) private var isEnabled
    @State private var isHovering = false

    func makeBody(configuration: Configuration) -> some View {
        let fg: Color = switch variant {
        case .primary: theme.colors.onAccent
        case .secondary: theme.colors.ink
        case .ghost: (isHovering || configuration.isPressed) ? theme.colors.ink : theme.colors.muted
        case .danger: theme.colors.danger
        }
        let bg: Color = switch variant {
        case .primary: (isHovering || configuration.isPressed) ? theme.colors.accentHover : theme.colors.accent
        case .secondary: (isHovering || configuration.isPressed) ? theme.colors.surfaceSoft : theme.colors.surface
        case .ghost: (isHovering || configuration.isPressed) ? theme.colors.surfaceSoft : .clear
        case .danger: (isHovering || configuration.isPressed) ? theme.colors.danger.opacity(0.16) : theme.colors.dangerSoft
        }
        let border: Color = switch variant {
        case .primary: theme.colors.accent
        case .secondary: isHovering ? theme.colors.muted : theme.colors.lineStrong
        case .ghost: .clear
        case .danger: theme.colors.danger.opacity(0.28)
        }

        configuration.label
            .font(.system(size: compact ? SelfUITokens.Typography.small : SelfUITokens.Typography.ui, weight: .medium))
            .foregroundStyle(fg)
            .padding(.horizontal, compact ? 10 : 14)
            .padding(.vertical, compact ? 5 : 8)
            .frame(maxWidth: fullWidth ? .infinity : nil, minHeight: compact ? SelfUITokens.Size.controlSmall : SelfUITokens.Size.controlDefault)
            .background(
                RoundedRectangle(cornerRadius: SelfUITokens.Radius.control)
                    .fill(bg)
            )
            .overlay {
                if variant != .ghost {
                    RoundedRectangle(cornerRadius: SelfUITokens.Radius.control)
                        .stroke(border, lineWidth: SelfUITokens.Border.width)
                }
            }
            .contentShape(RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
            .onHover { isHovering = $0 }
            .opacity(isEnabled ? 1 : 0.5)
    }
}

extension View {
    func selfUIFieldChrome(theme: SelfUITheme, isEnabled: Bool = true, borderColor: Color? = nil, minHeight: CGFloat? = SelfUITokens.Size.controlDefault) -> some View {
        self
            .font(.system(size: SelfUITokens.Typography.ui))
            .foregroundStyle(isEnabled ? theme.colors.ink : theme.colors.muted)
            .padding(.horizontal, SelfUITokens.Spacing.md)
            .frame(maxWidth: .infinity, minHeight: minHeight, alignment: .leading)
            .background(
                RoundedRectangle(cornerRadius: SelfUITokens.Radius.control)
                    .fill(isEnabled ? theme.colors.surface : theme.colors.surfaceSoft)
            )
            .overlay {
                RoundedRectangle(cornerRadius: SelfUITokens.Radius.control)
                    .stroke(borderColor ?? (isEnabled ? theme.colors.lineStrong : theme.colors.line), lineWidth: SelfUITokens.Border.width)
            }
    }
}
