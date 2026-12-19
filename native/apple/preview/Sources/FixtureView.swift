import CoreGraphics
import Foundation
@_spi(Preview) import SelfUI
import SwiftUI
#if os(macOS)
import AppKit
#elseif os(iOS)
import UIKit
#endif

private let previewSpace = SelfUIPreviewSurface.space

enum PreviewTarget: String {
    case affix = "affix", autocomplete = "autocomplete", carousel = "carousel", codeEditor = "code-editor"
    case collapse = "collapse", colorSwatchGroup = "color-swatch-group", dataTable = "data-table"
    case disclosure = "disclosure", feedbackProvider = "feedback-provider", fileDropzone = "file-dropzone"
    case filePicker = "file-picker", gradientText = "gradient-text", icon = "icon"
    case imageViewer = "image-viewer", infiniteList = "infinite-list", inlineAlert = "inline-alert"
    case numberField = "number-field", pageLoading = "page-loading", popover = "popover"
    case radioGroup = "radio-group", resultState = "result-state", selectedFiles = "selected-files"
    case skeleton = "skeleton", slider = "slider", spinner = "spinner"
    case surface = "surface", tagInput = "tag-input", textField = "text-field"
    case themeModeButton = "theme-mode-button", toastProvider = "toast-provider", tooltip = "tooltip"
    case appShellAccountPanel = "app-shell-account-panel", dataWorkspace = "data-workspace", formGrid = "form-grid"
    case inlineNote = "inline-note", metadataSummary = "metadata-summary", recordList = "record-list"
    case recordRow = "record-row", resourceBrowserLayout = "resource-browser-layout", resourceIcon = "resource-icon"
    case resourcePreview = "resource-preview", resourceWorkspace = "resource-workspace", authLoadingScreen = "auth-loading-screen"
    case chatActivityIcon = "chat-activity-icon", chatComposerPlanButton = "chat-composer-plan-button", chatComposerReferences = "chat-composer-references"
    case chatMarkdown = "chat-markdown", chatPageNotice = "chat-page-notice", chatRetryButton = "chat-retry-button"
    case chatSidebarToggle = "chat-sidebar-toggle", chatTurn = "chat-turn", chatVoiceStartIcon = "chat-voice-start-icon"
    case button, signIn = "sign-in", input, toggle = "switch", checkbox, checkboxField = "checkbox-field"
    case badge, tag, avatar, emptyState = "empty-state", keyValue = "key-value", statistic, progress, meter
    case authSettings = "auth-settings", accountSettings = "account-settings", chat
    case textarea, field, searchField = "search-field", card, pageHeader = "page-header", loadingRows = "loading-rows"
    case errorNotice = "error-notice", timeline, capabilityStatusList = "capability-status-list", table
    case authLayout = "auth-layout", authDivider = "auth-divider", passwordInput = "password-input"
    case authProgress = "auth-progress", authError = "auth-error", loadState = "load-state", toolbar
    case checkboxGroup = "checkbox-group", breadcrumbs, pagination, navGroup = "nav-group"
    case segmentedControl = "segmented-control", tabs, resourceList = "resource-list", pageTransition = "page-transition", errorBoundary = "error-boundary"
    case chatHeader = "chat-header", chatUserMessage = "chat-user-message", chatThread = "chat-thread"
    case chatMessage = "chat-message", chatContent = "chat-content", chatResponse = "chat-response"
    case chatThinking = "chat-thinking", chatPlan = "chat-plan", chatActivity = "chat-activity"
    case chatCommandOutput = "chat-command-output", chatRunNotice = "chat-run-notice", chatVoiceWaveform = "chat-voice-waveform"
    case chatApproval = "chat-approval", chatMessageQueue = "chat-message-queue", chatComposer = "chat-composer"
    case copyValue = "copy-value", codeBlock = "code-block", appShell = "app-shell", dialog, confirmDialog = "confirm-dialog"
    case scrollArea = "scroll-area", sandboxPreview = "sandbox-preview", chatFollowUps = "chat-follow-ups"
    case chatFileDiff = "chat-file-diff", chatChangeSummary = "chat-change-summary", chatFileReview = "chat-file-review"
    case chatActivityViewButton = "chat-activity-view-button"
    case select, dateField = "date-field", actionMenu = "action-menu", formDialog = "form-dialog", secretDialog = "secret-dialog"
    case accountPasswordDialog = "account-password-dialog", accountOAuthDialog = "account-oauth-dialog"
    case chatWorkspace = "chat-workspace", chatHeaderActions = "chat-header-actions", chatReplyActions = "chat-reply-actions"
    case chatCommandActivity = "chat-command-activity", chatImageActivity = "chat-image-activity", chatPlanProposal = "chat-plan-proposal"
    case chatTaskRun = "chat-task-run", chatExecutionGroup = "chat-execution-group", chatToolCall = "chat-tool-call"
    case chatExploration = "chat-exploration", chatToolDetails = "chat-tool-details", chatProjectDialog = "chat-project-dialog"
    case chatComposerSelect = "chat-composer-select", chatAttachments = "chat-attachments", chatAttachmentPreview = "chat-attachment-preview"
    case chatVoiceSession = "chat-voice-session", chatVoiceButton = "chat-voice-button", chatVoiceControls = "chat-voice-controls"
    case chatComposerDictationButton = "chat-composer-dictation-button", chatComposerAttachmentsMenu = "chat-composer-attachments-menu"
    case chatComposerSpeedPicker = "chat-composer-speed-picker", chatComposerMenu = "chat-composer-menu", chatComposerModelPicker = "chat-composer-model-picker"
    case chatComposerRunActions = "chat-composer-run-actions", chatInlineMessageEdit = "chat-inline-message-edit", chatLanding = "chat-landing"
    case chatMessageActions = "chat-message-actions", chatArtifactPanel = "chat-artifact-panel", chatSessionNavigation = "chat-session-navigation"
    case chatHistorySidebar = "chat-history-sidebar", chatConversationSidebar = "chat-conversation-sidebar", chatFileList = "chat-file-list"
}

