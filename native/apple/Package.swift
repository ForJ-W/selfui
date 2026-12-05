// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "SelfUI",
    platforms: [
        .iOS(.v16),
        .macOS(.v13),
    ],
    products: [
        .library(name: "SelfUI", targets: ["SelfUI"]),
    ],
    dependencies: [
        .package(url: "https://github.com/swiftlang/swift-markdown.git", exact: "0.6.0"),
    ],
    targets: [
        .target(name: "SelfUI", dependencies: [.product(name: "Markdown", package: "swift-markdown")]),
        .testTarget(name: "SelfUITests", dependencies: ["SelfUI"]),
    ]
)
