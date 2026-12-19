package dev.selfui.core

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.wrapContentWidth
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.Checkbox
import androidx.compose.material3.CheckboxDefaults
import androidx.compose.material3.DatePicker
import androidx.compose.material3.DatePickerDefaults
import androidx.compose.material3.DatePickerDialog
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.RadioButton
import androidx.compose.material3.RadioButtonDefaults
import androidx.compose.material3.Slider
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TriStateCheckbox
import androidx.compose.material3.rememberDatePickerState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.state.ToggleableState
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import dev.selfui.core.generated.SelfUIButtonVariant
import dev.selfui.core.generated.SelfUIControlSize
import dev.selfui.core.generated.SelfUIOrientation
import dev.selfui.core.generated.SelfUISurfacePadding
import dev.selfui.core.generated.SelfUISurfaceTone
import dev.selfui.core.generated.SelfUITokens
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.TimeZone

/** One option in a native radio group. */
public data class SelfUIRadioOption(
    public val value: String,
    public val label: String,
    public val description: String? = null,
    public val disabled: Boolean = false,
)

/** One option in a native checkbox group. */
public data class SelfUICheckboxOption(
    public val value: String,
    public val label: String,
    public val description: String? = null,
    public val disabled: Boolean = false,
)

/** One option in a native autocomplete field. */
public data class SelfUIAutocompleteOption(
    public val value: String,
    public val label: String,
    public val description: String? = null,
    public val disabled: Boolean = false,
)

/** Metadata for a file selected by the host or the native Android document picker. */
public data class SelfUISelectedFile(
    public val name: String,
    public val sizeBytes: Long = 0,
    public val mimeType: String? = null,
    public val uri: Uri? = null,
)

/** One accessible color swatch. */
public data class SelfUIColorOption(
    public val value: String,
    public val label: String,
    public val color: Color,
    public val disabled: Boolean = false,
)

/** A label wrapper shared by composite native fields. */
@Composable
public fun SelfUIField(
    label: String,
    modifier: Modifier = Modifier,
    hint: String? = null,
    error: String? = null,
    required: Boolean = false,
    content: @Composable () -> Unit,
): Unit {
    Column(modifier = modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(7.dp)) {
        Text(
            text = if (required) "$label *" else label,
            color = SelfUIThemeColors.colorInk,
            fontSize = SelfUITokens.fontLabel,
            fontWeight = FontWeight(SelfUITokens.weightLabel),
        )
        content()
        val helper = error ?: hint
        if (helper != null) {
            Text(
                text = helper,
                modifier = Modifier.semantics { if (error != null) liveRegion = LiveRegionMode.Polite },
                color = if (error != null) SelfUIThemeColors.colorDanger else SelfUIThemeColors.colorMuted,
                fontSize = SelfUITokens.fontSmall,
            )
        }
    }
}

/** Bare native text input for hosts that render their own label. */
@Composable
public fun SelfUIInput(
    value: String,
    onValueChange: (String) -> Unit,
    modifier: Modifier = Modifier,
    placeholder: String? = null,
    size: SelfUIControlSize = SelfUIControlSize.DEFAULT,
    enabled: Boolean = true,
    readOnly: Boolean = false,
    keyboardOptions: KeyboardOptions = KeyboardOptions.Default,
): Unit {
    SelfUIRawTextInput(
        value = value,
        onValueChange = onValueChange,
        modifier = modifier,
        placeholder = placeholder,
        size = size,
        enabled = enabled,
        readOnly = readOnly,
        singleLine = true,
        keyboardOptions = keyboardOptions,
    )
}

