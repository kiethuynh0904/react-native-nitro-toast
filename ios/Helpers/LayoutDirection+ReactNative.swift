//
//  LayoutDirection+ReactNative.swift
//  NitroToast
//

import SwiftUI
import UIKit

extension LayoutDirection {
    /// The direction React Native lays the app out in. It reads the settings that
    /// `I18nManager.allowRTL` and `I18nManager.forceRTL` save, like `RCTI18nUtil` does.
    static var reactNative: LayoutDirection {
        let defaults = UserDefaults.standard
        if defaults.bool(forKey: "RCTI18nUtil_forceRTL") { return .rightToLeft }
        let isAllowed = defaults.object(forKey: "RCTI18nUtil_allowRTL") as? Bool ?? true
        let isRTLLanguage = NSParagraphStyle.defaultWritingDirection(forLanguage: nil) == .rightToLeft
        return isAllowed && isRTLLanguage ? .rightToLeft : .leftToRight
    }
}
