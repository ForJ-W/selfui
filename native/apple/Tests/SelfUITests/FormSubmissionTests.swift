import Foundation
import XCTest
#if os(Linux)
@testable import SelfUIFormRules
#else
@testable import SelfUI
#endif

final class FormSubmissionTests: XCTestCase {
    private struct Corpus: Decodable {
        struct Option: Decodable { let value, label: String; let disabled: Bool? }
        struct Sample: Decodable {
            let name, kind: String
            let initial, draft, expected: String?
            let required, disabled, fraction: Bool?
            let min, max: Double?
        }
        let options: [Option]
        let cases: [Sample]
    }

    func testNativeSubmissionCorpus() throws {
        let corpus = try JSONDecoder().decode(Corpus.self, from: Data(selfUIFormCorpus.utf8))
        let options = corpus.options.map { SelfUISelectOption($0.value, label: $0.label, isDisabled: $0.disabled ?? false) }
        XCTAssertFalse(corpus.cases.isEmpty)
        for sample in corpus.cases {
            let field = SelfUIFormField(name: "field", label: "字段", kind: try XCTUnwrap(SelfUIFormFieldKind(rawValue: sample.kind)),
                                        isRequired: sample.required ?? false, value: sample.initial ?? "", isDisabled: sample.disabled ?? false,
                                        options: options, minimum: sample.min, maximum: sample.max, allowsFraction: sample.fraction ?? false)
            let value = field.resolvedValue(sample.draft)
            XCTAssertEqual(field.validationError(for: value) == nil ? value : nil, sample.expected, sample.name)
        }
    }
}
