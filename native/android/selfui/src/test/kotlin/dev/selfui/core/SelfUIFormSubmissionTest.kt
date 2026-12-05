package dev.selfui.core

import com.google.gson.JsonParser
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import java.util.Locale

class SelfUIFormSubmissionTest {
    @Test fun sharedNativeSubmissionCorpus() {
        val corpus = checkNotNull(javaClass.getResourceAsStream("/form-submission.json")).bufferedReader().use { JsonParser.parseReader(it).asJsonObject }
        val options = corpus.getAsJsonArray("options").map { element -> element.asJsonObject.let {
            SelfUISelectOption(it["value"].asString, it["label"].asString, it["disabled"]?.asBoolean ?: false)
        } }
        val cases = corpus.getAsJsonArray("cases")
        assertTrue(cases.size() > 0)
        for (entry in cases) {
            val row = entry.asJsonObject
            val field = SelfUIFormField("field", "字段", SelfUIFormFieldKind.valueOf(row["kind"].asString.uppercase(Locale.ROOT)),
                required = row["required"]?.asBoolean ?: false, value = row["initial"]?.asString.orEmpty(),
                disabled = row["disabled"]?.asBoolean ?: false, options = options, minimum = row["min"]?.asDouble,
                maximum = row["max"]?.asDouble, allowsFraction = row["fraction"]?.asBoolean ?: false)
            val value = field.resolvedValue(row["draft"]?.asString)
            assertEquals(row["name"].asString, row["expected"].takeUnless { it.isJsonNull }?.asString,
                value.takeIf { field.validationError(it) == null })
        }
    }
}
