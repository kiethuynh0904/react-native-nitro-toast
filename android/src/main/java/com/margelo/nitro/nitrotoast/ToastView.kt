package com.margelo.nitro.nitrotoast

import android.graphics.BitmapFactory
import android.util.Log
import androidx.compose.animation.Crossfade
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.requiredSize
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicText
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ColorFilter
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.dismiss
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextDirection
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/** Max width of a toast card — caps + centers on large screens (tablets); no-op on phones. */
private val MAX_TOAST_WIDTH = 480.dp

private val CardShape = RoundedCornerShape(16.dp)

/** Toast card, shared by the alert and stacked presentations. */
@Composable
fun toastCard(
    toast: Toast,
    isPressable: Boolean = true,
    /** Off for cards covered by the front card of a deck, so that a tap expands the deck. */
    hasActiveButtons: Boolean = true,
    /** Opens the deck of a collapsed card, for TalkBack. Touches are handled by the deck. */
    onExpand: (() -> Unit)? = null,
    /** Adds a close button when set. */
    onClose: (() -> Unit)? = null,
) {
    val palette = toast.palette(isDark = isSystemInDarkTheme())
    val visibleTitle = toast.visibleTitle
    val hasTitle = visibleTitle != null
    // Toasts can change type in place, e.g. from loading to success.
    val surface by animateColorAsState(targetValue = palette.surface, label = "surface")
    val border by animateColorAsState(targetValue = palette.border, label = "border")

    Row(
        verticalAlignment = Alignment.CenterVertically,
        modifier =
            Modifier
                .widthIn(max = toast.config.maxWidth?.dp ?: MAX_TOAST_WIDTH)
                .fillMaxWidth()
                .padding(horizontal = 15.dp)
                .shadow(6.dp, CardShape)
                .background(surface, CardShape)
                .border(1.dp, border, CardShape)
                .toastSemantics(toast, isCovered = !hasActiveButtons, onExpand = onExpand)
                .onToastPress(toast.config.onPress.takeIf { isPressable })
                .heightIn(min = 56.dp)
                .padding(start = 14.dp, end = if (onClose == null) 12.dp else 8.dp, top = 10.dp, bottom = 10.dp),
    ) {
        renderToastIcon(toast.icon(palette.accent))

        Spacer(modifier = Modifier.width(12.dp))

        Column(modifier = Modifier.weight(1f)) {
            if (visibleTitle != null) {
                Crossfade(targetState = visibleTitle, label = "toastTitle") { title ->
                    BasicText(text = title, style = toast.textStyle(14.sp, palette.title, isBold = true))
                }
            }
            Crossfade(targetState = toast.message, label = "toastMessage") { message ->
                val color = if (hasTitle) palette.message else toast.soleMessageColor(palette)
                BasicText(text = message, style = toast.textStyle(13.sp, color))
            }
        }

        toastBadge(toast)
        toastActionButton(toast, palette, isActive = hasActiveButtons)

        if (onClose != null) {
            Spacer(modifier = Modifier.width(4.dp))
            Box(
                contentAlignment = Alignment.Center,
                modifier =
                    Modifier
                        .size(32.dp)
                        // Larger touch area without making the card taller.
                        .requiredSize(width = 40.dp, height = 48.dp)
                        .clip(CircleShape)
                        .onButtonPress(isActive = hasActiveButtons) { onClose() },
            ) {
                Image(
                    imageVector = Icons.Filled.Close,
                    contentDescription = "Dismiss",
                    colorFilter = ColorFilter.tint(toast.soleMessageColor(palette)),
                    modifier = Modifier.size(18.dp),
                )
            }
        }
    }
}

@Composable
private fun Toast.textStyle(
    size: TextUnit,
    color: Color,
    isBold: Boolean = false,
) = TextStyle(
    fontSize = size,
    color = color,
    // Like React Native: the text decides its own direction, the layout decides its side.
    textDirection = TextDirection.Content,
    textAlign = if (LocalLayoutDirection.current == LayoutDirection.Rtl) TextAlign.Right else TextAlign.Left,
    fontFamily =
        resolveFontFamilyFromReact(
            LocalContext.current,
            config.fontFamily,
            if (isBold) android.graphics.Typeface.BOLD else android.graphics.Typeface.NORMAL,
        ),
)