extension PreviewTarget: CaseIterable, Identifiable {
    var id: String { rawValue }
}

struct PreviewInput: Decodable {
    let type: String
    let phase: String?
    let x: Double?
    let y: Double?
    let text: String?
    let key: String?
}

enum Action: CaseIterable, Hashable {
    case count, ghost, danger, reset, username, password, visibility, submit, retry, back
    case switchValue, toggleEmpty, advance, resetProgress, input, togglePolicy, issuer, client, verify, savePolicy
    case sendChat
    case demoEdit, toggleDemo, nextStep, loadStart, loadSuccess, loadError, togglePassword, clearDemoText
    case firstChoice, secondChoice, previousPage, nextPage, checkFirst, checkSecond, toggleNav, failDemo, recoverDemo
    case approveChat, denyChat, resetApproval, queueFirst, queueSecond, queueThird, enqueueSample, nextQueued
    case copyPreview, shellAccount, shellToolbar, openPreviewOverlay, dismissPreviewOverlay, confirmPreviewOverlay
    case scrollViewport, sandboxReload, sandboxCount, pickPreviewSummary, pickPreviewExample, retainPreviewFiles, revertPreviewFiles
}

private struct Regions: PreferenceKey {
    static let defaultValue: [Action: CGRect] = [:]
    static func reduce(value: inout [Action: CGRect], nextValue: () -> [Action: CGRect]) {
        value.merge(nextValue(), uniquingKeysWith: { _, new in new })
    }
}

@MainActor
final class PreviewState: ObservableObject {
    private enum Hit: Equatable {
        case legacy(Action)
        case native(String, CGRect)
    }

    let target: PreviewTarget
    let stateId: String
    @Published fileprivate var count = 0
    @Published fileprivate var username = ""
    @Published fileprivate var password = ""
    @Published fileprivate var visible = false
    @Published fileprivate var signedIn = false
    @Published fileprivate var failure = false
    @Published var selected: Action?
    @Published var input = ""
    @Published var checked = false
    @Published var demoText = ""
    @Published var demoActive = false
    @Published var demoStep = 1
    @Published var demoPage = 2
    @Published var demoChoice = "details"
    @Published var demoChecks: Set<String> = ["email"]
    @Published var demoNavExpanded = true
    @Published var demoPasswordVisible = false
    @Published var demoLoad = SelfUILoadingState.loading
    @Published var progress = 40
    @Published var policy = true
    @Published var issuer = "https://identity.example.test"
    @Published var client = "selfui-preview"
    @Published var report = ""
    @Published var previewScrollItem = 0
    @Published var sandboxCount = 0
    @Published var sandboxReloads = 0
    private var scrollDrag: (y: CGFloat, item: Int)?
    @Published var invalidReport = false
    @Published var draft = ""
    @Published var chatProject = previewChatProjects[0].id
    @Published var draftChatProject: String?
    @Published var chatProjectOpen = false
    @Published var messages = previewChatHistory
    @Published var queued: [SelfUIChatMessageData] = []
    @Published var chatPhase = SelfUIActivityStatus.pending
    @Published var sentText = ""
    @Published var composerPlan = false
    @Published var composerReference = true
    @Published var chatModel = "selfui-high"
    @Published var activeChatSession = "current"
    @Published var ssoEnabled = true
    @Published var authScopes = "openid profile email"
    @Published var authClientMethod: String? = "post"
    @Published var pkceMethod: String? = "s256"
    private var messageSequence = 0
    fileprivate var regions: [Action: CGRect] = [:]
    fileprivate var tracked: [String: CGRect] = [:]
    fileprivate var interactions: [SelfUIPreviewInteraction] = []
    @Published fileprivate var activeField: String?