/** A standalone native checkbox. */
@Composable
public fun SelfUICheckbox(
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit,
    modifier: Modifier = Modifier,
    label: String? = null,
    enabled: Boolean = true,
    indeterminate: Boolean = false,
    size: SelfUIControlSize = SelfUIControlSize.DEFAULT,
): Unit {
    val toggleState = when {
        indeterminate -> ToggleableState.Indeterminate
        checked -> ToggleableState.On
        else -> ToggleableState.Off
    }
    Row(
        modifier = modifier
            .clickable(enabled = enabled, role = Role.Checkbox) { onCheckedChange(!checked) }
            .heightIn(min = SelfUITokens.sizeTouchTarget),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm),
    ) {
        TriStateCheckbox(
            state = toggleState,
            onClick = null,
            enabled = enabled,
            colors = CheckboxDefaults.colors(
                checkedColor = SelfUIThemeColors.colorAccent,
                uncheckedColor = SelfUIThemeColors.colorLineStrong,
                checkmarkColor = SelfUIThemeColors.colorOnAccent,
                disabledCheckedColor = SelfUIThemeColors.colorAccent.copy(alpha = 0.5f),
                disabledUncheckedColor = SelfUIThemeColors.colorLine,
                disabledIndeterminateColor = SelfUIThemeColors.colorAccent.copy(alpha = 0.5f),
            ),
        )
        if (label != null) {
            Text(
                text = label,
                color = if (enabled) SelfUIThemeColors.colorInk else SelfUIThemeColors.colorMuted,
                fontSize = size.inputFontSize(),
            )
        }
    }
}

