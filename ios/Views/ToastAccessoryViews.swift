//
//  ToastAccessoryViews.swift
//  NitroToast
//

import SwiftUI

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