    private var trackedActions: [(String, Action)] {
        switch target {
        case .authSettings: [("auth-policy", .togglePolicy)]
        case .copyValue: [("copy-value", .copyPreview)]
        case .codeBlock: [("copy-code", .copyPreview)]
        case .appShell: [("shell-nav:overview", .firstChoice), ("shell-nav:releases", .secondChoice), ("shell-account", .shellAccount)]
        case .dialog: demoActive ? [("modal-close", .dismissPreviewOverlay)] : []
        case .confirmDialog: demoActive ? [("modal-cancel", .dismissPreviewOverlay), ("modal-confirm", .confirmPreviewOverlay)] : []
        case .sandboxPreview: [("sandbox-reload", .sandboxReload)]
        case .chatFollowUps: [("follow-up:补充回归测试", .pickPreviewSummary), ("follow-up:解释修改差异", .pickPreviewExample)]
        case .chatFileReview: [("review-files-accept", .retainPreviewFiles), ("review-files-revert", .revertPreviewFiles)]
        case .chatActivityViewButton: [("activity-view", .toggleDemo)]
        case .passwordInput: [("password-visibility", .togglePassword), ("password-text", .demoEdit)]
        case .searchField: [("search-clear", .clearDemoText), ("search-text", .demoEdit)]
        case .toolbar: [("toolbar:切换筛选", .toggleDemo)]
        case .errorNotice: [("core-retry", .toggleDemo)]
        case .loadState: [("load-retry", .loadSuccess)]
        case .checkboxGroup: [("checkbox:alpha", .checkFirst), ("checkbox:beta", .checkSecond)]
        case .breadcrumbs: [("crumb:工作区", .firstChoice)]
        case .pagination: [("page-previous", .previousPage), ("page-next", .nextPage)]
        case .navGroup: [("nav-title", .toggleNav), ("nav:alpha", .firstChoice), ("nav:beta", .secondChoice)]
        case .tabs: [("tab:alpha", .firstChoice), ("tab:beta", .secondChoice)]
        case .resourceList: [("resource:alpha", .firstChoice), ("resource:beta", .secondChoice)]
        case .errorBoundary: [("boundary-retry", .recoverDemo)]
        case .chatActivity: [("chat-activity-header", .toggleDemo)]
        case .chatApproval: [("chat-approve", .approveChat), ("chat-deny", .denyChat)]
        case .chat, .chatMessageQueue:
            (target == .chat ? [("chat-approve", Action.approveChat), ("chat-deny", .denyChat)] : [])
            + zip(queued, [Action.queueFirst, .queueSecond, .queueThird]).map { ("chat-remove:\($0.0.id)", $0.1) }
        default: []
        }
    }
    private var pressed: Hit?
    private var caret = 0

