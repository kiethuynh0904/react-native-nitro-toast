//
//  ToastListView.swift
//  NitroToast
//
//  Created by kiet.huynh on 6/5/25.
//

import SwiftUI

struct ToastListView: View {
    @ObservedObject var viewModel = ToastViewModel.shared

    let position: PositionToastType

    private var toasts: [Toast] { viewModel.toasts(.alert, at: position) }
    private var edgeOffset: CGFloat { CGFloat(toasts.first?.config.offset ?? 0) }

    var body: some View {
        VStack {
            if position == .bottom { Spacer() }
            ForEach(toasts) { toast in
                ToastRow(
                    toast: toast, position: position,
                    onRemove: {
                        viewModel.dismiss(toast.id, reason: .user)
                    }
                )
            }
            if position == .top { Spacer() }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .padding(position == .top ? .top : .bottom, 15 + edgeOffset)
    }
}

private struct ToastRow: View {
    @ObservedObject var toast: Toast
    let position: PositionToastType
    let onRemove: () -> Void

    @State private var offsetY: CGFloat = 0
    @State private var touchStart: Date?

    /// A longer touch is a hold, which pauses the toast instead of pressing it.
    private static let maxTapDuration: TimeInterval = 0.5
    private static let maxTapMovement: CGFloat = 10

    var body: some View {
        ToastView(toast: toast)
            .offset(y: offsetY)
            .gesture(
                DragGesture(minimumDistance: 0)
                    .onChanged { value in
                        toast.isPaused = true
                        if touchStart == nil { touchStart = value.time }
                        let translation = value.translation.height
                        offsetY = position == .top ? min(translation, 0) : max(translation, 0)
                    }
                    .onEnded { value in
                        toast.isPaused = false
                        let touchDuration = value.time.timeIntervalSince(touchStart ?? value.time)
                        touchStart = nil

                        // This gesture claims every touch to detect holds, so taps are
                        // recognized here too.
                        if touchDuration < Self.maxTapDuration,
                           abs(value.translation.width) < Self.maxTapMovement,
                           abs(value.translation.height) < Self.maxTapMovement
                        {
                            offsetY = 0
                            toast.config.onPress?()
                            return
                        }

                        let velocity = value.velocity.height
                        let translation = value.translation.height
                        let threshold: CGFloat = 30

                        let shouldDismiss =
                            position == .top
                                ? translation < -threshold || velocity < -500
                                : translation > threshold || velocity > 500

                        if shouldDismiss {
                            onRemove()
                        } else {
                            offsetY = 0
                        }
                    }
            )
            .transition(.move(edge: position == .top ? .top : .bottom).combined(with: .opacity))
            .scaleEffect(toast.isUpdating ? 1.05 : 1.0)
            .animation(.easeInOut(duration: 0.3), value: toast.isUpdating)
    }
}

private struct ToastView: View {
    @ObservedObject var toast: Toast

    var body: some View {
        HStack(spacing: 12) {
            ToastIconView(toast: toast)

            VStack(alignment: .leading) {
                if !toast.title.isEmpty {
                    Text(toast.title)
                        .font(
                            toast.config.fontFamily != nil
                                ? Font.custom(toast.config.fontFamily!, size: 13)
                                : .footnote
                        )
                        .fontWeight(.semibold)
                        .foregroundStyle(toast.titleColor)
                }
                Text(toast.message)
                    .font(
                        toast.config.fontFamily != nil
                            ? Font.custom(toast.config.fontFamily!, size: 12)
                            : .caption
                    )
                    .foregroundStyle(toast.messageColor)
            }
            Spacer(minLength: 0)
            ToastBadgeView(toast: toast)
            ToastActionButton(toast: toast, color: toast.iconColor)
        }
        .padding(.vertical, 12)
        .padding(.leading, 15)
        .padding(.trailing, 10)
        .background {
            ZStack {
                RoundedRectangle(cornerRadius: 12, style: .continuous)
                    .fill(Color(.systemBackground)) // solid base background
                RoundedRectangle(cornerRadius: 12, style: .continuous)
                    .fill(toast.overlayColor)
                RoundedRectangle(cornerRadius: 12, style: .continuous)
                    .stroke(toast.backgroundColor, lineWidth: 0.5)
            }
            .shadow(color: Color.black.opacity(0.1), radius: 3, x: 0, y: 2)
        }
        .reportsToastFrame()
        .padding(.horizontal, 15)
        .frame(maxWidth: toast.maxWidth)
        // Animate main view scale for update
    }
}
