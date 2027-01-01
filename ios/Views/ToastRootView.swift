//
//  ToastRootView.swift
//  NitroToast
//

import SwiftUI

/// Root of the toast window: one layer per presentation and position.
struct ToastRootView: View {
    var body: some View {
        ZStack {
            ToastListView(position: .top)
            ToastListView(position: .bottom)
            ToastStackView(position: .top)
            ToastStackView(position: .bottom)
        }
        .environment(\.layoutDirection, .reactNative)
        .onPreferenceChange(ToastFramesKey.self) { frames in
            MainActor.assumeIsolated {
                ToastViewModel.shared.toastFrames = frames
            }
        }
    }
}

private struct ToastFramesKey: PreferenceKey {
    static let defaultValue: [CGRect] = []

    static func reduce(value: inout [CGRect], nextValue: () -> [CGRect]) {
        value.append(contentsOf: nextValue())
    }
}

extension View {
    /// Reports this view's frame so that `PassthroughWindow` lets it take touches.
    func reportsToastFrame() -> some View {
        background {
            GeometryReader { proxy in
                Color.clear.preference(key: ToastFramesKey.self, value: [proxy.frame(in: .global)])
            }
        }
    }
}