    init(_ target: PreviewTarget, stateId: String = "default") {
        self.target = target
        self.stateId = stateId
        if target == .textarea { demoText = "示例内容" }
        if target == .field { demoText = "workspace" }
        if target == .toggle { checked = stateId != "off" }
        if target == .checkbox || target == .checkboxField { checked = stateId != "unchecked" }
        if target == .checkboxGroup && stateId == "multi" { demoChecks = ["email", "webhook"] }
        if target == .emptyState && stateId == "loaded" { checked = true }
        if target == .tabs { demoChoice = stateId == "access" ? "access" : "details" }
        if target == .segmentedControl { demoChoice = stateId == "active" ? "active" : "details" }
        if target == .appShell { demoChoice = stateId == "members" ? "beta" : "alpha" }
        if target == .pagination { demoPage = stateId == "page-3" ? 3 : 2 }
        if target == .pageTransition && stateId == "step-2" { demoActive = true }
        if target == .navGroup { demoNavExpanded = stateId != "collapsed" }
        if target == .errorBoundary && stateId == "failed" { demoActive = true }
        if target == .loadState {
            demoLoad = stateId == "loading" ? .loading : stateId == "error" ? .error : .success
        }
        if target == .passwordInput {
            demoText = "SelfUI-demo"
            if stateId == "visible" { demoPasswordVisible = true }
        }
        if target == .signIn {
            if stateId == "signed-in" {
                signedIn = true
            } else if stateId == "error" {
                failure = true
            }
        }
        if target == .authSettings {
            demoNavExpanded = false
            issuer = "https://identity.example.test/.well-known/openid-configuration"
            client = "selfui-lab"
            if stateId == "verified" {
                report = "连接验证成功（合成结果）"
                invalidReport = false
            }
        }
        if target == .dialog || target == .confirmDialog {
            demoActive = stateId == "open"
        }
        if target == .chat {
            if stateId == "approval" {
                chatPhase = .blocked
            } else if stateId == "plan" {
                demoActive = true
                chatPhase = .complete
            }
        }
        if target == .chatApproval && stateId == "approved" {
            chatPhase = .complete
        }
        if target == .chatActivity {
            demoActive = stateId != "collapsed"
        }
        if target == .chatActivityViewButton {
            demoActive = true
        }
        if target == .chatComposer && stateId == "draft" {
            draft = "请核对多端组件对齐状态。"
        }
        if target == .chatMessageQueue {
            queued = [.init(id: "first", role: .user, content: "对比两个演示项目。"), .init(id: "second", role: .user, content: "列出工作区说明。")]
        }
    }

    func activate(_ action: Action) {
        switch action {
        case .count, .ghost, .danger: count += 1
        case .reset: count = 0
        case .username, .password, .input, .issuer, .client, .demoEdit:
            selected = action
            caret = editor(for: action)?.wrappedValue.count ?? 0
        case .visibility: visible.toggle(); selected = nil
        case .submit:
            signedIn = username == "demo" && password == "selfui"
            failure = !signedIn
            if signedIn { selected = nil; pressed = nil }
        case .retry: failure = false
        case .back:
            signedIn = false
            failure = false
            username = ""
            password = ""
            visible = false
            selected = nil
        case .switchValue, .toggleEmpty: checked.toggle()
        case .advance: progress = min(100, progress + 20)
        case .resetProgress: progress = 40
        case .togglePolicy: policy.toggle(); report = ""; selected = nil
        case .verify, .savePolicy:
            let url = URL(string: issuer)
            let valid = url?.scheme == "https" && (url?.host?.isEmpty == false) && !client.trimmingCharacters(in: .whitespaces).isEmpty
            invalidReport = (action == .verify || policy) && !valid
            report = invalidReport ? "请填写 HTTPS 签发者地址和客户端 ID。" : action == .verify ? "本地格式验证通过。" : "已保存演示设置。"
            selected = nil
        case .toggleDemo: demoActive.toggle()
        case .nextStep: demoStep = demoStep % 3 + 1
        case .loadStart: demoLoad = .loading
        case .loadSuccess: demoLoad = .success
        case .loadError: demoLoad = .error
        case .togglePassword: demoPasswordVisible.toggle()
        case .clearDemoText: demoText = ""; caret = 0
        case .firstChoice: demoChoice = "alpha"
        case .secondChoice: demoChoice = "beta"
        case .previousPage: demoPage = max(1, demoPage - 1)
        case .nextPage: demoPage = min(3, demoPage + 1)
        case .checkFirst, .checkSecond:
            let option = action == .checkFirst ? "alpha" : "beta"
            if demoChecks.contains(option) { demoChecks.remove(option) } else { demoChecks.insert(option) }
        case .toggleNav: demoNavExpanded.toggle()
        case .failDemo: demoActive = true
        case .recoverDemo: demoActive = false
        case .sendChat:
            let submitted = draft.trimmingCharacters(in: .whitespacesAndNewlines)
            if submitChat(submitted) { draft = ""; caret = 0 }
        case .approveChat, .denyChat:
            guard target == .chatApproval || chatPhase == .blocked else { return }
            let approved = action == .approveChat
            chatPhase = approved ? .complete : .failed
            if target == .chat {
                messageSequence += 1
                messages = Array((messages + [.init(id: "answer-\(messageSequence)", role: .assistant,
                    content: approved ? previewChatAnswer : "已取消本地演示任务。", status: chatPhase)]).suffix(2))
            }
        case .copyPreview:
            report = "已复制到当前演示：\n\(target == .copyValue ? previewCopyValue : previewCodeValue)"
        case .shellAccount, .shellToolbar: demoChoice = "account"
        case .openPreviewOverlay: demoActive = true; report = ""
        case .dismissPreviewOverlay:
            demoActive = false
            report = target == .confirmDialog ? "操作已取消" : "已关闭详情"
        case .confirmPreviewOverlay: demoActive = false; report = "已移除示例"
        case .scrollViewport: break // The viewport receives drags, never button activation.
        case .sandboxReload: sandboxReloads += 1; sandboxCount = 0
        case .sandboxCount: sandboxCount += 1
        case .pickPreviewSummary: report = "已选：查看摘要"
        case .pickPreviewExample: report = "已选：补充示例"
        case .retainPreviewFiles: report = "已保留演示变更。没有写入文件。"
        case .revertPreviewFiles: report = "已还原演示变更。没有写入文件。"
        case .resetApproval: chatPhase = .pending
        case .queueFirst, .queueSecond, .queueThird:
            let position = action == .queueFirst ? 0 : action == .queueSecond ? 1 : 2
            if queued.indices.contains(position) { queued.remove(at: position) }
        case .enqueueSample:
            if queued.count < 3 { appendQueued("请补充示例摘要。") }
        case .nextQueued:
            guard chatPhase != .blocked, let next = queued.first else { return }
            queued.removeFirst()
            _ = submitChat(next.content)
        }
    }

