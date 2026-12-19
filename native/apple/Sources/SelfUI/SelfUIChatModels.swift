import SwiftUI
import Foundation

/// One host-owned chat attachment.
public struct SelfUIChatAttachment: Identifiable {
    public let id: String
    public var name: String
    public var sizeBytes: Int64
    public var mimeType: String?
    public var url: URL?
    public var image: Image?
    public var sampleCover: String?
    public var detail: String?

    public init(
        name: String,
        sizeBytes: Int64 = 0,
        mimeType: String? = nil,
        url: URL? = nil,
        image: Image? = nil,
        sampleCover: String? = nil,
        detail: String? = nil
    ) {
        self.id = "\(name)\u{1f}\(sizeBytes)\u{1f}\(url?.absoluteString ?? "")\u{1f}\(sampleCover ?? "")"
        self.name = name
        self.sizeBytes = sizeBytes
        self.mimeType = mimeType
        self.url = url
        self.image = image
        self.sampleCover = sampleCover
        self.detail = detail
    }
}

/// One semantic chat message.
public struct SelfUIChatMessageData: Identifiable {
    public let id: String
    public var role: SelfUIChatRole
    public var content: String
    public var author: String?
    public var timestamp: String?
    public var status: SelfUIActivityStatus
    public var attachments: [SelfUIChatAttachment]

    public init(
        id: String,
        role: SelfUIChatRole,
        content: String,
        author: String? = nil,
        timestamp: String? = nil,
        status: SelfUIActivityStatus = .complete,
        attachments: [SelfUIChatAttachment] = []
    ) {
        self.id = id
        self.role = role
        self.content = content
        self.author = author
        self.timestamp = timestamp
        self.status = status
        self.attachments = attachments
    }
}

public struct SelfUIChatSession: Identifiable {
    public let id: String
    public var title: String
    public var subtitle: String?
    public var meta: String?
    public var isActive: Bool
    public var unread: Int

    public init(
        id: String,
        title: String,
        subtitle: String? = nil,
        meta: String? = nil,
        isActive: Bool = false,
        unread: Int = 0
    ) {
        self.id = id
        self.title = title
        self.subtitle = subtitle
        self.meta = meta
        self.isActive = isActive
        self.unread = unread
    }
}

public struct SelfUIChatSessionGroup: Identifiable {
    public let id: String
    public var title: String
    public var sessions: [SelfUIChatSession]
    public var emptyLabel: String?
    public var icon: SelfUIIconKind?
    public var trailingIcons: [SelfUIIconKind]
    public var collapsible: Bool
    public var subgroups: [SelfUIChatSessionGroup]

    public init(
        title: String,
        sessions: [SelfUIChatSession],
        emptyLabel: String? = nil,
        icon: SelfUIIconKind? = nil,
        trailingIcons: [SelfUIIconKind] = [],
        collapsible: Bool = false,
        subgroups: [SelfUIChatSessionGroup] = []
    ) {
        self.id = title
        self.title = title
        self.sessions = sessions
        self.emptyLabel = emptyLabel
        self.icon = icon
        self.trailingIcons = trailingIcons
        self.collapsible = collapsible
        self.subgroups = subgroups
    }
}

public struct SelfUIChatFollowUp: Identifiable {
    public let id: String
    public var label: String
    public var description: String?
    public var action: () -> Void

    public init(_ label: String, description: String? = nil, action: @escaping () -> Void = {}) {
        self.id = label
        self.label = label
        self.description = description
        self.action = action
    }
}

public struct SelfUIChatPlanItem: Identifiable {
    public let id: String
    public var title: String
    public var description: String?
    public var status: SelfUIActivityStatus

    public init(_ title: String, description: String? = nil, status: SelfUIActivityStatus = .pending) {
        self.id = title
        self.title = title
        self.description = description
        self.status = status
    }
}

public struct SelfUIChatToolDetail: Identifiable {
    public let id: String
    public var title: String
    public var detail: String

    public init(_ title: String, detail: String) {
        self.id = title
        self.title = title
        self.detail = detail
    }
}

public struct SelfUIChatCommand {
    public var command: String
    public var output: String?
    public var exitCode: Int?
    public var status: SelfUIActivityStatus

    public init(
        _ command: String,
        output: String? = nil,
        exitCode: Int? = nil,
        status: SelfUIActivityStatus = .pending
    ) {
        self.command = command
        self.output = output
        self.exitCode = exitCode
        self.status = status
    }
}

public struct SelfUIChatFileChange: Identifiable, Sendable {
    public let id: String
    public var path: String
    public var status: String
    public var additions: Int
    public var deletions: Int
    public var patch: String?

    public init(
        path: String,
        status: String = "modified",
        additions: Int = 0,
        deletions: Int = 0,
        patch: String? = nil
    ) {
        self.id = path
        self.path = path
        self.status = status
        self.additions = additions
        self.deletions = deletions
        self.patch = patch
    }
}

public struct SelfUIChatApprovalRequest {
    public var title: String
    public var description: String
    public var command: String?
    public var status: SelfUIActivityStatus

    public init(title: String, description: String, command: String? = nil, status: SelfUIActivityStatus = .blocked) {
        self.title = title
        self.description = description
        self.command = command
        self.status = status
    }
}

public struct SelfUIChatChoice: Identifiable {
    public let id: String
    public var label: String
    public var description: String?

    public init(_ value: String, label: String, description: String? = nil) {
        self.id = value
        self.label = label
        self.description = description
    }
}

public struct SelfUIChatVoiceState {
    public var isAvailable: Bool
    public var isRecording: Bool
    public var isPaused: Bool
    public var durationMs: Int64
    public var levels: [Float]

    public init(
        isAvailable: Bool = true,
        isRecording: Bool = false,
        isPaused: Bool = false,
        durationMs: Int64 = 0,
        levels: [Float] = []
    ) {
        self.isAvailable = isAvailable
        self.isRecording = isRecording
        self.isPaused = isPaused
        self.durationMs = durationMs
        self.levels = levels
    }
}
