//
//  ToastAccessibility.swift
//  NitroToast
//

import UIKit

@MainActor
enum ToastAccessibility {
    /// Shortest time, in milliseconds, to reach a button with VoiceOver or Switch Control.
    private static let minimumActionDuration: Double = 10000

    /// Reads a toast aloud without moving the VoiceOver focus.
    static func announce(_ toast: Toast) {
        guard UIAccessibility.isVoiceOverRunning else { return }
        let isError = toast.config.type == .error
        let text = [toast.visibleTitle, toast.message].compactMap { $0 }.joined(separator: ", ")
        // Errors interrupt; other toasts wait for the current speech to end.
        var attributes: [NSAttributedString.Key: Any] = [.accessibilitySpeechQueueAnnouncement: !isError]
        if #available(iOS 17.0, *) {
            attributes[.accessibilitySpeechAnnouncementPriority] =
                isError ? UIAccessibilityPriority.high : UIAccessibilityPriority.default
        }
        UIAccessibility.post(
            notification: .announcement,
            argument: NSAttributedString(string: text, attributes: attributes)
        )
    }

    /// Gives people who use VoiceOver or Switch Control time to act on a toast.
    static func duration(for config: NitroToastConfig) -> Double {
        let isAssisted = UIAccessibility.isVoiceOverRunning || UIAccessibility.isSwitchControlRunning
        let isInteractive = config.action != nil || config.onPress != nil
        guard config.duration > 0, isAssisted, isInteractive else { return config.duration }
        return max(config.duration, minimumActionDuration)
    }
}