    private func appendQueued(_ text: String) {
        messageSequence += 1
        queued.append(.init(id: "queue-\(messageSequence)", role: .user, content: text))
    }

    private func submitChat(_ text: String) -> Bool {
        guard !text.isEmpty else { return false }
        if target == .chatComposer { sentText = text; return true }
        if chatPhase == .blocked {
            guard queued.count < 2 else { return false }
            appendQueued(text)
        } else {
            messageSequence += 1
            messages = Array((messages + [.init(id: "prompt-\(messageSequence)", role: .user, content: text)]).suffix(2))
            chatPhase = .blocked
        }
        return true
    }

    private func editor(for action: Action) -> Binding<String>? {
        let path: ReferenceWritableKeyPath<PreviewState, String>
        switch action {
        case .username: path = \.username
        case .password: path = \.password
        case .input: path = \.input
        case .issuer where policy: path = \.issuer
        case .client where policy: path = \.client
        case .demoEdit: path = \.demoText
        default: return nil
        }
        return Binding(get: { self[keyPath: path] }, set: { self[keyPath: path] = $0 })
    }

    func handle(_ input: PreviewInput) {
        if input.type == "pointer" {
            if input.phase == "cancel" { pressed = nil; scrollDrag = nil; return }
            guard let x = input.x, let y = input.y, (0...1).contains(x), (0...1).contains(y) else { return }
            let point = CGPoint(x: x * Double(PreviewCapture.width), y: y * Double(PreviewCapture.height))
            if target == .scrollArea {
                if input.phase == "down" {
                    scrollDrag = regions[.scrollViewport]?.contains(point) == true ? (point.y, previewScrollItem) : nil
                } else if let start = scrollDrag, input.phase == "move" || input.phase == "up" {
                    // The SwiftUI list scrolls by its own row IDs. A gesture
                    // that began outside this viewport never moves the list.
                    let next = min(18, max(0, start.item + Int((start.y - point.y) / 36)))
                    if previewScrollItem != next { previewScrollItem = next }
                    if input.phase == "up" { scrollDrag = nil }
                }
                return
            }
            let modal = chatProjectOpen || interactions.contains(where: \.isModal)
            let scoped = interactions.filter { $0.isModal == modal }
            let hit: Hit?
            if let native = scoped.filter({ $0.bounds.contains(point) && ($0.activate != nil || $0.text != nil) })
                .min(by: { $0.bounds.width * $0.bounds.height < $1.bounds.width * $1.bounds.height }) {
                hit = .native(native.id, native.bounds)
            } else if modal {
                hit = nil // The preview modal absorbs all background input.
            } else if target == .segmentedControl, let segments = tracked["segments"], segments.contains(point) {
                // Two equally sized, enabled segments in this fixture, in visual order.
                hit = .legacy(point.x < segments.midX ? .firstChoice : .secondChoice)
            } else {
                let legacy = trackedActions.first { tracked[$0.0]?.contains(point) == true }?.1
                    ?? (!demoActive || (target != .dialog && target != .confirmDialog)
                        ? Action.allCases.first { regions[$0]?.contains(point) == true } : nil)
                hit = legacy.map(Hit.legacy)
            }
            if input.phase == "down" { pressed = hit }
            if input.phase == "up" {
                defer { pressed = nil }
                guard hit == pressed else { return }
                switch hit {
                case .native(let id, let bounds):
                    guard let interaction = scoped.first(where: { $0.id == id && $0.bounds == bounds }) else { return }
                    selected = nil
                    if let text = interaction.text {
                        activeField = id
                        caret = text.wrappedValue.count
                    } else {
                        activeField = nil
                        interaction.activate?()
                    }
                case .legacy(let action):
                    activeField = nil
                    if editor(for: action) == nil { selected = nil }
                    activate(action)
                case nil:
                    activeField = nil
                    selected = nil
                }
            }
            return
        }
        if let activeField {
            let modal = chatProjectOpen || interactions.contains(where: \.isModal)
            guard let interaction = interactions.first(where: { $0.id == activeField && $0.isModal == modal }),
                  let editor = interaction.text else { self.activeField = nil; return }
            if input.type == "key", input.key == "Enter", let submit = interaction.submit {
                submit()
            } else {
                edit(input, in: editor, allowsLineBreak: interaction.allowsLineBreak)
            }
            return
        }
        // Neither a pending submit nor a legacy editor may receive input while
        // a preview-scoped SwiftUI modal is in front of it.
        guard !signedIn, !interactions.contains(where: \.isModal), !chatProjectOpen else { return }
        if input.type == "key", input.key == "Enter", target != .textarea {
            if target == .signIn { activate(.submit) }
            if target == .chat || target == .chatComposer { activate(.sendChat) }
            return
        }
        guard let selected, let editor = editor(for: selected) else { return }
        edit(input, in: editor, allowsLineBreak: target == .textarea)
    }