/** Makes the texts of a toast one element, which TalkBack can press and dismiss. */
private fun Modifier.toastSemantics(
    toast: Toast,
    isCovered: Boolean,
    onExpand: (() -> Unit)?,
): Modifier =
    if (isCovered) {
        // A covered card can't be used until its deck opens.
        clearAndSetSemantics { }
    } else {
        semantics(mergeDescendants = true) {
            dismiss {
                ToastManager.dismiss(toast.id, ToastDismissReason.USER)
                true
            }
            if (onExpand != null) {
                role = Role.Button
                onClick {
                    onExpand()
                    true
                }
            }
        }
    }

private fun Modifier.onToastPress(onPress: Func_void?): Modifier =
    if (onPress == null) {
        this
    } else {
        clickable(interactionSource = null, indication = null) { onPress.invoke() }
    }

/** An inactive button lets taps through to the deck. A disabled `clickable` would swallow them. */
private fun Modifier.onButtonPress(
    isActive: Boolean,
    isEnabled: Boolean = true,
    onPress: () -> Unit,
): Modifier = if (isActive) clickable(enabled = isEnabled, role = Role.Button, onClick = onPress) else this

/** Count pill, e.g. "3" or "99+". */
@Composable
private fun toastBadge(toast: Toast) {
    val badge = toast.badgeText ?: return
    Spacer(modifier = Modifier.width(8.dp))
    Box(
        modifier =
            Modifier
                .background(Color(0xFFDC2626), CircleShape)
                .padding(horizontal = 6.dp, vertical = 2.dp),
        contentAlignment = Alignment.Center,
    ) {
        BasicText(
            text = badge,
            style = TextStyle(fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color.White),
        )
    }
}

/** Button that runs the toast's action, then dismisses it. */
@Composable
private fun toastActionButton(
    toast: Toast,
    palette: ToastPalette,
    isActive: Boolean,
) {
    val action = toast.config.action ?: return
    val shape = RoundedCornerShape(10.dp)
    Spacer(modifier = Modifier.width(8.dp))
    Box(
        contentAlignment = Alignment.Center,
        modifier =
            Modifier
                .clip(shape)
                .background(palette.actionBackground)
                // A toast playing its exit animation no longer reacts.
                .onButtonPress(isActive = isActive, isEnabled = !toast.isRemoving) {
                    action.onPress.invoke()
                    ToastManager.dismiss(toast.id, ToastDismissReason.ACTION)
                }.heightIn(min = 36.dp)
                .padding(horizontal = 14.dp),
    ) {
        BasicText(
            text = action.label,
            maxLines = 1,
            style = toast.textStyle(13.sp, palette.actionLabel, isBold = true),
        )
    }
}

/**
 * Renders the icon for the toast, based on a sealed ToastIcon model.
 */
@Composable
private fun renderToastIcon(toastIcon: ToastIcon) {
    Crossfade(targetState = toastIcon, label = "toastIcon") { icon ->
        when (icon) {
            is ToastIcon.Progress -> {
                spinner(color = icon.color)
            }
            is ToastIcon.Image -> {
                val bitmap =
                    remember(icon.uri) {
                        val uri = icon.uri.removePrefix("file://")
                        try {
                            BitmapFactory.decodeFile(uri)
                        } catch (e: Exception) {
                            Log.e("ToastIcon", "Failed to decode image: $uri", e)
                            null
                        }
                    }
                if (bitmap != null) {
                    Image(
                        bitmap = bitmap.asImageBitmap(),
                        contentDescription = null,
                        modifier =
                            Modifier
                                .size(22.dp)
                                .clip(CircleShape),
                    )
                }
            }
            is ToastIcon.System -> {
                val imageVector: ImageVector? =
                    resolveSystemIcon(icon.name)
                imageVector?.let {
                    Image(
                        imageVector = it,
                        contentDescription = null,
                        modifier = Modifier.size(22.dp),
                        alignment = Alignment.Center,
                        colorFilter = ColorFilter.tint(icon.color),
                    )
                }
            }
        }
    }
}

@Composable
fun spinner(
    color: Color,
    size: Dp = 22.dp,
) {
    val infiniteTransition = rememberInfiniteTransition(label = "spinner")
    val angle by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 360f,
        animationSpec =
            infiniteRepeatable(
                animation = tween(durationMillis = 1000),
                repeatMode = RepeatMode.Restart,
            ),
        label = "angle",
    )

    // The other icons have some space around them, so leave some here too.
    Canvas(modifier = Modifier.size(size).padding(2.dp)) {
        val stroke = Stroke(width = 2.dp.toPx())
        drawArc(
            color = color,
            startAngle = angle,
            sweepAngle = 270f,
            useCenter = false,
            style = stroke,
        )
    }
}
