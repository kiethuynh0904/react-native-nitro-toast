//
//  ToastStackView.swift
//  NitroToast
//
//  Created by kiet.huynh on 6/3/25.
//

import SwiftUI

struct ToastStackView: View {
    @ObservedObject var viewModel = ToastViewModel.shared
    let position: PositionToastType

    var body: some View {
        ZStack(alignment: position == .top ? .top : .bottom) {
            Color.clear
            ToastsView(viewModel: viewModel, position: position)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .allowsTightening(false)
    }
}

/// A deck anchored to the top or bottom edge. The newest toast sits in front, next
/// to the edge, with older ones behind it.
private struct ToastsView: View {
    @ObservedObject var viewModel: ToastViewModel
    let position: PositionToastType
    @Namespace private var stackNamespace

    private var isTop: Bool { position == .top }
    private var toasts: [Toast] { viewModel.toasts(.stacked, at: position) }
    private var isExpanded: Bool { viewModel.isExpanded(at: position) }
    private var edgeOffset: CGFloat { CGFloat(toasts.first?.config.offset ?? 0) }

    /// Toasts in layout order, top to bottom. `age` is 0 for the newest toast.
    private var rows: [DeckRow] {
        let count = toasts.count
        let oldestFirst = toasts.enumerated().map { DeckRow(toast: $1, age: count - 1 - $0) }
        return isTop ? oldestFirst.reversed() : oldestFirst
    }

    private struct DeckRow: Identifiable {
        let toast: Toast
        let age: Int
        var id: String { toast.id }
    }

    var body: some View {
        ZStack(alignment: isTop ? .top : .bottom) {
            if isExpanded {
                Rectangle()
                    .fill(.ultraThinMaterial)
                    .ignoresSafeArea()
                    .onTapGesture {
                        viewModel.setExpanded(false, at: position)
                    }
            }

            if #available(iOS 16.0, *) {
                animatedLayoutBody
            } else {
                legacyBody
            }
        }
        .animation(.bouncy, value: isExpanded)
        .padding(isTop ? .top : .bottom, 15 + edgeOffset)
    }

    // MARK: - Shared toast rows (no layout, just row content)

    private func toastRow(for row: DeckRow) -> some View {
        ToastRow(
            toast: row.toast,
            isTop: isTop,
            offsetY: offsetY(row.age),
            scale: scale(row.age),
            isExpanded: isExpanded
        ) {
            viewModel.dismiss(row.toast.id)
        }
    }

    // MARK: - iOS 16+ — AnyLayout morph

    @ViewBuilder
    private var animatedLayoutBody: some View {
        if #available(iOS 16.0, *) {
            let layout: AnyLayout =
                isExpanded
                    ? AnyLayout(VStackLayout(spacing: 10))
                    : AnyLayout(ZStackLayout())

            layout {
                ForEach(rows) { row in
                    toastRow(for: row)
                        .zIndex(-Double(row.age))
                }
            }
            .onTapGesture {
                viewModel.setExpanded(!isExpanded, at: position)
            }
        }
    }

    // MARK: - iOS 15 fallback — matchedGeometryEffect morph

    private var legacyRows: some View {
        ForEach(rows) { row in
            toastRow(for: row)
                .matchedGeometryEffect(id: row.id, in: stackNamespace)
                .zIndex(-Double(row.age))
        }
    }

    @ViewBuilder
    private var legacyBody: some View {
        Group {
            if isExpanded {
                VStack(spacing: 10) { legacyRows }
            } else {
                ZStack { legacyRows }
            }
        }
        .onTapGesture {
            viewModel.setExpanded(!isExpanded, at: position)
        }
    }

    // MARK: - Helpers

    /// Older toasts peek out on the side facing away from the edge.
    private func offsetY(_ age: Int) -> CGFloat {
        let offset = min(CGFloat(age) * 15, 30)
        return isTop ? offset : -offset
    }

    private func scale(_ age: Int) -> CGFloat {
        let scale = min(CGFloat(age) * 0.1, 1)
        return 1 - scale
    }
}