    private func edit(_ input: PreviewInput, in editor: Binding<String>, allowsLineBreak: Bool) {
        var value = Array(editor.wrappedValue)
        caret = min(caret, value.count)
        if input.type == "text", let text = input.text, !text.isEmpty, text.utf16.count <= 128,
           !text.unicodeScalars.contains(where: { CharacterSet.controlCharacters.contains($0) }),
           String(value).utf16.count + text.utf16.count <= 128 {
            value.insert(contentsOf: text, at: caret)
            caret += text.count
        } else if input.type == "key" {
            switch input.key {
            case "Enter" where allowsLineBreak && editor.wrappedValue.utf16.count < 128:
                value.insert("\n", at: caret); caret += 1
            case "Backspace" where caret > 0: caret -= 1; value.remove(at: caret)
            case "ArrowLeft": caret = max(0, caret - 1)
            case "ArrowRight": caret = min(value.count, caret + 1)
            default: return
            }
        } else { return }
        editor.wrappedValue = String(value)
    }
}

@MainActor
struct FixtureView: View {
    @ObservedObject var state: PreviewState
    var captureSize: CGSize? = nil
    @Environment(\.selfUITheme) var theme

    var platform: String {
        #if os(macOS)
        "macOS"
        #else
        "iOS"
        #endif
    }