/** A native multi-select group with a visible legend and group error. */
@OptIn(ExperimentalLayoutApi::class)
@Composable
public fun SelfUICheckboxGroup(
    label: String,
    options: List<SelfUICheckboxOption>,
    value: Set<String>,
    onValueChange: (Set<String>) -> Unit,
    modifier: Modifier = Modifier,
    description: String? = null,
    error: String? = null,
    orientation: SelfUIOrientation = SelfUIOrientation.VERTICAL,
    enabled: Boolean = true,
    required: Boolean = false,
): Unit {
    Column(modifier = modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Text(
            text = label,
            color = SelfUIThemeColors.colorInk,
            fontSize = SelfUITokens.fontLabel,
            fontWeight = FontWeight(SelfUITokens.weightLabel),
        )
        if (description != null) Text(description, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
        val content: @Composable () -> Unit = {
            options.forEach { option ->
                val itemEnabled = enabled && !option.disabled
                Row(
                    modifier = Modifier
                        .clickable(enabled = itemEnabled, role = Role.Checkbox) {
                            onValueChange(if (option.value in value) value - option.value else value + option.value)
                        }
                        .heightIn(min = SelfUITokens.sizeTouchTarget)
                        .padding(vertical = 2.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm),
                ) {
                    Checkbox(
                        checked = option.value in value,
                        onCheckedChange = null,
                        enabled = itemEnabled,
                        colors = CheckboxDefaults.colors(
                            checkedColor = SelfUIThemeColors.colorAccent,
                            uncheckedColor = SelfUIThemeColors.colorLineStrong,
                            checkmarkColor = SelfUIThemeColors.colorOnAccent,
                            disabledCheckedColor = SelfUIThemeColors.colorAccent.copy(alpha = 0.5f),
                            disabledUncheckedColor = SelfUIThemeColors.colorLine,
                        ),
                    )
                    Column {
                        Text(
                            option.label,
                            color = if (itemEnabled) SelfUIThemeColors.colorInk else SelfUIThemeColors.colorMuted,
                            fontSize = SelfUITokens.fontUi,
                        )
                        if (option.description != null) {
                            Text(option.description, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
                        }
                    }
                }
            }
        }
        if (orientation == SelfUIOrientation.HORIZONTAL) {
            FlowRow(
                horizontalArrangement = Arrangement.spacedBy(18.dp),
                verticalArrangement = Arrangement.spacedBy(4.dp),
            ) { content() }
        } else {
            Column(verticalArrangement = Arrangement.spacedBy(3.dp)) { content() }
        }
        if (error != null) {
            Text(error, modifier = Modifier.semantics { liveRegion = LiveRegionMode.Polite }, color = SelfUIThemeColors.colorDanger, fontSize = SelfUITokens.fontSmall)
        }
    }
}

/** A native radio group aligned with SelfUI neutral accent tokens. */
@OptIn(ExperimentalLayoutApi::class)
@Composable
public fun SelfUIRadioGroup(
    label: String,
    options: List<SelfUIRadioOption>,
    value: String?,
    onValueChange: (String) -> Unit,
    modifier: Modifier = Modifier,
    description: String? = null,
    error: String? = null,
    orientation: SelfUIOrientation = SelfUIOrientation.VERTICAL,
    enabled: Boolean = true,
): Unit {
    Column(modifier = modifier.fillMaxWidth().selectableGroup(), verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Text(
            text = label,
            color = SelfUIThemeColors.colorInk,
            fontSize = SelfUITokens.fontLabel,
            fontWeight = FontWeight(SelfUITokens.weightLabel),
        )
        if (description != null) Text(description, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
        val content: @Composable () -> Unit = {
            options.forEach { option ->
                val itemEnabled = enabled && !option.disabled
                Row(
                    modifier = Modifier
                        .selectable(
                            selected = option.value == value,
                            enabled = itemEnabled,
                            role = Role.RadioButton,
                            onClick = { onValueChange(option.value) },
                        )
                        .heightIn(min = SelfUITokens.sizeTouchTarget)
                        .padding(vertical = 2.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm),
                ) {
                    RadioButton(
                        selected = option.value == value,
                        onClick = null,
                        enabled = itemEnabled,
                        colors = RadioButtonDefaults.colors(
                            selectedColor = SelfUIThemeColors.colorAccent,
                            unselectedColor = SelfUIThemeColors.colorLineStrong,
                            disabledSelectedColor = SelfUIThemeColors.colorAccent.copy(alpha = 0.5f),
                            disabledUnselectedColor = SelfUIThemeColors.colorLine,
                        ),
                    )
                    Column {
                        Text(
                            option.label,
                            color = if (itemEnabled) SelfUIThemeColors.colorInk else SelfUIThemeColors.colorMuted,
                            fontSize = SelfUITokens.fontUi,
                        )
                        if (option.description != null) {
                            Text(option.description, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
                        }
                    }
                }
            }
        }
        if (orientation == SelfUIOrientation.HORIZONTAL) {
            FlowRow(
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp),
            ) { content() }
        } else {
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) { content() }
        }
        if (error != null) Text(error, color = SelfUIThemeColors.colorDanger, fontSize = SelfUITokens.fontSmall)
    }
}

/** A native slider matching Web compact thin track & circular thumb (no M3 purple or stop dots). */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun SelfUISlider(
    value: Float,
    onValueChange: (Float) -> Unit,
    modifier: Modifier = Modifier,
    label: String? = null,
    valueRange: ClosedFloatingPointRange<Float> = 0f..100f,
    steps: Int = 0,
    enabled: Boolean = true,
    showValue: Boolean = false,
): Unit {
    val span = (valueRange.endInclusive - valueRange.start).takeIf { it > 0f } ?: 1f
    val fraction = ((value - valueRange.start) / span).coerceIn(0f, 1f)
    Column(modifier = modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
        if (label != null) {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                Text(label, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontSmall, fontWeight = FontWeight(SelfUITokens.weightLabel))
                if (showValue) {
                    val formatted = if (value % 1f == 0f) value.toInt().toString() else String.format(Locale.US, "%.1f", value)
                    Text(formatted, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall, fontWeight = FontWeight(SelfUITokens.weightLabel))
                }
            }
        }
        Slider(
            value = value,
            onValueChange = onValueChange,
            modifier = Modifier
                .fillMaxWidth()
                .height(28.dp)
                .alpha(if (enabled) 1f else 0.5f),
            enabled = enabled,
            valueRange = valueRange,
            steps = steps,
            thumb = {
                Box(
                    modifier = Modifier
                        .size(16.dp)
                        .shadow(2.dp, CircleShape, clip = false)
                        .clip(CircleShape)
                        .background(SelfUIThemeColors.colorAccent),
                )
            },
            track = {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(6.dp)
                        .clip(CircleShape)
                        .background(SelfUIThemeColors.colorLineStrong.copy(alpha = 0.45f)),
                ) {
                    if (fraction > 0f) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth(fraction)
                                .height(6.dp)
                                .clip(CircleShape)
                                .background(SelfUIThemeColors.colorAccent),
                        )
                    }
                }
            },
        )
    }
}

