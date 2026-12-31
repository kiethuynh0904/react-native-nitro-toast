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
    }
}
