import XCTest
@testable import SelfUI

final class ContractsTests: XCTestCase {
    func testGeneratedContractsRemainStable() {
        XCTAssertEqual(SelfUITokens.contractVersion, "1.0.0")
        XCTAssertEqual(
            SelfUIControlSize.allCases.map(\.rawValue),
            ["small", "default", "large"]
        )
        XCTAssertEqual(
            SelfUIButtonVariant.allCases.map(\.rawValue),
            ["primary", "secondary", "ghost", "danger"]
        )
        XCTAssertEqual(SelfUITokens.Size.touchTarget, 44)
    }
}