/** A native numeric input that emits null for an empty or invalid value. */
@Composable
public fun SelfUINumberField(
    value: Double?,
    onValueChange: (Double?) -> Unit,
    modifier: Modifier = Modifier,
    label: String? = null,
    placeholder: String? = null,
    min: Double? = null,
    max: Double? = null,
    enabled: Boolean = true,
): Unit {
    val initialText = value?.let { v -> if (v % 1.0 == 0.0) v.toLong().toString() else v.toString() }.orEmpty()
    var draft by remember(value) { mutableStateOf(initialText) }
    val field: @Composable () -> Unit = {
        SelfUIRawTextInput(
            value = draft,
            onValueChange = { next ->
                draft = next
                val parsed = next.toDoubleOrNull()
                if (next.isBlank()) onValueChange(null)
                else if (parsed != null && (min == null || parsed >= min) && (max == null || parsed <= max)) onValueChange(parsed)
            },
            modifier = if (label == null) modifier else Modifier,
            enabled = enabled,
            placeholder = placeholder,
            singleLine = true,
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
        )
    }
    if (label == null) field() else SelfUIField(label = label, modifier = modifier) { field() }
}

/** A native date picker that returns UTC epoch milliseconds matching SelfUI surface tokens. */
@OptIn(ExperimentalMaterial3Api::class, SelfUIPreviewOnly::class)
@Composable
public fun SelfUIDateField(
    value: Long?,
    onValueChange: (Long?) -> Unit,
    modifier: Modifier = Modifier,
    label: String? = null,
    description: String? = null,
    enabled: Boolean = true,
    initialOpen: Boolean = false,
): Unit {
    var open by remember(initialOpen) { mutableStateOf(initialOpen) }
    val display = value?.let { millis ->
        SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).apply {
            timeZone = TimeZone.getTimeZone("UTC")
        }.format(Date(millis))
    }.orEmpty()
    val shape = RoundedCornerShape(SelfUITokens.radiusControl)
    val field: @Composable () -> Unit = {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .heightIn(min = SelfUITokens.sizeControlDefault)
                .clip(shape)
                .background(if (enabled) SelfUIThemeColors.colorSurface else SelfUIThemeColors.colorSurfaceSoft)
                .border(SelfUITokens.borderWidth, if (open) SelfUIThemeColors.colorAccent else if (enabled) SelfUIThemeColors.colorLineStrong else SelfUIThemeColors.colorLine, shape)
                .clickable(enabled = enabled, role = Role.Button) { open = true }
                .padding(horizontal = 12.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
        ) {
            Text(
                text = display.ifBlank { "选择日期" },
                color = if (display.isNotBlank() && enabled) SelfUIThemeColors.colorInk else SelfUIThemeColors.colorMuted,
                fontSize = SelfUITokens.fontUi,
                fontWeight = FontWeight(SelfUITokens.weightUi),
            )
            SelfUIIcon(kind = SelfUIIconKind.Calendar, size = 15.dp, tint = SelfUIThemeColors.colorMuted)
        }
    }
    Column(modifier = modifier) {
        if (label == null) Box { field() } else SelfUIField(label = label, hint = description) { field() }
        if (label == null && description != null) {
            Text(description, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall, modifier = Modifier.padding(top = 6.dp))
        }
        if (open) {
            key(value) {
                val state = rememberDatePickerState(initialSelectedDateMillis = value)
                val pickerColors = DatePickerDefaults.colors(
                    containerColor = SelfUIThemeColors.colorSurface,
                    titleContentColor = SelfUIThemeColors.colorMuted,
                    headlineContentColor = SelfUIThemeColors.colorInk,
                    weekdayContentColor = SelfUIThemeColors.colorMuted,
                    subheadContentColor = SelfUIThemeColors.colorInk,
                    navigationContentColor = SelfUIThemeColors.colorInk,
                    yearContentColor = SelfUIThemeColors.colorInk,
                    currentYearContentColor = SelfUIThemeColors.colorAccentInk,
                    selectedYearContentColor = SelfUIThemeColors.colorOnAccent,
                    selectedYearContainerColor = SelfUIThemeColors.colorAccent,
                    dayContentColor = SelfUIThemeColors.colorInk,
                    disabledDayContentColor = SelfUIThemeColors.colorMuted.copy(alpha = 0.45f),
                    selectedDayContentColor = SelfUIThemeColors.colorOnAccent,
                    selectedDayContainerColor = SelfUIThemeColors.colorAccent,
                    todayContentColor = SelfUIThemeColors.colorInk,
                    todayDateBorderColor = SelfUIThemeColors.colorLineStrong,
                )
                val dialogShape = RoundedCornerShape(SelfUITokens.radiusDialog)
                val confirm: @Composable () -> Unit = {
                    SelfUIButton(
                        text = "确定",
                        onClick = {
                            onValueChange(state.selectedDateMillis)
                            open = false
                        },
                        variant = SelfUIButtonVariant.PRIMARY,
                        size = SelfUIControlSize.SMALL,
                    )
                }
                val cancel: @Composable () -> Unit = {
                    SelfUIButton(
                        text = "取消",
                        onClick = { open = false },
                        variant = SelfUIButtonVariant.GHOST,
                        size = SelfUIControlSize.SMALL,
                    )
                }
                if (LocalSelfUIPreviewOverlay.current != null) {
                    Surface(
                        modifier = Modifier.padding(top = 6.dp).wrapContentWidth(Alignment.Start, unbounded = true).width(360.dp),
                        shape = RoundedCornerShape(SelfUITokens.radiusPanel),
                        color = SelfUIThemeColors.colorSurface,
                        border = androidx.compose.foundation.BorderStroke(1.dp, SelfUIThemeColors.colorLine),
                    ) {
                        Column(Modifier.fillMaxWidth()) {
                            DatePicker(state = state, title = null, headline = null, showModeToggle = false, colors = pickerColors)
                            Row(
                                Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 10.dp),
                                horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.End),
                            ) {
                                cancel()
                                confirm()
                            }
                        }
                    }
                } else {
                    DatePickerDialog(
                        onDismissRequest = { open = false },
                        confirmButton = confirm,
                        dismissButton = cancel,
                        shape = dialogShape,
                        colors = pickerColors,
                    ) {
                        DatePicker(state = state, colors = pickerColors)
                    }
                }
            }
        }
    }
}

