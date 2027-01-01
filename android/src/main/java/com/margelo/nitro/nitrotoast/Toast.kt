package com.margelo.nitro.nitrotoast

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.Typeface
import androidx.core.graphics.toColorInt
import android.graphics.Typeface as AndroidTypeface

fun String.toColorOrNull(): Color? =
    try {
        Color(this.toColorInt())
    } catch (e: IllegalArgumentException) {
        null // or log error
    }

data class Toast(
    val id: String,
    val message: String,
    val config: NitroToastConfig,
    val isVisible: Boolean = false,
    val isUpdating: Boolean = false,
    /** The exit animation is playing; the toast is dropped when it ends. */
    val isRemoving: Boolean = false,
) {
    /** Whether this toast belongs to the stacked deck at [position]. */
    fun isInDeck(position: PositionToastType): Boolean = config.presentation == PresentationToastType.STACKED && config.position == position

    /** Card colors, with the caller's own colors applied on top. */
    fun palette(isDark: Boolean): ToastPalette {
        val custom = config.backgroundColor?.toColorOrNull()
        val preset = ToastPalette.preset(config.type, isDark)
        val base =
            when {
                !config.useOverlay -> ToastPalette.solid(custom ?: preset.accent)
                custom != null -> ToastPalette.tinted(custom, isDark)
                else -> preset
            }
        return base.copy(
            title = config.titleColor?.toColorOrNull() ?: base.title,
            message = config.messageColor?.toColorOrNull() ?: base.message,
        )
    }

    /** Color of the message when no title is shown above it. */
    fun soleMessageColor(palette: ToastPalette): Color = config.messageColor?.toColorOrNull() ?: palette.title

    fun icon(accent: Color): ToastIcon {
        config.iconUri?.let { return ToastIcon.Image(it) }
        return when (config.type) {
            AlertToastType.SUCCESS -> ToastIcon.System("checkmark", accent)
            AlertToastType.ERROR -> ToastIcon.System("error", accent)
            AlertToastType.WARNING -> ToastIcon.System("warning", accent)
            AlertToastType.INFO -> ToastIcon.System("info", accent)
            AlertToastType.LOADING -> ToastIcon.Progress(accent)
            AlertToastType.DEFAULT -> ToastIcon.System("bell", accent)
        }
    }

    val title: String
        get() =
            config.title ?: when (config.type) {
                AlertToastType.SUCCESS -> "Success"
                AlertToastType.ERROR -> "Error Occurred"
                AlertToastType.INFO -> "Information"
                AlertToastType.WARNING -> "Warning"
                AlertToastType.LOADING -> "Loading..."
                AlertToastType.DEFAULT -> "Notice"
            }

    /** The title drawn on the card, if any. Stacked toasts only show their message. */
    val visibleTitle: String?
        get() = title.takeIf { config.presentation == PresentationToastType.ALERT && it.isNotEmpty() }

    val fontFamily: FontFamily?
        get() =
            config.fontFamily?.let { name ->
                try {
                    val tf = AndroidTypeface.create(name, AndroidTypeface.NORMAL)
                    FontFamily(Typeface(tf))
                } catch (_: Exception) {
                    null
                }
            }

    /** Text rendered inside the count badge, or `null` when no badge should show.
     * Hidden for `null`/`<= 0`; capped at `99+`. Mirrors the iOS `badgeText`. */
    val badgeText: String?
        get() {
            val count = config.badgeCount?.toInt() ?: return null
            if (count <= 0) return null
            return if (count > 99) "99+" else count.toString()
        }
}
