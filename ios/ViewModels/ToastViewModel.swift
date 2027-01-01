//
//  ToastViewModel.swift
//  NitroToast
//
//  Created by kiet.huynh on 6/3/25.
//

import Combine
import SwiftUI

@MainActor
class ToastViewModel: ObservableObject {
    static let shared = ToastViewModel()

    /// Duration of the toast enter/exit and update animations.
    private static let animationDuration: TimeInterval = 0.3

    /// Per-toast auto-dismiss countdown tasks, so they can be cancelled on
    /// dismiss/update instead of running to completion.
    private var countdownTasks: [String: Task<Void, Never>] = [:]

    var toastWindow: UIWindow?

    /// Toasts waiting for a new window to finish attaching, in call order.
    private var pendingToasts: [PendingToast] = []
    private var isPreparingWindow = false

    private struct PendingToast {
        let id: String
        let message: String
        let config: NitroToastConfig
    }

    var isEmpty: Bool { toasts.isEmpty && pendingToasts.isEmpty }

    // MARK: Published State

    @Published var toasts: [Toast] = []
    /// Position of the stacked deck that is expanded, or `nil` when none is.
    @Published private(set) var expandedPosition: PositionToastType?

    /// Toasts are grouped by presentation and position, so toasts with different
    /// settings can be on screen together without affecting each other.
    func toasts(_ presentation: PresentationToastType, at position: PositionToastType) -> [Toast] {
        toasts.filter { $0.config.presentation == presentation && $0.config.position == position }
    }

    func isExpanded(at position: PositionToastType) -> Bool {
        expandedPosition == position
    }

    func setExpanded(_ expanded: Bool, at position: PositionToastType) {
        if expanded {
            expandedPosition = position
        } else if expandedPosition == position {
            expandedPosition = nil
        }
    }

    /// Frames of the toasts on screen, in window coordinates. Not published: only
    /// `PassthroughWindow` reads it, and no view depends on it.
    var toastFrames: [CGRect] = []

    /// Whether the toast window should take a touch at this point. An expanded deck
    /// covers the screen with a backdrop that collapses it.
    func isTouchable(at point: CGPoint) -> Bool {
        expandedPosition != nil || toastFrames.contains { $0.contains(point) }
    }

    private func collapseEmptyDeck() {
        guard let position = expandedPosition else { return }
        if toasts(.stacked, at: position).isEmpty { expandedPosition = nil }
    }

    func emit(toastId: String, message: String, config: NitroToastConfig) {
        let toast: Toast
        if let existing = toasts.first(where: { $0.id == toastId }) {
            updateToast(existing, with: message, config: config)
            toast = existing
        } else {
            let newToast = Toast(toastId: toastId, message: message, config: config)
            withAnimation(.bouncy) {
                toasts.append(newToast)
            }
            toast = newToast

            // Enforce maxToasts: dismiss the oldest beyond the cap.
            if let max = config.maxToasts, max >= 1 {
                while toasts.count > Int(max) {
                    guard let oldest = toasts.first(where: { $0.id != newToast.id }) else { break }
                    dismiss(oldest.id, reason: .programmatic)
                }
            }
        }

        if config.haptics == true {
            triggerHaptics(for: config.type)
        }

        ToastAccessibility.announce(toast)

        // Cancel any in-flight countdown for this toast (e.g. on update).
        countdownTasks[toast.id]?.cancel()

        let duration = ToastAccessibility.duration(for: config)
        guard duration > 0 else {
            countdownTasks[toast.id] = nil
            return
        }

        countdownTasks[toast.id] = Task { [weak self] in
            guard let self else { return }
            var remaining = duration / 1000
            let paused = self.pausedStream(for: toast)

            while remaining > 0 {
                if Task.isCancelled { return }

                // Suspend (no polling) until the toast is not paused. CombineLatest
                // emits the current value immediately, so this returns at once if
                // the toast is already active.
                for await isPaused in paused.values {
                    if Task.isCancelled { return }
                    if !isPaused { break }
                }

                let start = Date()
                // Sleep for the remaining time, waking early if it becomes paused.
                let interrupted = await Self.sleep(remaining, interruptedBy: paused)
                if Task.isCancelled { return }
                if interrupted {
                    remaining -= Date().timeIntervalSince(start)
                } else {
                    remaining = 0
                }
            }

            self.dismiss(toast.id, reason: .timeout)
        }
    }

    /// A stream of the "effective paused" state for a toast: paused while the
    /// deck it belongs to is expanded or the toast is being held. Emits on every change.
    private func pausedStream(for toast: Toast) -> AnyPublisher<Bool, Never> {
        let isStacked = toast.config.presentation == .stacked
        let position = toast.config.position
        return Publishers.CombineLatest($expandedPosition, toast.$isPaused)
            .map { expanded, paused in paused || (isStacked && expanded == position) }
            .removeDuplicates()
            .eraseToAnyPublisher()
    }

