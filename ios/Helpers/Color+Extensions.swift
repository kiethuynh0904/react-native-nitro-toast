//
//  Color+Extensions.swift
//  boost-boost_privacy
//
//  Created by kiet.huynh on 6/6/25.
//

import SwiftUI

extension Color {
    /// A color with one value for light mode and one for dark mode.
    static func dynamic(_ light: UInt32, _ dark: UInt32) -> Color {
        Color(UIColor { $0.userInterfaceStyle == .dark ? UIColor(rgb: dark) : UIColor(rgb: light) })
    }

    init(_ hex: String) {
        var hexString = hex.trimmingCharacters(in: .whitespacesAndNewlines).uppercased()
        if hexString.hasPrefix("#") {
            hexString.removeFirst()
        }

        var rgbValue: UInt64 = 0
        guard Scanner(string: hexString).scanHexInt64(&rgbValue) else {
            self = .clear // or .gray as fallback
            return
        }

        switch hexString.count {
        case 6:
            self.init(
                red: Double((rgbValue >> 16) & 0xFF) / 255,
                green: Double((rgbValue >> 8) & 0xFF) / 255,
                blue: Double(rgbValue & 0xFF) / 255
            )
        case 8:
            self.init(
                red: Double((rgbValue >> 16) & 0xFF) / 255,
                green: Double((rgbValue >> 8) & 0xFF) / 255,
                blue: Double(rgbValue & 0xFF) / 255,
                opacity: Double((rgbValue >> 24) & 0xFF) / 255
            )
        default:
            self = .clear
        }
    }
}

extension UIColor {
    convenience init(rgb: UInt32) {
        self.init(
            red: CGFloat((rgb >> 16) & 0xFF) / 255,
            green: CGFloat((rgb >> 8) & 0xFF) / 255,
            blue: CGFloat(rgb & 0xFF) / 255,
            alpha: 1
        )
    }

    /// Whether dark text reads better than white text on this color.
    var isLight: Bool {
        var red: CGFloat = 0, green: CGFloat = 0, blue: CGFloat = 0
        getRed(&red, green: &green, blue: &blue, alpha: nil)
        func linear(_ channel: CGFloat) -> CGFloat {
            channel <= 0.03928 ? channel / 12.92 : pow((channel + 0.055) / 1.055, 2.4)
        }
        return 0.2126 * linear(red) + 0.7152 * linear(green) + 0.0722 * linear(blue) > 0.35
    }
}
