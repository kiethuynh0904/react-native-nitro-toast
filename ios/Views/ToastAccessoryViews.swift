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
                .background(Capsule().fill(Color(UIColor(rgb: 0xDC2626))))
        }
    }
}

/// Button that runs the toast's action, then dismisses it.
struct ToastActionButton: View {
    @ObservedObject var toast: Toast

    var body: some View {
        if let action = toast.config.action {
            Button {
                ToastViewModel.shared.performAction(of: toast)
            } label: {
                Text(action.label)
                    .font(toast.font(size: 13))
                    .fontWeight(.semibold)
                    .lineLimit(1)
                    .foregroundStyle(toast.palette.actionLabel)
                    .padding(.horizontal, 14)
                    .frame(minHeight: 36)
                    .background(
                        RoundedRectangle(cornerRadius: 10, style: .continuous)
                            .fill(toast.palette.actionBackground)
                    )
                    .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
        }
    }
}
