//
//  ToastIconView.swift
//  NitroToast
//
//  Created by kiet.huynh on 7/1/25.
//

import SwiftUI

struct ToastIconView: View {
    @ObservedObject var toast: Toast

    /// Same width for every icon, so that texts line up across toasts.
    private static let width: CGFloat = 24

    var body: some View {
        switch toast.icon {
        case let .system(name, color):
            Image(systemName: name)
                .font(.system(size: 20))
                .foregroundColor(color)
                .frame(width: Self.width)

        case let .image(uri):
            if let image = UIImage(contentsOfFile: uri) {
                Image(uiImage: image)
                    .resizable()
                    .frame(width: 22, height: 22)
                    .clipShape(Circle())
                    .frame(width: Self.width)
            }

        case let .progress(color):
            ProgressView()
                .progressViewStyle(CircularProgressViewStyle(tint: color))
                .frame(width: Self.width, height: 20)

        case .none:
            EmptyView()
        }
    }
}