private struct ToastRow: View {
    @ObservedObject var toast: Toast
    let isTop: Bool
    let offsetY: CGFloat
    let scale: CGFloat
    let isExpanded: Bool
    let onRemove: () -> Void

    @State private var offsetX: CGFloat = 0

    var body: some View {
        if #available(iOS 17.0, *) {
            ToastView(toast: toast, onRemove: onRemove)
                .offset(x: offsetX)
                .gesture(
                    DragGesture()
                        .onChanged { value in
                            offsetX = min(value.translation.width, 0)
                        }
                        .onEnded { value in
                            let predicted = value.translation.width + (value.velocity.width / 2)
                            if -predicted > 200 {
                                onRemove()
                            } else {
                                offsetX = 0
                            }
                        }
                )
                .visualEffect { [isExpanded, isTop, scale, offsetY] content, _ in
                    content
                        .scaleEffect(isExpanded ? 1 : scale, anchor: isTop ? .top : .bottom)
                        .offset(y: isExpanded ? 0 : offsetY)
                }
                .frame(maxWidth: toast.maxWidth)
                .transition(
                    .asymmetric(
                        insertion: .offset(y: isTop ? -100 : 100),
                        removal: .move(edge: .leading)
                    )
                )
        } else {
            ToastView(toast: toast, onRemove: onRemove)
                .offset(x: offsetX)
                .gesture(
                    DragGesture()
                        .onChanged { value in
                            offsetX = min(value.translation.width, 0)
                        }
                        .onEnded { value in
                            let predicted = value.translation.width + (value.velocity.width / 2)
                            if -predicted > 200 {
                                onRemove()
                            } else {
                                offsetX = 0
                            }
                        }
                )
                .scaleEffect(isExpanded ? 1 : scale, anchor: isTop ? .top : .bottom)
                .offset(y: isExpanded ? 0 : offsetY)
                .zIndex(toast.isDeleting ? 1000 : 0)
                .frame(maxWidth: toast.maxWidth)
                .transition(
                    .asymmetric(
                        insertion: .offset(y: isTop ? -100 : 100),
                        removal: .move(edge: .leading)
                    )
                )
        }
    }
}

private struct ToastView: View {
    @ObservedObject var toast: Toast
    let onRemove: () -> Void

    var body: some View {
        HStack(spacing: 12) {
            ToastIconView(toast: toast)
            Text(toast.message)
                .font(.footnote)
            Spacer(minLength: 0)

            if let badge = toast.badgeText {
                Text(badge)
                    .font(.caption2.weight(.bold))
                    .foregroundStyle(.white)
                    .padding(.horizontal, 6)
                    .padding(.vertical, 2)
                    .background(Capsule().fill(Color.red))
                    .accessibilityLabel("\(badge) unread")
            }

            Button {
                onRemove()
            } label: {
                Image(systemName: "xmark.circle.fill")
                    .font(.title2)
            }
        }
        .foregroundStyle(Color.primary)
        .padding(.vertical, 12)
        .padding(.leading, 15)
        .padding(.trailing, 10)
        .background {
            Capsule()
                .fill(.background)
                /// Shadows
                .shadow(color: .black.opacity(0.06), radius: 3, x: -1, y: -3)
                .shadow(color: .black.opacity(0.06), radius: 2, x: 1, y: 3)
        }
        // Tap-to-act: only attach when a handler is provided, so toasts without
        // `onPress` keep the parent stack's tap-to-expand behavior untouched.
        .onToastTap(toast.config.onPress)
        .padding(.horizontal, 15)
    }
}

private extension View {
    /// Attach a tap handler that invokes `action` over the whole card, but ONLY
    /// when `action` is non-nil — otherwise the view is returned unchanged so the
    /// parent's tap gestures (stack expand/collapse) still receive the tap.
    @ViewBuilder
    func onToastTap(_ action: (() -> Void)?) -> some View {
        if let action {
            contentShape(Capsule()).onTapGesture(perform: action)
        } else {
            self
        }
    }
}
