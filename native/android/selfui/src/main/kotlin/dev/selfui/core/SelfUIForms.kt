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
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.Checkbox
import androidx.compose.material3.DatePicker
import androidx.compose.material3.DatePickerDefaults
import androidx.compose.material3.DatePickerDialog
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.RadioButton
import androidx.compose.material3.Slider
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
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
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.state.ToggleableState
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

@Composable
private fun selfUIInputColors() = OutlinedTextFieldDefaults.colors(
    focusedTextColor = SelfUIThemeColors.colorInk,
    unfocusedTextColor = SelfUIThemeColors.colorInk,
    disabledTextColor = SelfUIThemeColors.colorMuted,
    errorTextColor = SelfUIThemeColors.colorInk,
    focusedPlaceholderColor = SelfUIThemeColors.colorMuted,
    unfocusedPlaceholderColor = SelfUIThemeColors.colorMuted,
    focusedBorderColor = SelfUIThemeColors.colorAccent,
    unfocusedBorderColor = SelfUIThemeColors.colorLineStrong,
    disabledBorderColor = SelfUIThemeColors.colorLine,
    errorBorderColor = SelfUIThemeColors.colorDanger,
    focusedContainerColor = SelfUIThemeColors.colorSurface,
    unfocusedContainerColor = SelfUIThemeColors.colorSurface,
    disabledContainerColor = SelfUIThemeColors.colorSurfaceSoft,
    cursorColor = SelfUIThemeColors.colorAccent,
    focusedLabelColor = SelfUIThemeColors.colorAccent,
    unfocusedLabelColor = SelfUIThemeColors.colorMuted,
    errorLabelColor = SelfUIThemeColors.colorDanger,
)

private fun selfUIInputShape(size: SelfUIControlSize = SelfUIControlSize.DEFAULT) =
    RoundedCornerShape(if (size == SelfUIControlSize.SMALL) SelfUITokens.radiusSmall else SelfUITokens.radiusControl)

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
    Column(modifier = modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Text(
            text = if (required) "$label *" else label,
            color = SelfUIThemeColors.colorInk,
            fontSize = SelfUITokens.fontSmall,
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
    OutlinedTextField(
        value = value,
        onValueChange = onValueChange,
        modifier = modifier.fillMaxWidth().heightIn(min = when (size) {
            SelfUIControlSize.SMALL -> SelfUITokens.sizeControlSmall
            SelfUIControlSize.DEFAULT -> SelfUITokens.sizeControlDefault
            SelfUIControlSize.LARGE -> SelfUITokens.sizeControlLarge
        }),
        enabled = enabled,
        readOnly = readOnly,
        placeholder = placeholder?.let { { Text(it) } },
        singleLine = true,
        shape = selfUIInputShape(size),
        colors = selfUIInputColors(),
        keyboardOptions = keyboardOptions,
        textStyle = androidx.compose.ui.text.TextStyle(fontSize = when (size) {
            SelfUIControlSize.SMALL -> SelfUITokens.fontSmall
            SelfUIControlSize.DEFAULT -> SelfUITokens.fontUi
            SelfUIControlSize.LARGE -> SelfUITokens.fontLarge
        }),
    )
}

/** A standalone native checkbox with a 44dp touch target. */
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
        modifier = modifier.clickable(enabled = enabled, role = Role.Checkbox) { onCheckedChange(!checked) }.heightIn(min = SelfUITokens.sizeTouchTarget),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm),
    ) {
        TriStateCheckbox(
            state = toggleState,
            onClick = null,
            enabled = enabled,
            colors = androidx.compose.material3.CheckboxDefaults.colors(
                checkedColor = SelfUIThemeColors.colorAccent,
                uncheckedColor = SelfUIThemeColors.colorLineStrong,
                checkmarkColor = SelfUIThemeColors.colorOnAccent,
                disabledCheckedColor = SelfUIThemeColors.colorAccent.copy(alpha = 0.5f),
                disabledUncheckedColor = SelfUIThemeColors.colorLine,
                disabledIndeterminateColor = SelfUIThemeColors.colorAccent.copy(alpha = 0.5f),
            ),
        )
        if (label != null) {
            Text(label, color = if (enabled) SelfUIThemeColors.colorInk else SelfUIThemeColors.colorMuted, fontSize = when (size) {
                SelfUIControlSize.SMALL -> SelfUITokens.fontSmall
                SelfUIControlSize.DEFAULT -> SelfUITokens.fontUi
                SelfUIControlSize.LARGE -> SelfUITokens.fontLarge
            })
        }
    }
}