/** A search field backed by the native text input and clear action. */
@Composable
public fun SelfUISearchField(
    value: String,
    onValueChange: (String) -> Unit,
    modifier: Modifier = Modifier,
    placeholder: String = "搜索",
    enabled: Boolean = true,
): Unit {
    SelfUIRawTextInput(
        value = value,
        onValueChange = onValueChange,
        modifier = modifier,
        placeholder = placeholder,
        enabled = enabled,
        singleLine = true,
        leadingIcon = { SelfUIIcon(kind = SelfUIIconKind.Search, size = 15.dp, tint = SelfUIThemeColors.colorMuted) },
        trailingIcon = if (value.isNotEmpty()) {
            {
                SelfUIButton(
                    text = "×",
                    onClick = { onValueChange("") },
                    variant = SelfUIButtonVariant.GHOST,
                    size = SelfUIControlSize.SMALL,
                    iconOnly = true,
                )
            }
        } else {
            null
        },
    )
}

/** A multiline text input sharing the native field semantics. */
@Composable
public fun SelfUITextarea(
    value: String,
    onValueChange: (String) -> Unit,
    modifier: Modifier = Modifier,
    label: String? = null,
    placeholder: String? = null,
    minLines: Int = 4,
    enabled: Boolean = true,
    readOnly: Boolean = false,
): Unit {
    val field: @Composable () -> Unit = {
        SelfUIRawTextInput(
            value = value,
            onValueChange = onValueChange,
            placeholder = placeholder,
            enabled = enabled,
            readOnly = readOnly,
            singleLine = false,
            minLines = minLines,
        )
    }
    if (label == null) field() else SelfUIField(label = label, modifier = modifier) { field() }
}

/** A syntax-free native code editor. */
@Composable
public fun SelfUICodeEditor(
    value: String,
    onValueChange: (String) -> Unit,
    modifier: Modifier = Modifier,
    label: String? = null,
    minLines: Int = 12,
    enabled: Boolean = true,
): Unit {
    val field: @Composable () -> Unit = {
        SelfUIRawTextInput(
            value = value,
            onValueChange = onValueChange,
            enabled = enabled,
            singleLine = false,
            minLines = minLines,
            textStyle = TextStyle(fontFamily = FontFamily.Monospace, fontSize = SelfUITokens.fontUi),
        )
    }
    if (label == null) field() else SelfUIField(label = label, modifier = modifier) { field() }
}

