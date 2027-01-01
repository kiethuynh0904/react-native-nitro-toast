//
//  ToastPalette.swift
//  NitroToast
//

import SwiftUI
import UIKit

/// Colors of a toast card. They follow the light or dark appearance.
struct ToastPalette {
    /// Icon and spinner.
    let accent: Color
    let surface: Color
    /// Drawn over `surface`.
    let tint: Color
    let border: Color
    let title: Color
    let message: Color
    let actionLabel: Color
    let actionBackground: Color
}

extension ToastPalette {
    /// Built-in look of a toast type. Keep the values in sync with `ToastPalette.kt`.
    static func preset(for type: AlertToastType) -> ToastPalette {
        switch type {
        case .success:
            return preset(
                accent: (0x16A34A, 0x4ADE80), surface: (0xF1FAF4, 0x1D2A25),
                border: (0xB9E3C7, 0x345244), action: (0x166534, 0x86EFAC)
            )
        case .error:
            return preset(
                accent: (0xDC2626, 0xF87171), surface: (0xFDF3F3, 0x2D2124),
                border: (0xF3C4C4, 0x5A3A3E), action: (0x991B1B, 0xFCA5A5)
            )
        case .info:
            return preset(
                accent: (0x2563EB, 0x60A5FA), surface: (0xF2F6FE, 0x1E2633),
                border: (0xC1D3F8, 0x38496A), action: (0x1E40AF, 0x93C5FD)
            )
        case .warning:
            return preset(
                accent: (0xD97706, 0xFBBF24), surface: (0xFEF8EE, 0x2C271E),
                border: (0xF2D6A6, 0x57492C), action: (0x92400E, 0xFCD34D)
            )
        case .loading, .default:
            return preset(
                accent: (0x6B7280, 0x9CA3AF), surface: (0xF8F9FA, 0x23262C),
                border: (0xDADDE2, 0x444A54), action: (0x374151, 0xE5E7EB)
            )
        }
    }

    /// A neutral card with a light tint of the caller's color.
    static func tinted(_ color: Color) -> ToastPalette {
        ToastPalette(
            accent: color,
            surface: .dynamic(0xFFFFFF, 0x1C1F24),
            tint: color.opacity(0.08),
            border: color.opacity(0.35),
            title: titleColor,
            message: messageColor,
            actionLabel: color,
            actionBackground: color.opacity(0.12)
        )
    }

    /// A card filled with `color`. Text and icon turn dark or white to stay readable.
    static func solid(_ color: Color) -> ToastPalette {
        let fill = UIColor(color)
        let content = Color(UIColor { traits in
            fill.resolvedColor(with: traits).isLight ? UIColor(rgb: 0x14171C) : .white
        })
        return ToastPalette(
            accent: content,
            surface: color,
            tint: .clear,
            border: .clear,
            title: content,
            message: content,
            actionLabel: content,
            actionBackground: content.opacity(0.18)
        )
    }

    private static let titleColor = Color.dynamic(0x14171C, 0xF3F4F6)
    private static let messageColor = Color.dynamic(0x4B525D, 0xB8BEC8)

    private static func preset(
        accent: (UInt32, UInt32),
        surface: (UInt32, UInt32),
        border: (UInt32, UInt32),
        action: (UInt32, UInt32)
    ) -> ToastPalette {
        ToastPalette(
            accent: .dynamic(accent.0, accent.1),
            surface: .dynamic(surface.0, surface.1),
            tint: .clear,
            border: .dynamic(border.0, border.1),
            title: titleColor,
            message: messageColor,
            actionLabel: .dynamic(action.0, action.1),
            actionBackground: Color(UIColor { traits in
                traits.userInterfaceStyle == .dark
                    ? UIColor.white.withAlphaComponent(0.10)
                    : UIColor(rgb: 0x14171C).withAlphaComponent(0.07)
            })
        )
    }
}
