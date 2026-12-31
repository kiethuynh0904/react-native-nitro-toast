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

    val backgroundColor: Color
        get() =
            config.backgroundColor?.toColorOrNull() ?: when (config.type) {
                AlertToastType.SUCCESS -> Color(0xFF22C55E)
                AlertToastType.ERROR -> Color(0xFFEF4444)
                AlertToastType.INFO -> Color(0xFF3B82F6)
                AlertToastType.WARNING -> Color(0xFFF59E0B)
                AlertToastType.LOADING -> Color(0xFF6B7280)
                AlertToastType.DEFAULT -> Color(0xFF6B7280)
            }

    val overlayColor: Color
        get() = if (config.useOverlay) backgroundColor.copy(alpha = 0.08f) else backgroundColor

    val icon: ToastIcon
        get() {
            config.iconUri?.let { return ToastIcon.Image(it) }
            return when (config.type) {
                AlertToastType.SUCCESS -> ToastIcon.System("checkmark", iconColor)
                AlertToastType.ERROR -> ToastIcon.System("error", iconColor)
                AlertToastType.WARNING -> ToastIcon.System("warning", iconColor)
                AlertToastType.INFO -> ToastIcon.System("info", iconColor)
                AlertToastType.LOADING -> ToastIcon.Progress(iconColor)
                AlertToastType.DEFAULT -> ToastIcon.System("bell", iconColor)
            }
        }

    /** Accent of the toast: its icon and action button. */
    val iconColor: Color
        get() = if (config.useOverlay) backgroundColor else Color.White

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

    val titleColor: Color
        get() = config.titleColor?.toColorOrNull() ?: Color.Black

    val messageColor: Color
        get() = config.messageColor?.toColorOrNull() ?: Color.DarkGray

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
