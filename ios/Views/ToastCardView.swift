//
//  ToastCardView.swift
//  NitroToast
//

import SwiftUI

/// The card of a toast, shared by the alert and stacked presentations.
struct ToastCardView: View {
    @ObservedObject var toast: Toast
    /// Off for cards covered by the front card of a deck, so that a tap expands the deck.
    var hasActiveButtons = true
    /// What a tap on the card does, for VoiceOver. The gestures live outside the card.
    var onPress: (() -> Void)?
    /// Adds a close button when set.
    var onClose: (() -> Void)?

    private static let shape = RoundedRectangle(cornerRadius: 16, style: .continuous)

    private var hasTitle: Bool { toast.visibleTitle != nil }

    var body: some View {
        let palette = toast.palette

        // A covered card can't be used until its deck opens, so its parts are hidden from
        // VoiceOver. Setting this on the whole card would expose the icon and badge again.
        HStack(spacing: 12) {
            ToastIconView(toast: toast)
                .accessibilityHidden(true)

            VStack(alignment: .leading, spacing: 1) {
                if let title = toast.visibleTitle {
                    Text(title)
                        .font(toast.font(size: 14))
                        .fontWeight(.semibold)
                        .foregroundStyle(palette.title)
                }
                Text(toast.message)
                    .font(toast.font(size: 13))
                    .foregroundStyle(hasTitle ? palette.message : toast.soleMessageColor)
            }
            .toastAccessibility(toast: toast, onPress: onPress)
            .accessibilityHidden(!hasActiveButtons)
            Spacer(minLength: 0)
            ToastBadgeView(toast: toast)
                .accessibilityHidden(true)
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

private extension View {
    /// Makes the texts of a toast one element, which VoiceOver can press and dismiss.
    @ViewBuilder
    func toastAccessibility(toast: Toast, onPress: (() -> Void)?) -> some View {
        let element = accessibilityElement(children: .combine)
            .accessibilityValue(toast.badgeText ?? "")
            .accessibilityAction(.escape) {
                ToastViewModel.shared.dismiss(toast.id, reason: .user)
            }
        if let onPress {
            element
                .accessibilityAddTraits(.isButton)
                .accessibilityAction { onPress() }
        } else {
            element
        }
    }
}