/** A native tag input with removable chips. */
@Composable
public fun SelfUITagInput(
    value: List<String>,
    onValueChange: (List<String>) -> Unit,
    label: String,
    modifier: Modifier = Modifier,
    placeholder: String = "输入后按回车添加",
    max: Int? = null,
    enabled: Boolean = true,
): Unit {
    var draft by remember { mutableStateOf("") }
    val add = {
        val item = draft.trim()
        if (item.isNotEmpty() && item !in value && (max == null || value.size < max)) {
            onValueChange(value + item)
        }
        draft = ""
    }
    SelfUIField(label = label, modifier = modifier) {
        Column(modifier = Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
                SelfUIRawTextInput(
                    value = draft,
                    onValueChange = { draft = it },
                    modifier = Modifier.weight(1f),
                    enabled = enabled && (max == null || value.size < max),
                    placeholder = placeholder,
                    singleLine = true,
                )
                SelfUIButton(
                    text = "添加",
                    onClick = add,
                    variant = SelfUIButtonVariant.SECONDARY,
                    size = SelfUIControlSize.DEFAULT,
                    enabled = enabled && draft.isNotBlank(),
                )
            }
            if (value.isNotEmpty()) {
                Row(horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
                    value.take(4).forEach { item ->
                        SelfUITag(item, onRemove = if (enabled) { { onValueChange(value - item) } } else null)
                    }
                    if (value.size > 4) SelfUIBadge("+${value.size - 4}")
                }
            }
        }
    }
}