/** A native multi-select group with a visible legend and group error. */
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
): Unit {
    Column(modifier = modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
        Text(label, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontUi, fontWeight = androidx.compose.ui.text.font.FontWeight(SelfUITokens.weightLabel))
        if (description != null) Text(description, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
        val content: @Composable () -> Unit = {
            options.forEach { option ->
                Row(
                    modifier = Modifier.clickable(enabled = enabled && !option.disabled, role = Role.Checkbox) {
                        onValueChange(if (option.value in value) value - option.value else value + option.value)
                    }.heightIn(min = SelfUITokens.sizeTouchTarget),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm),
                ) {
                    Checkbox(
                        checked = option.value in value,
                        onCheckedChange = null,
                        enabled = enabled && !option.disabled,
                    )
                    Column {
                        Text(option.label, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontUi)
                        if (option.description != null) Text(option.description, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
                    }
                }
            }
        }
        if (orientation == SelfUIOrientation.HORIZONTAL) {
            Column(verticalArrangement = Arrangement.spacedBy(2.dp)) { content() }
        } else {
            Column { content() }
        }
        if (error != null) {
            Text(error, modifier = Modifier.semantics { liveRegion = LiveRegionMode.Polite }, color = SelfUIThemeColors.colorDanger, fontSize = SelfUITokens.fontSmall)
        }
    }
}

/** A native radio group backed by Material 3 radio buttons. */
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
    Column(modifier = modifier.fillMaxWidth().selectableGroup(), verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
        Text(label, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontUi, fontWeight = androidx.compose.ui.text.font.FontWeight(SelfUITokens.weightLabel))
        if (description != null) Text(description, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
        val content: @Composable () -> Unit = {
            options.forEach { option ->
                Row(
                    modifier = Modifier.selectable(
                        selected = option.value == value,
                        enabled = enabled && !option.disabled,
                        role = Role.RadioButton,
                        onClick = { onValueChange(option.value) },
                    ).heightIn(min = SelfUITokens.sizeTouchTarget),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm),
                ) {
                    RadioButton(selected = option.value == value, onClick = null, enabled = enabled && !option.disabled)
                    Column {
                        Text(option.label, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontUi)
                        if (option.description != null) Text(option.description, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
                    }
                }
            }
        }
        if (orientation == SelfUIOrientation.HORIZONTAL) Column { content() } else Column { content() }
        if (error != null) Text(error, color = SelfUIThemeColors.colorDanger, fontSize = SelfUITokens.fontSmall)
    }
}

/** A native Material 3 slider with a visible value. */
@Composable
public fun SelfUISlider(
    value: Float,
    onValueChange: (Float) -> Unit,
    modifier: Modifier = Modifier,
    label: String? = null,
    valueRange: ClosedFloatingPointRange<Float> = 0f..100f,
    steps: Int = 0,
    enabled: Boolean = true,
): Unit {
    Column(modifier = modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
        if (label != null) {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                Text(label, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
                Text(value.toString(), color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontSmall)
            }
        }
        Slider(value = value, onValueChange = onValueChange, enabled = enabled, valueRange = valueRange, steps = steps)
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
    var draft by remember(value) { mutableStateOf(value?.toString().orEmpty()) }
    val field: @Composable () -> Unit = {
        OutlinedTextField(
            value = draft,
            onValueChange = { next ->
                draft = next
                val parsed = next.toDoubleOrNull()
                if (next.isBlank()) onValueChange(null)
                else if (parsed != null && (min == null || parsed >= min) && (max == null || parsed <= max)) onValueChange(parsed)
            },
            modifier = Modifier.fillMaxWidth(),
            enabled = enabled,
            placeholder = placeholder?.let { { Text(it) } },
            singleLine = true,
            shape = selfUIInputShape(),
            colors = selfUIInputColors(),
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
        )
    }
    if (label == null) field() else SelfUIField(label = label) { field() }
}

/** A native date picker that returns UTC epoch milliseconds like Material 3. */
@OptIn(ExperimentalMaterial3Api::class, SelfUIPreviewOnly::class)
@Composable
public fun SelfUIDateField(
    value: Long?,
    onValueChange: (Long?) -> Unit,
    modifier: Modifier = Modifier,
    label: String? = null,
    enabled: Boolean = true,
    initialOpen: Boolean = false,
): Unit {
    var open by remember(initialOpen) { mutableStateOf(initialOpen) }
    val display = value?.let { millis ->
        SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).apply {
            timeZone = TimeZone.getTimeZone("UTC")
        }.format(Date(millis))
    }.orEmpty()
    val field: @Composable () -> Unit = {
        OutlinedButton(
            onClick = { if (enabled) open = true },
            modifier = modifier.fillMaxWidth().heightIn(min = SelfUITokens.sizeControlDefault),
            enabled = enabled,
            shape = RoundedCornerShape(SelfUITokens.radiusControl),
            border = androidx.compose.foundation.BorderStroke(1.dp, SelfUIThemeColors.colorLineStrong),
            colors = androidx.compose.material3.ButtonDefaults.outlinedButtonColors(
                containerColor = SelfUIThemeColors.colorSurface,
                contentColor = SelfUIThemeColors.colorInk,
            ),
        ) {
            Text(display.ifBlank { "选择日期" }, modifier = Modifier.weight(1f))
            Text("▾", color = SelfUIThemeColors.colorMuted)
        }
    }
    if (label == null) field() else SelfUIField(label = label) { field() }
    if (open) {
        key(value) {
            val state = rememberDatePickerState(initialSelectedDateMillis = value)
            val confirm: @Composable () -> Unit = {
                TextButton(onClick = {
                    onValueChange(state.selectedDateMillis)
                    open = false
                }) { Text("确定") }
            }
            val cancel: @Composable () -> Unit = { TextButton(onClick = { open = false }) { Text("取消") } }
            if (LocalSelfUIPreviewOverlay.current != null) {
                SelfUIOverlayWindow({ open = false }) {
                    Surface(shape = DatePickerDefaults.shape, color = DatePickerDefaults.colors().containerColor) {
                        Column(Modifier.widthIn(max = 360.dp)) {
                            DatePicker(state = state, showModeToggle = false)
                            Row(Modifier.fillMaxWidth().padding(end = 12.dp, bottom = 8.dp), horizontalArrangement = Arrangement.End) {
                                cancel()
                                confirm()
                            }
                        }
                    }
                }
            } else {
                DatePickerDialog(onDismissRequest = { open = false }, confirmButton = confirm, dismissButton = cancel) {
                    DatePicker(state = state)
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
    OutlinedTextField(
        value = value,
        onValueChange = onValueChange,
        modifier = modifier.fillMaxWidth(),
        enabled = enabled,
        placeholder = { Text(placeholder) },
        leadingIcon = { Text("⌕", fontSize = SelfUITokens.fontLarge) },
        trailingIcon = if (value.isNotEmpty()) {
            { TextButton(onClick = { onValueChange("") }) { Text("清除") } }
        } else {
            null
        },
        singleLine = true,
        shape = selfUIInputShape(),
        colors = selfUIInputColors(),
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
        OutlinedTextField(
            value = value,
            onValueChange = onValueChange,
            modifier = modifier.fillMaxWidth(),
            enabled = enabled,
            readOnly = readOnly,
            placeholder = placeholder?.let { { Text(it) } },
            minLines = minLines,
            shape = selfUIInputShape(),
            colors = selfUIInputColors(),
        )
    }
    if (label == null) field() else SelfUIField(label = label) { field() }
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
        OutlinedTextField(
            value = value,
            onValueChange = onValueChange,
            modifier = modifier.fillMaxWidth(),
            enabled = enabled,
            minLines = minLines,
            shape = selfUIInputShape(),
            colors = selfUIInputColors(),
            textStyle = androidx.compose.ui.text.TextStyle(fontFamily = androidx.compose.ui.text.font.FontFamily.Monospace, fontSize = SelfUITokens.fontUi),
        )
    }
    if (label == null) field() else SelfUIField(label = label) { field() }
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
    SelfUIField(label = label) {
        Column(modifier = modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
            if (value.isNotEmpty()) {
                Row(horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
                    value.take(4).forEach { item ->
                        SelfUITag(item, onRemove = if (enabled) { { onValueChange(value - item) } } else null)
                    }
                    if (value.size > 4) SelfUIBadge("+${value.size - 4}")
                }
            }
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
                OutlinedTextField(
                    value = draft,
                    onValueChange = { draft = it },
                    modifier = Modifier.weight(1f),
                    enabled = enabled && (max == null || value.size < max),
                    placeholder = { Text(placeholder) },
                    singleLine = true,
                    shape = selfUIInputShape(),
                    colors = selfUIInputColors(),
                )
                TextButton(onClick = add, enabled = enabled && draft.isNotBlank()) { Text("添加") }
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
        Column(modifier = modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Box(modifier = Modifier.fillMaxWidth()) {
                OutlinedTextField(
                    value = value,
                    onValueChange = { onValueChange(it); expanded = true },
                    modifier = Modifier.fillMaxWidth(),
                    enabled = enabled,
                    placeholder = placeholder?.let { { Text(it) } },
                    singleLine = true,
                    shape = selfUIInputShape(),
                    colors = selfUIInputColors(),
                )
                if (LocalSelfUIPreviewOverlay.current == null) {
                    DropdownMenu(expanded = expanded && enabled && filtered.isNotEmpty(), onDismissRequest = { expanded = false }) {
                        filtered.forEach { option ->
                            DropdownMenuItem(
                                text = {
                                    Column {
                                        Text(option.label)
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
                SelfUISurface(modifier = Modifier.fillMaxWidth(), tone = SelfUISurfaceTone.RAISED, padding = SelfUISurfacePadding.SMALL) {
                    Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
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
    if (label == null) field() else SelfUIField(label = label) { field() }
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
                modifier = Modifier.fillMaxWidth().heightIn(min = SelfUITokens.sizeTouchTarget),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm),
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(file.name, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontUi)
                    Text("${(file.sizeBytes / 1024L).coerceAtLeast(1L)} KB", color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
                }
                if (onRemove != null) TextButton(onClick = { onRemove(index) }) { Text("移除") }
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
    OutlinedButton(
        onClick = { launcher.launch(mimeTypes) },
        modifier = modifier.heightIn(min = SelfUITokens.sizeTouchTarget),
        enabled = enabled,
    ) { Text(label) }
}

/** A large native file-target surface using the Android document picker. */
@Composable
public fun SelfUIFileDropzone(
    onFilesSelected: (List<Uri>) -> Unit,
    modifier: Modifier = Modifier,
    title: String = "选择或拖入文件",
    description: String = "PDF、图片、文本或其他文档",
    mimeTypes: Array<String> = arrayOf("*/*"),
    enabled: Boolean = true,
): Unit {
    val launcher = rememberLauncherForActivityResult(ActivityResultContracts.OpenMultipleDocuments()) { onFilesSelected(it) }
    Column(
        modifier = modifier
            .fillMaxWidth()
            .heightIn(min = 132.dp)
            .clip(RoundedCornerShape(SelfUITokens.radiusControl))
            .border(1.dp, SelfUIThemeColors.colorLineStrong, RoundedCornerShape(SelfUITokens.radiusControl))
            .background(SelfUIThemeColors.colorSurfaceSoft)
            .clickable(enabled = enabled) { launcher.launch(mimeTypes) }
            .padding(SelfUITokens.spaceXl),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        Text("＋", color = SelfUIThemeColors.colorAccentInk, fontSize = SelfUITokens.fontHeading)
        Text(title, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontUi, fontWeight = androidx.compose.ui.text.font.FontWeight(SelfUITokens.weightLabel))
        Text(description, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
    }
}

/** A native color picker using explicit swatch semantics. */
@Composable
public fun SelfUIColorSwatchGroup(
    value: String,
    options: List<SelfUIColorOption>,
    onValueChange: (String) -> Unit,
    modifier: Modifier = Modifier,
    label: String = "颜色选择",
    enabled: Boolean = true,
): Unit {
    Column(modifier = modifier, verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
        Text(label, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
        Row(horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
            options.forEach { option ->
                Box(
                    modifier = Modifier
                        .size(SelfUITokens.sizeTouchTarget)
                        .clip(CircleShape)
                        .clickable(enabled = enabled && !option.disabled) { onValueChange(option.value) }
                        .semantics { contentDescription = option.label },
                    contentAlignment = Alignment.Center,
                ) {
                    Box(
                        modifier = Modifier
                            .size(28.dp)
                            .clip(CircleShape)
                            .background(option.color)
                            .border(if (option.value == value) 3.dp else 1.dp, if (option.value == value) SelfUIThemeColors.colorInk else SelfUIThemeColors.colorLine, CircleShape),
                    )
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
        text = if (dark) "浅色模式" else "深色模式",
        onClick = onToggle,
        modifier = modifier,
        variant = SelfUIButtonVariant.SECONDARY,
    )
}
