//
//  ToastAccessoryViews.swift
//  NitroToast
//

import SwiftUI

/// Count pill, e.g. "3" or "99+". Renders nothing when there is no count.
struct ToastBadgeView: View {
    @ObservedObject var toast: Toast

    var body: some View {
        if let badge = toast.badgeText {
            Text(badge)
                .font(.caption2.weight(.bold))
                .foregroundStyle(.white)
                .padding(.horizontal, 6)
                .padding(.vertical, 2)
                .background(Capsule().fill(Color.red))
        }
    }
}

/// Button that runs the toast's action, then dismisses it.
struct ToastActionButton: View {
    @ObservedObject var toast: Toast
    let color: Color

    var body: some View {
        if let action = toast.config.action {
            Button {
                ToastViewModel.shared.performAction(of: toast)
            } label: {
                Text(action.label)
                    .font(
                        toast.config.fontFamily.map { Font.custom($0, size: 13) } ?? .footnote
                    )
                    .fontWeight(.bold)
                    .lineLimit(1)
                    .foregroundColor(color)
                    .padding(.horizontal, 8)
                    .padding(.vertical, 6)
                    .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
        }
    }
}