    /// Sleeps for `seconds`, returning `false` if the full time elapsed, or
    /// `true` if `pausedStream` reported a paused state first.
    private static func sleep(
        _ seconds: TimeInterval,
        interruptedBy pausedStream: AnyPublisher<Bool, Never>
    ) async -> Bool {
        await withTaskGroup(of: Bool.self) { group in
            group.addTask {
                try? await Task.sleep(nanoseconds: UInt64(seconds * 1_000_000_000))
                return false
            }
            group.addTask {
                for await isPaused in pausedStream.values where isPaused {
                    return true
                }
                return false
            }
            let result = await group.next() ?? false
            group.cancelAll()
            return result
        }
    }

    private func updateToast(_ existing: Toast, with message: String, config: NitroToastConfig) {
        existing.isUpdating = true
        withAnimation {
            // The new config can move the toast to another group.
            objectWillChange.send()
            existing.message = message
            existing.config = config
        }
        collapseEmptyDeck()
        Task {
            try? await Task.sleep(nanoseconds: UInt64(Self.animationDuration * 1_000_000_000))
            existing.isUpdating = false
        }
    }

    func present(toastId: String, message: String, config: NitroToastConfig) {
        /// If the window is ready, just update the toast content
        if toastWindow != nil, !isPreparingWindow {
            emit(toastId: toastId, message: message, config: config)
            return
        }

        pendingToasts.append(PendingToast(id: toastId, message: message, config: config))
        guard toastWindow == nil else { return }
        isPreparingWindow = true

        /// Create and configure the hosting controller
        let host = UIHostingController(rootView: ToastRootView())
        host.view.backgroundColor = .clear

        /// Create and present the toast window, bound to the active window scene
        /// (scene-aware — correct on iPad / multi-window / Stage Manager).
        let activeScene = UIApplication.shared.connectedScenes
            .compactMap { $0 as? UIWindowScene }
            .first { $0.activationState == .foregroundActive }
            ?? UIApplication.shared.connectedScenes
            .compactMap { $0 as? UIWindowScene }.first

        let window: PassthroughWindow
        if let activeScene {
            window = PassthroughWindow(windowScene: activeScene)
        } else {
            window = PassthroughWindow(frame: UIScreen.main.bounds)
        }
        window.windowLevel = .alert + 1
        // Follow an appearance the app forces, e.g. with `Appearance.setColorScheme`.
        window.overrideUserInterfaceStyle = activeScene?.windows
            .first { $0.isKeyWindow }?.overrideUserInterfaceStyle ?? .unspecified
        window.rootViewController = host
        window.isHidden = false
        toastWindow = window

        /// Show the waiting toasts after UI is attached, so that their entry animates
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.01) {
            self.isPreparingWindow = false
            let pending = self.pendingToasts
            self.pendingToasts.removeAll()
            for toast in pending {
                self.emit(toastId: toast.id, message: toast.message, config: toast.config)
            }
        }
    }

    func dismiss(_ toastId: String, reason: ToastDismissReason) {
        let pending = pendingToasts.last { $0.id == toastId }
        pendingToasts.removeAll { $0.id == toastId }
        guard let index = toasts.firstIndex(where: { $0.id == toastId }) else {
            if isEmpty { cleanWindow() }
            pending?.config.onDismiss?(reason)
            return
        }
        let onDismiss = toasts[index].config.onDismiss
        countdownTasks[toastId]?.cancel()
        countdownTasks[toastId] = nil
        toasts[index].isDeleting = true

        withAnimation(.bouncy) {
            toasts.removeAll { $0.id == toastId }
        }

        collapseEmptyDeck()

        if isEmpty {
            cleanWindow()
        }
        onDismiss?(reason)
    }

    /// Runs the toast's action, then dismisses it.
    func performAction(of toast: Toast) {
        guard !toast.isDeleting, let action = toast.config.action else { return }
        action.onPress()
        dismiss(toast.id, reason: .action)
    }

    func dismissAll() {
        // A pending call can repeat an id; only its last config counts.
        var callbacks: [String: (ToastDismissReason) -> Void] = [:]
        for toast in toasts {
            callbacks[toast.id] = toast.config.onDismiss
        }
        for toast in pendingToasts {
            callbacks[toast.id] = toast.config.onDismiss
        }
        countdownTasks.values.forEach { $0.cancel() }
        countdownTasks.removeAll()
        pendingToasts.removeAll()
        expandedPosition = nil
        withAnimation(.bouncy) {
            toasts.removeAll()
        }
        cleanWindow()
        callbacks.values.forEach { $0(.programmatic) }
    }

    private func cleanWindow() {
        DispatchQueue.main.asyncAfter(deadline: .now() + Self.animationDuration) {
            guard self.isEmpty else { return }
            self.toastWindow?.isHidden = true
            self.toastWindow?.rootViewController = nil
            self.toastWindow = nil
            self.toastFrames = []
        }
    }

    private func triggerHaptics(for type: AlertToastType?) {
        let generator = UINotificationFeedbackGenerator()
        switch type {
        case .success:
            generator.notificationOccurred(.success)
        case .error:
            generator.notificationOccurred(.error)
        case .warning:
            generator.notificationOccurred(.warning)
        default:
            let light = UIImpactFeedbackGenerator(style: .light)
            light.impactOccurred()
        }
    }
}
