//
//  Toast.swift
//  NitroToast
//
//  Created by kiet.huynh on 6/3/25.
//

import Foundation
import SwiftUI

/// Shared layout constants for toast rendering.
enum ToastLayout {
    /// Max width of a toast card — caps + centers on large screens (iPad);
    /// a no-op on phones (their width is already below this).
    static let maxWidth: CGFloat = 480
}

enum ToastIcon {
    case system(name: String, color: Color)
    case image(uri: String)
    case progress(color: Color)
    case none
}

final class Toast: Identifiable, ObservableObject {
    var id: String
    @Published var message: String
    @Published var config: NitroToastConfig

    /// View Properties
    @Published var isUpdating: Bool = false
    @Published var isPaused: Bool = false
    @Published var isDeleting: Bool = false

    init(toastId: String, message: String, config: NitroToastConfig) {
        id = toastId
        self.message = message
        self.config = config
    }
}

extension Toast {
    /// Configured max width, falling back to the shared default.
    var maxWidth: CGFloat {
        config.maxWidth.map { CGFloat($0) } ?? ToastLayout.maxWidth
    }

    /// Card colors, with the caller's own colors applied on top.
    var palette: ToastPalette {
        let base: ToastPalette
        if let hex = config.backgroundColor {
            base = config.useOverlay ? .tinted(Color(hex)) : .solid(Color(hex))
        } else {
            let preset = ToastPalette.preset(for: config.type)
            base = config.useOverlay ? preset : .solid(preset.accent)
        }
        return ToastPalette(
            accent: base.accent,
            surface: base.surface,
            tint: base.tint,
            border: base.border,
            title: config.titleColor.map { Color($0) } ?? base.title,
            message: config.messageColor.map { Color($0) } ?? base.message,
            actionLabel: base.actionLabel,
            actionBackground: base.actionBackground
        )
    }

    /// Color of the message when no title is shown above it.
    var soleMessageColor: Color {
        config.messageColor.map { Color($0) } ?? palette.title
    }

    /// The caller's font, or the system font, scaled with Dynamic Type.
    func font(size: CGFloat) -> Font {
        if let family = config.fontFamily {
            return .custom(family, size: size)
        }
        return .system(size: UIFontMetrics.default.scaledValue(for: size))
    }

    var icon: ToastIcon {
        if let uri = config.iconUri {
            return .image(uri: uri)
        }

        let color = palette.accent
        switch config.type {
        case .success:
            return .system(name: "checkmark.circle.fill", color: color)
        case .error:
            return .system(name: "exclamationmark.circle.fill", color: color)
        case .info:
            return .system(name: "info.circle.fill", color: color)
        case .warning:
            return .system(name: "exclamationmark.triangle.fill", color: color)
        case .loading:
            return .progress(color: color)
        case .default:
            return .system(name: "bell.fill", color: color)
        }
    }

    var title: String {
        if let title = config.title {
            return title
        }
        switch config.type {
        case .success:
            return "Success"
        case .error:
            return "Error Occurred"
        case .info:
            return "Information"
        case .warning:
            return "Warning"
        case .loading:
            return "Loading..."
        case .default:
            return "Notice"
        }
    }

    /// The title drawn on the card. Stacked toasts only show their message.
    var visibleTitle: String? {
        config.presentation == .alert && !title.isEmpty ? title : nil
    }

    /// The text rendered inside the count badge, or `nil` when no badge should
    /// show. Hidden for `nil`/`<= 0`; capped at `99+`. Pure (unit-mirrorable).
    var badgeText: String? {
        guard let count = config.badgeCount, count > 0 else { return nil }
        let n = Int(count)
        return n > 99 ? "99+" : "\(n)"
    }
}