    var body: some View {
        Group {
            switch state.target {
            case .button: buttons
            case .signIn: signIn
            case .authSettings: authSettings
            case .accountSettings, .accountPasswordDialog, .accountOAuthDialog:
                AccountControlFixture(target: state.target, platform: platform, stateId: state.stateId)
            case .affix, .autocomplete, .carousel, .codeEditor, .collapse,
                 .colorSwatchGroup, .dataTable, .disclosure, .feedbackProvider,
                 .fileDropzone, .filePicker, .gradientText, .icon,
                 .imageViewer, .infiniteList, .inlineAlert, .numberField,
                 .pageLoading, .popover, .radioGroup, .resultState,
                 .selectedFiles, .skeleton, .slider, .spinner,
                 .surface, .tagInput, .textField, .themeModeButton,
                 .toastProvider, .tooltip, .appShellAccountPanel, .dataWorkspace,
                 .formGrid, .inlineNote, .metadataSummary, .recordList,
                 .recordRow, .resourceBrowserLayout, .resourceIcon, .resourcePreview,
                 .resourceWorkspace, .authLoadingScreen, .chatActivityIcon, .chatComposerPlanButton,
                 .chatComposerReferences, .chatMarkdown, .chatPageNotice, .chatRetryButton,
                 .chatSidebarToggle, .chatTurn, .chatVoiceStartIcon:
                additionalCatalogueExample
            case .chat: chat
            case .authLayout: authLayoutDemo
            case .copyValue, .codeBlock: clipboardFixture
            case .appShell: appShellFixture
            case .dialog, .confirmDialog: overlayFixture
            case .scrollArea: scrollAreaFixture
            case .sandboxPreview, .chatFollowUps, .chatFileDiff, .chatChangeSummary, .chatFileReview, .chatActivityViewButton: localChatWidgetFixture
            case .select, .dateField, .actionMenu, .formDialog, .secretDialog:
                InteractiveControlFixture(target: state.target, platform: platform, stateId: state.stateId)
            case .chatWorkspace, .chatHeaderActions, .chatReplyActions, .chatCommandActivity, .chatImageActivity,
                .chatPlanProposal, .chatTaskRun, .chatExecutionGroup, .chatToolCall, .chatExploration, .chatToolDetails,
                .chatProjectDialog, .chatComposerSelect, .chatAttachments, .chatAttachmentPreview, .chatVoiceSession,
                .chatVoiceButton, .chatVoiceControls, .chatComposerDictationButton, .chatComposerAttachmentsMenu,
                .chatComposerSpeedPicker, .chatComposerMenu, .chatComposerModelPicker, .chatComposerRunActions,
                .chatInlineMessageEdit, .chatLanding, .chatMessageActions, .chatArtifactPanel, .chatSessionNavigation,
                .chatHistorySidebar, .chatConversationSidebar, .chatFileList:
                AdditionalChatFixture(target: state.target, platform: platform, stateId: state.stateId)
            case .input, .toggle, .checkbox, .checkboxField, .badge, .tag, .avatar, .emptyState, .keyValue, .statistic, .progress, .meter,
                .textarea, .field, .searchField, .card, .pageHeader, .loadingRows, .errorNotice, .timeline, .capabilityStatusList, .table,
                .authDivider, .passwordInput, .authProgress, .authError, .loadState, .toolbar, .checkboxGroup, .breadcrumbs, .pagination,
                .navGroup, .segmentedControl, .tabs, .resourceList, .pageTransition, .errorBoundary, .chatHeader, .chatUserMessage,
                .chatThread, .chatMessage, .chatContent, .chatResponse, .chatThinking, .chatPlan, .chatActivity, .chatCommandOutput,
                .chatRunNotice, .chatVoiceWaveform, .chatApproval, .chatMessageQueue, .chatComposer:
                coreComponent
            }
        }
        .frame(width: (captureSize ?? PreviewCapture.size(for: state.target)).width, height: (captureSize ?? PreviewCapture.size(for: state.target)).height, alignment: .topLeading)
        .background(theme.colors.canvas)
        .coordinateSpace(name: previewSpace)
        .onPreferenceChange(Regions.self) { regions in
            Task { @MainActor [state] in state.regions = regions }
        }
        .onPreferenceChange(SelfUIPreviewControlBounds.self) { bounds in
            Task { @MainActor [state] in state.tracked = bounds }
        }
        .backgroundPreferenceValue(SelfUIPreviewInteractions.self) { controls in
            PreviewInteractionSink(controls: controls, state: state)
                .frame(width: 0, height: 0)
                .allowsHitTesting(false)
                .accessibilityHidden(true)
        }
        .environment(\.selfUITracksPreviewControls, true)
        .environment(\.selfUIPreviewFocusedField, state.activeField)
        .ignoresSafeArea()
    }