/** An accessible autocomplete field rendered as a native dropdown menu. */
@OptIn(SelfUIPreviewOnly::class)
@Composable
public fun SelfUIAutocomplete(
    value: String,
    onValueChange: (String) -> Unit,
    options: List<SelfUIAutocompleteOption>,
    modifier: Modifier = Modifier,
    label: String? = null,
    placeholder: String? = null,
    enabled: Boolean = true,
    initialExpanded: Boolean = false,
    onOptionSelected: ((SelfUIAutocompleteOption) -> Unit)? = null,
): Unit {
    var expanded by remember(initialExpanded) { mutableStateOf(initialExpanded) }
    val filtered = options.filter { it.label.contains(value, ignoreCase = true) || it.value.contains(value, ignoreCase = true) }
    val field: @Composable () -> Unit = {
        Column(modifier = Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Box(modifier = Modifier.fillMaxWidth()) {
                SelfUIRawTextInput(
                    value = value,
                    onValueChange = { onValueChange(it); expanded = true },
                    enabled = enabled,
                    placeholder = placeholder,
                    singleLine = true,
                )
                if (LocalSelfUIPreviewOverlay.current == null) {
                    DropdownMenu(
                        expanded = expanded && enabled && filtered.isNotEmpty(),
                        onDismissRequest = { expanded = false },
                        containerColor = SelfUIThemeColors.colorSurface,
                        shape = RoundedCornerShape(12.dp),
                        border = androidx.compose.foundation.BorderStroke(1.dp, SelfUIThemeColors.colorLine),
                    ) {
                        filtered.forEach { option ->
                            DropdownMenuItem(
                                text = {
                                    Column {
                                        Text(option.label, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontUi)
                                        if (option.description != null) Text(option.description, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
                                    }
                                },
                                onClick = {
                                    onValueChange(option.value)
                                    onOptionSelected?.invoke(option)
                                    expanded = false
                                },
                                enabled = !option.disabled,
                            )
                        }
                    }
                }
            }
            if (LocalSelfUIPreviewOverlay.current != null && expanded && enabled && filtered.isNotEmpty()) {
                SelfUISurface(modifier = Modifier.fillMaxWidth(), tone = SelfUISurfaceTone.RAISED, padding = SelfUISurfacePadding.NONE) {
                    Column(modifier = Modifier.padding(5.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        filtered.forEachIndexed { index, option ->
                            if (index > 0) HorizontalDivider(color = SelfUIThemeColors.colorLine)
                            Column(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(SelfUITokens.radiusSmall))
                                    .clickable(enabled = !option.disabled) {
                                        onValueChange(option.value)
                                        onOptionSelected?.invoke(option)
                                        expanded = false
                                    }
                                    .padding(horizontal = 10.dp, vertical = 8.dp),
                            ) {
                                Text(option.label, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontUi)
                                if (option.description != null) Text(option.description, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
                            }
                        }
                    }
                }
            }
        }
    }
    if (label == null) Box(modifier = modifier) { field() } else SelfUIField(label = label, modifier = modifier) { field() }
}

/** A file list with native remove actions. */
@Composable
public fun SelfUISelectedFiles(
    files: List<SelfUISelectedFile>,
    modifier: Modifier = Modifier,
    onRemove: ((Int) -> Unit)? = null,
): Unit {
    if (files.isEmpty()) return
    Column(modifier = modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
        files.forEachIndexed { index, file ->
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(SelfUITokens.radiusControl))
                    .border(1.dp, SelfUIThemeColors.colorLine, RoundedCornerShape(SelfUITokens.radiusControl))
                    .background(SelfUIThemeColors.colorSurface)
                    .padding(horizontal = 12.dp, vertical = 8.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm),
            ) {
                SelfUIIcon(kind = SelfUIIconKind.FileText, size = 16.dp, tint = SelfUIThemeColors.colorMuted)
                Column(modifier = Modifier.weight(1f)) {
                    Text(file.name, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontUi)
                    val sizeText = if (file.sizeBytes < 1024L) "${file.sizeBytes} B" else "${(file.sizeBytes / 1024L).coerceAtLeast(1L)} KB"
                    Text(sizeText, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
                }
                if (onRemove != null) {
                    SelfUIButton(
                        text = "移除",
                        onClick = { onRemove(index) },
                        variant = SelfUIButtonVariant.GHOST,
                        size = SelfUIControlSize.SMALL,
                        leadingIcon = { SelfUIIcon(kind = SelfUIIconKind.X, size = 14.dp, tint = SelfUIThemeColors.colorMuted) },
                        iconOnly = true,
                    )
                }
            }
        }
    }
}

/** A chat-style attachment picker backed by the Android document provider. */
@Composable
public fun SelfUIFilePicker(
    onFilesSelected: (List<Uri>) -> Unit,
    modifier: Modifier = Modifier,
    label: String = "选择文件",
    mimeTypes: Array<String> = arrayOf("*/*"),
    multiple: Boolean = true,
    enabled: Boolean = true,
): Unit {
    val launcher = rememberLauncherForActivityResult(ActivityResultContracts.OpenMultipleDocuments()) { uris ->
        onFilesSelected(if (multiple) uris else uris.take(1))
    }
    SelfUIButton(
        text = label,
        onClick = { launcher.launch(mimeTypes) },
        modifier = modifier,
        variant = SelfUIButtonVariant.SECONDARY,
        leadingIcon = { SelfUIIcon(kind = SelfUIIconKind.Upload, size = 15.dp, tint = SelfUIThemeColors.colorInk) },
        enabled = enabled,
    )
}

/** A large native file-target surface using the Android document picker. */
@Composable
public fun SelfUIFileDropzone(
    onFilesSelected: (List<Uri>) -> Unit,
    modifier: Modifier = Modifier,
    title: String = "选择或拖入文件",
    description: String? = "PDF、图片、文本或其他文档",
    actionLabel: String? = null,
    mimeTypes: Array<String> = arrayOf("*/*"),
    enabled: Boolean = true,
): Unit {
    val launcher = rememberLauncherForActivityResult(ActivityResultContracts.OpenMultipleDocuments()) { onFilesSelected(it) }
    val dashColor = SelfUIThemeColors.colorLineStrong
    val surfaceBg = SelfUIThemeColors.colorSurfaceSoft
    val iconSurface = SelfUIThemeColors.colorSurface
    val iconBorder = SelfUIThemeColors.colorLine
    val radius = SelfUITokens.radiusCard
    Column(
        modifier = modifier
            .fillMaxWidth()
            .heightIn(min = if (actionLabel != null) 84.dp else 132.dp)
            .clip(RoundedCornerShape(radius))
            .background(surfaceBg)
            .drawBehind {
                val rPx = radius.toPx()
                drawRoundRect(
                    color = dashColor,
                    cornerRadius = CornerRadius(rPx, rPx),
                    style = Stroke(width = 1.5.dp.toPx(), pathEffect = PathEffect.dashPathEffect(floatArrayOf(12f, 9f), 0f)),
                )
            }
            .clickable(enabled = enabled) { launcher.launch(mimeTypes) }
            .padding(if (actionLabel != null) SelfUITokens.spaceLg else SelfUITokens.spaceXl),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterVertically),
    ) {
        if (actionLabel != null) {
            SelfUIButton(
                text = actionLabel,
                onClick = { launcher.launch(mimeTypes) },
                variant = SelfUIButtonVariant.SECONDARY,
                size = SelfUIControlSize.DEFAULT,
                leadingIcon = { SelfUIIcon(kind = SelfUIIconKind.Upload, size = 15.dp, tint = SelfUIThemeColors.colorInk) },
                enabled = enabled,
            )
        } else {
            Box(
                modifier = Modifier
                    .size(40.dp)
                    .clip(CircleShape)
                    .background(iconSurface)
                    .border(1.dp, iconBorder, CircleShape),
                contentAlignment = Alignment.Center,
            ) {
                SelfUIIcon(kind = SelfUIIconKind.Upload, size = 18.dp, tint = SelfUIThemeColors.colorInk)
            }
            Text(title, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontUi, fontWeight = FontWeight(SelfUITokens.weightLabel))
            if (!description.isNullOrBlank()) {
                Text(description, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
            }
        }
    }
}

/** A native color picker using explicit swatch semantics. */
@Composable
public fun SelfUIColorSwatchGroup(
    value: String,
    options: List<SelfUIColorOption>,
    onValueChange: (String) -> Unit,
    modifier: Modifier = Modifier,
    label: String = "颜色",
    enabled: Boolean = true,
): Unit {
    Column(modifier = modifier, verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
        Text(label, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontSmall, fontWeight = FontWeight(SelfUITokens.weightLabel))
        Row(horizontalArrangement = Arrangement.spacedBy(16.dp), verticalAlignment = Alignment.CenterVertically) {
            options.forEach { option ->
                val selected = option.value == value
                Row(
                    modifier = Modifier
                        .heightIn(min = SelfUITokens.sizeTouchTarget)
                        .clickable(enabled = enabled && !option.disabled) { onValueChange(option.value) }
                        .semantics { contentDescription = option.label },
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    Box(
                        modifier = Modifier
                            .size(14.dp)
                            .clip(CircleShape)
                            .background(SelfUIThemeColors.colorSurface)
                            .border(1.5.dp, if (selected) SelfUIThemeColors.colorAccent else SelfUIThemeColors.colorLineStrong, CircleShape),
                        contentAlignment = Alignment.Center,
                    ) {
                        if (selected) Box(Modifier.size(6.dp).clip(CircleShape).background(SelfUIThemeColors.colorAccent))
                    }
                    Box(
                        modifier = Modifier
                            .size(16.dp)
                            .clip(CircleShape)
                            .background(option.color),
                        contentAlignment = Alignment.Center,
                    ) {
                        if (selected) SelfUIIcon(kind = SelfUIIconKind.Check, size = 10.dp, tint = Color.White)
                    }
                    Text(option.label, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontUi)
                }
            }
        }
    }
}

/** A native theme toggle command. */
@Composable
public fun SelfUIThemeModeButton(
    dark: Boolean,
    onToggle: () -> Unit,
    modifier: Modifier = Modifier,
): Unit {
    SelfUIButton(
        text = if (dark) "切换为浅色模式" else "深色模式",
        onClick = onToggle,
        modifier = modifier,
        variant = SelfUIButtonVariant.SECONDARY,
        size = SelfUIControlSize.DEFAULT,
        iconOnly = true,
        leadingIcon = {
            SelfUIIcon(
                kind = if (dark) SelfUIIconKind.Sun else SelfUIIconKind.Moon,
                size = 16.dp,
                tint = SelfUIThemeColors.colorInk,
            )
        },
    )
}
