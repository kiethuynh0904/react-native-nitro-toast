package com.margelo.nitro.nitrotoast

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.compositeOver
import androidx.compose.ui.graphics.luminance

private val Ink = Color(0xFF14171C)

/** Colors of a toast card for one appearance, light or dark. */
data class ToastPalette(
    /** Icon and spinner. */
    val accent: Color,
    val surface: Color,
    val border: Color,
    val title: Color,
    val message: Color,
    val actionLabel: Color,
    val actionBackground: Color,
) {
    companion object {
        /** Built-in look of a toast type. Keep the values in sync with `ToastPalette.swift`. */
        fun preset(
            type: AlertToastType,
            isDark: Boolean,
        ): ToastPalette =
            when (type) {
                AlertToastType.SUCCESS ->
                    if (isDark) {
                        preset(0xFF4ADE80, 0xFF1D2A25, 0xFF345244, 0xFF86EFAC, true)
                    } else {
                        preset(0xFF16A34A, 0xFFF1FAF4, 0xFFB9E3C7, 0xFF166534, false)
                    }
                AlertToastType.ERROR ->
                    if (isDark) {
                        preset(0xFFF87171, 0xFF2D2124, 0xFF5A3A3E, 0xFFFCA5A5, true)
                    } else {
                        preset(0xFFDC2626, 0xFFFDF3F3, 0xFFF3C4C4, 0xFF991B1B, false)
                    }
                AlertToastType.INFO ->
                    if (isDark) {
                        preset(0xFF60A5FA, 0xFF1E2633, 0xFF38496A, 0xFF93C5FD, true)
                    } else {
                        preset(0xFF2563EB, 0xFFF2F6FE, 0xFFC1D3F8, 0xFF1E40AF, false)
                    }
                AlertToastType.WARNING ->
                    if (isDark) {
                        preset(0xFFFBBF24, 0xFF2C271E, 0xFF57492C, 0xFFFCD34D, true)
                    } else {
                        preset(0xFFD97706, 0xFFFEF8EE, 0xFFF2D6A6, 0xFF92400E, false)
                    }
                AlertToastType.LOADING, AlertToastType.DEFAULT ->
                    if (isDark) {
                        preset(0xFF9CA3AF, 0xFF23262C, 0xFF444A54, 0xFFE5E7EB, true)
                    } else {
                        preset(0xFF6B7280, 0xFFF8F9FA, 0xFFDADDE2, 0xFF374151, false)
                    }
            }

        /** A neutral card with a light tint of the caller's color. */
        fun tinted(
            color: Color,
            isDark: Boolean,
        ) = ToastPalette(
            accent = color,
            surface = color.copy(alpha = 0.08f).compositeOver(if (isDark) Color(0xFF1C1F24) else Color.White),
            border = color.copy(alpha = 0.35f),
            title = titleColor(isDark),
            message = messageColor(isDark),
            actionLabel = color,
            actionBackground = color.copy(alpha = 0.12f),
        )

        /** A card filled with [color]. Text and icon turn dark or white to stay readable. */
        fun solid(color: Color): ToastPalette {
            val content = if (color.luminance() > 0.35f) Ink else Color.White
            return ToastPalette(
                accent = content,
                surface = color,
                border = Color.Transparent,
                title = content,
                message = content,
                actionLabel = content,
                actionBackground = content.copy(alpha = 0.18f),
            )
        }

        private fun titleColor(isDark: Boolean) = if (isDark) Color(0xFFF3F4F6) else Ink

        private fun messageColor(isDark: Boolean) = if (isDark) Color(0xFFB8BEC8) else Color(0xFF4B525D)

        private fun preset(
            accent: Long,
            surface: Long,
            border: Long,
            actionLabel: Long,
            isDark: Boolean,
        ) = ToastPalette(
            accent = Color(accent),
            surface = Color(surface),
            border = Color(border),
            title = titleColor(isDark),
            message = messageColor(isDark),
            actionLabel = Color(actionLabel),
            actionBackground = if (isDark) Color.White.copy(alpha = 0.10f) else Ink.copy(alpha = 0.07f),
        )
    }
}
