import Foundation

public struct SelfUISelectOption: Identifiable {
    public let id: String
    public var label: String
    public var isDisabled: Bool
    public init(_ value: String, label: String, isDisabled: Bool = false) {
        self.id = value
        self.label = label
        self.isDisabled = isDisabled
    }
}

public enum SelfUIFormFieldKind: String, Sendable {
    case text
    case password
    case number
    case url
    case select
    case checkbox
    case textarea
}

public struct SelfUIFormField: Identifiable {
    public let id: String
    public var name: String
    public var label: String
    public var kind: SelfUIFormFieldKind
    public var isRequired: Bool
    public var value: String
    public var placeholder: String?
    public var hint: String?
    public var isDisabled: Bool
    public var options: [SelfUISelectOption]
    public var minimum: Double?
    public var maximum: Double?
    public var allowsFraction: Bool
    public init(
        name: String,
        label: String,
        kind: SelfUIFormFieldKind = .text,
        isRequired: Bool = false,
        value: String = "",
        placeholder: String? = nil,
        hint: String? = nil,
        isDisabled: Bool = false,
        options: [SelfUISelectOption] = [],
        minimum: Double? = nil,
        maximum: Double? = nil,
        allowsFraction: Bool = false
    ) {
        self.id = name
        self.name = name
        self.label = label
        self.kind = kind
        self.isRequired = isRequired
        self.value = value
        self.placeholder = placeholder
        self.hint = hint
        self.isDisabled = isDisabled
        self.options = options
        self.minimum = minimum
        self.maximum = maximum
        self.allowsFraction = allowsFraction
    }
}

extension SelfUIFormField {
    func resolvedValue(_ draft: String?) -> String {
        let raw = isDisabled ? value : (draft ?? value)
        return kind == .checkbox ? (raw == "true" ? "true" : "false") : raw
    }

    func validationError(for value: String) -> String? {
        let trimmed = value.trimmingCharacters(in: .whitespacesAndNewlines)
        if kind == .checkbox { return isRequired && value != "true" ? "请先确认此项" : nil }
        if trimmed.isEmpty { return isRequired ? "请填写\(label)" : nil }
        if kind == .select && !options.contains(where: { !$0.isDisabled && $0.id == value }) { return "请选择可用选项" }
        if kind == .number {
            guard let number = Double(trimmed), number.isFinite,
                  trimmed.range(of: #"^[+-]?(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)(?:[eE][+-]?[0-9]+)?$"#, options: .regularExpression) != nil,
                  allowsFraction || (number.rounded() == number && abs(number) <= 9_007_199_254_740_991),
                  minimum.map({ number >= $0 }) ?? true, maximum.map({ number <= $0 }) ?? true else { return "数值超出允许范围" }
        }
        return nil
    }
}