    private var buttons: some View {
        VStack(alignment: .leading, spacing: 14) {
            button("保存更改", .count, variant: .primary)
            Text("当前：\(state.selected == .danger ? "danger" : state.selected == .ghost ? "ghost" : "primary") / default")
                .font(.caption)
                .foregroundStyle(theme.colors.muted)
            HStack(spacing: 10) {
                button("主操作", .count, variant: .primary)
                button("次操作", .reset)
                button("幽灵按钮", .ghost, variant: .ghost)
                button("危险操作", .danger, variant: .danger)
            }
            HStack(spacing: 10) {
                button("小尺寸", .count, size: .small)
                button("大尺寸", .count, size: .large)
                SelfUIButton("添加", variant: .secondary, leadingIcon: .plus, iconOnly: true) { state.activate(.count) }
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .foregroundStyle(theme.colors.ink)
        .padding(28)
    }

    private var signIn: some View {
        SelfUIAuthLayout(
            title: state.signedIn ? "已登录演示工作区" : "登录 Example",
            subtitle: "本地演示，不创建真实会话或发起认证请求。",
            brandName: "Example",
            content: {
                VStack(alignment: .leading, spacing: 12) {
                    if state.signedIn {
                        SelfUIBadge("登录已在本地完成，没有建立真实会话。", tone: .success)
                        button("返回登录", .back)
                    } else {
                        field(.username, text: $state.username, label: "用户名")
                        SelfUIPasswordInput(text: $state.password, label: "密码")
                        button("登录", .submit, variant: .primary, fullWidth: true)
                        SelfUIAuthDivider(label: "或")
                        button("切换错误状态", .visibility, variant: .ghost, fullWidth: true)
                        if state.failure {
                            SelfUIAuthError(
                                message: "身份服务暂不可用，可重试或使用本地密码。",
                                onRetry: { state.activate(.retry) },
                                onPasswordLogin: { state.activate(.retry) }
                            )
                        }
                    }
                }
            }
        )
    }

    func button(_ title: String, _ action: Action, variant: SelfUIButtonVariant = .secondary, size: SelfUIControlSize = .standard, enabled: Bool = true, fullWidth: Bool = false) -> some View {
        SelfUIButton(title, variant: variant, size: size, isEnabled: enabled, fullWidth: fullWidth) { state.activate(action) }
            .background {
                if enabled { Color.clear.modifier(TargetRegion(action: action)) }
            }
    }

    func field(_ action: Action, text: Binding<String>, label: String, placeholder: String? = nil, description: String? = nil, secure: Bool = false, enabled: Bool = true, required: Bool = false) -> some View {
        SelfUITextField(text: text, label: label, placeholder: placeholder, description: description, isEnabled: enabled, isRequired: required, isSecure: secure)
            // The selection marker is local to the preview. No OS-global synthetic
            // event or private UIKit touch API is used by the remote input bridge.
            .overlay {
                if state.selected == action {
                    RoundedRectangle(cornerRadius: 8).stroke(theme.colors.accent, lineWidth: 1).allowsHitTesting(false)
                }
            }
            .background {
                if enabled { Color.clear.modifier(TargetRegion(action: action)) }
            }
    }
}

// Leave the first 96 points for the heading. The website crops that strip
// on compact fixtures; the controls start at y=104 on both Apple renderers.
struct PreviewFixtureHeading: View {
    let platform: String
    let title: String

    var body: some View {
        EmptyView()
    }
}

// The preference carries current closures (not just coordinates). A hidden
// representable installs each SwiftUI update even when the rectangles did not
// change. The registry is local, non-publishing and scoped to this host.
@MainActor
private struct PreviewInteractionSink {
    let controls: [SelfUIPreviewInteraction]
    let state: PreviewState
}

#if os(macOS)
extension PreviewInteractionSink: NSViewRepresentable {
    func makeNSView(context: Context) -> NSView { NSView() }
    func updateNSView(_ view: NSView, context: Context) { state.interactions = controls }
}
#elseif os(iOS)
extension PreviewInteractionSink: UIViewRepresentable {
    func makeUIView(context: Context) -> UIView { UIView() }
    func updateUIView(_ view: UIView, context: Context) { state.interactions = controls }
}
#endif

struct TargetRegion: ViewModifier {
    let action: Action
    func body(content: Content) -> some View {
        content.background {
            GeometryReader { geometry in
                Color.clear.preference(key: Regions.self, value: [action: geometry.frame(in: .named(previewSpace))])
            }
            .allowsHitTesting(false)
        }
    }
}
