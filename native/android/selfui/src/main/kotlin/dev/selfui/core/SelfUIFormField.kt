package dev.selfui.core

/** Form field kinds supported by the native form dialog. */
public enum class SelfUIFormFieldKind {
    TEXT,
    PASSWORD,
    NUMBER,
    URL,
    SELECT,
    CHECKBOX,
    TEXTAREA,
}

/** One declarative field in [SelfUIFormDialog]. */
public data class SelfUIFormField(
    public val name: String,
    public val label: String,
    public val kind: SelfUIFormFieldKind = SelfUIFormFieldKind.TEXT,
    public val required: Boolean = false,
    public val value: String = "",
    public val placeholder: String? = null,
    public val hint: String? = null,
    public val disabled: Boolean = false,
    public val options: List<SelfUISelectOption> = emptyList(),
    public val minimum: Double? = null,
    public val maximum: Double? = null,
    public val allowsFraction: Boolean = false,
)

private val formDecimal = Regex("""[+-]?(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)(?:[eE][+-]?[0-9]+)?""")

internal fun SelfUIFormField.resolvedValue(draft: String?): String {
    val raw = if (disabled) value else draft ?: value
    return if (kind == SelfUIFormFieldKind.CHECKBOX) (raw == "true").toString() else raw
}

internal fun SelfUIFormField.validationError(value: String): String? {
    val trimmed = value.trim()
    if (kind == SelfUIFormFieldKind.CHECKBOX) return if (required && value != "true") "请先确认此项" else null
    if (trimmed.isEmpty()) return if (required) "请填写$label" else null
    if (kind == SelfUIFormFieldKind.SELECT && options.none { !it.disabled && it.value == value }) return "请选择可用选项"
    if (kind == SelfUIFormFieldKind.NUMBER) {
        val number = trimmed.toDoubleOrNull()
        if (!formDecimal.matches(trimmed) || number == null || !number.isFinite() ||
            (!allowsFraction && (number % 1 != 0.0 || kotlin.math.abs(number) > 9_007_199_254_740_991.0)) ||
            (minimum != null && number < minimum) || (maximum != null && number > maximum)) return "数值超出允许范围"
    }
    return null
}
