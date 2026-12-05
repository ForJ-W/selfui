import SwiftUI
#if os(macOS)
import AppKit
#elseif os(iOS)
import UIKit
#endif

@MainActor func selfUIAnnounce(_ text: String, isError: Bool = false) {
    guard !text.isEmpty else { return }
    #if os(macOS)
    // AppKit delivers this request only to interested assistive applications.
    NSAccessibility.post(element: NSApplication.shared, notification: .announcementRequested,
        userInfo: [.announcement: text, .priority: (isError ? NSAccessibilityPriorityLevel.high : .medium).rawValue])
    #elseif os(iOS)
    if UIAccessibility.isVoiceOverRunning { UIAccessibility.post(notification: .announcement, argument: text) }
    #endif
}
