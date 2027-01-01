//
//  ToastCardView.swift
//  NitroToast
//

import SwiftUI

/// The card of a toast, shared by the alert and stacked presentations.
struct ToastCardView: View {
    @ObservedObject var toast: Toast
    var showsTitle = true
    /// Off for cards covered by the front card of a deck, so that a tap expands the deck.
    var hasActiveButtons = true
    /// Adds a close button when set.
    var onClose: (() -> Void)?

    private static let shape = RoundedRectangle(cornerRadius: 16, style: .continuous)

    private var hasTitle: Bool { showsTitle && !toast.title.isEmpty }

    var body: some View {
        let palette = toast.palette

        HStack(spacing: 12) {
            ToastIconView(toast: toast)

            VStack(alignment: .leading, spacing: 1) {
                if hasTitle {
                    Text(toast.title)
                        .font(toast.font(size: 14))
                        .fontWeight(.semibold)
                        .foregroundStyle(palette.title)
                }
                Text(toast.message)
                    .font(toast.font(size: 13))
                    .foregroundStyle(hasTitle ? palette.message : toast.soleMessageColor)
            }
            Spacer(minLength: 0)
            ToastBadgeView(toast: toast)
            ToastActionButton(toast: toast)
                .allowsHitTesting(hasActiveButtons)
                .accessibilityHidden(!hasActiveButtons)

            if let onClose {
                Button(action: onClose) {
                    Image(systemName: "xmark")
                        .font(.system(size: 13, weight: .semibold))
                        .foregroundStyle(toast.soleMessageColor)
                        .frame(width: 32, height: 32)
                        // 44 pt touch area without making the card taller.
                        .contentShape(Rectangle().inset(by: -6))
                }
                .buttonStyle(.plain)
                .accessibilityLabel("Dismiss")
                .allowsHitTesting(hasActiveButtons)
                .accessibilityHidden(!hasActiveButtons)
            }
        }
        .padding(.vertical, 10)
        .padding(.leading, 14)
        .padding(.trailing, onClose == nil ? 12 : 8)
        .frame(minHeight: 56)
        .background {
            ZStack {
                Self.shape.fill(palette.surface)
                Self.shape.fill(palette.tint)
                Self.shape.strokeBorder(palette.border, lineWidth: 1)
            }
            .compositingGroup()
            .shadow(color: .black.opacity(0.12), radius: 10, x: 0, y: 5)
        }
        .contentShape(Self.shape)
    }
}
