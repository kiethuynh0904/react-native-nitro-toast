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
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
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
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/** Max width of a toast card — caps + centers on large screens (tablets); no-op on phones. */
private val MAX_TOAST_WIDTH = 480.dp

@Composable
fun toastView(toast: Toast) {
//    val scale by animateFloatAsState(if (toast.isUpdating) 1.05f else 1.0f)
    val context = LocalContext.current

    // Animate overlayColor
    val animatedOverlayColor by animateColorAsState(targetValue = toast.overlayColor, label = "overlayColor")

    val containerModifier =
        Modifier
            .widthIn(max = toast.config.maxWidth?.dp ?: MAX_TOAST_WIDTH)
            .fillMaxWidth()
            .padding(horizontal = 15.dp)
            .shadow(1.5.dp, RoundedCornerShape(12.dp))
            .background(Color.White, RoundedCornerShape(12.dp))
            .border(0.5.dp, toast.backgroundColor, RoundedCornerShape(12.dp))
            .onToastPress(toast.config.onPress)

    Box(modifier = containerModifier) {
        Box(
            modifier =
                Modifier
                    .matchParentSize()
                    .background(animatedOverlayColor, RoundedCornerShape(12.dp)),
        )

        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier.padding(vertical = 12.dp, horizontal = 15.dp),
        ) {
            renderToastIcon(toast)

            Spacer(modifier = Modifier.width(12.dp))

            Column(modifier = Modifier.weight(1f)) {
                if (toast.title.isNotEmpty()) {
                    Crossfade(
                        targetState = toast.title,
                        label = "toastTitle",
                    ) { title ->
                        BasicText(
                            text = title,
                            style =
                                TextStyle(
                                    fontSize = 14.sp,
                                    color = toast.titleColor,
                                    fontFamily =
                                        resolveFontFamilyFromReact(
                                            context,
                                            toast.config.fontFamily,
                                            android.graphics.Typeface.BOLD,
                                        ),
                                ),
                        )
                    }
                }
                Crossfade(
                    targetState = toast.message,
                    label = "toastMessage",
                ) { message ->
                    BasicText(
                        text = message,
                        style =
                            TextStyle(
                                fontSize = 13.sp,
                                color = toast.messageColor,
                                fontFamily =
                                    resolveFontFamilyFromReact(
                                        context,
                                        toast.config.fontFamily,
                                        android.graphics.Typeface.NORMAL,
                                    ),
                            ),
                    )
                }
            }

            toastBadge(toast)
            toastActionButton(toast)
        }
    }
}

/** Makes the toast body tappable, only when a handler is provided. */
private fun Modifier.onToastPress(onPress: Func_void?): Modifier =
    if (onPress == null) {
        this
    } else {
        clickable(interactionSource = null, indication = null) { onPress.invoke() }
    }

/** Count pill, e.g. "3" or "99+". */
@Composable
private fun toastBadge(toast: Toast) {
    val badge = toast.badgeText ?: return
    Spacer(modifier = Modifier.width(8.dp))
    Box(
        modifier =
            Modifier
                .background(Color.Red, CircleShape)
                .padding(horizontal = 6.dp, vertical = 2.dp),
        contentAlignment = Alignment.Center,
    ) {
        BasicText(
            text = badge,
            style = TextStyle(fontSize = 11.sp, color = Color.White),
        )
    }
}

/** Button that runs the toast's action, then dismisses it. */
@Composable
private fun toastActionButton(
    toast: Toast,
    color: Color = toast.iconColor,
) {
    val action = toast.config.action ?: return
    val context = LocalContext.current
    Spacer(modifier = Modifier.width(4.dp))
    BasicText(
        text = action.label,
        maxLines = 1,
        style =
            TextStyle(
                fontSize = 13.sp,
                color = color,
                fontWeight = FontWeight.Bold,
                fontFamily =
                    resolveFontFamilyFromReact(
                        context,
                        toast.config.fontFamily,
                        android.graphics.Typeface.BOLD,
                    ),
            ),
        modifier =
            Modifier
                // A toast playing its exit animation no longer reacts.
                .clickable(enabled = !toast.isRemoving, role = Role.Button) {
                    action.onPress.invoke()
                    ToastManager.dismiss(toast.id, ToastDismissReason.ACTION)
                }.padding(horizontal = 8.dp, vertical = 6.dp),
    )
}

/**
 * Stacked-mode card: neutral surface, type icon + message, and an X to dismiss.
 * Mirrors the iOS stacked toast (no type-colored background, no title).
 */
@Composable
fun stackedToastCard(
    toast: Toast,
    isPressable: Boolean,
    onDismiss: () -> Unit,
) {
    val context = LocalContext.current
    Box(
        modifier =
            Modifier
                .widthIn(max = toast.config.maxWidth?.dp ?: MAX_TOAST_WIDTH)
                .fillMaxWidth()
                .padding(horizontal = 15.dp)
                .shadow(2.dp, RoundedCornerShape(28.dp))
                .background(Color.White, RoundedCornerShape(28.dp))
                .onToastPress(toast.config.onPress.takeIf { isPressable }),
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier.padding(vertical = 12.dp, horizontal = 15.dp),
        ) {
            renderToastIcon(toast)

            Spacer(modifier = Modifier.width(12.dp))

            BasicText(
                text = toast.message,
                modifier = Modifier.weight(1f),
                style =
                    TextStyle(
                        fontSize = 13.sp,
                        color = Color(0xFF11141A),
                        fontFamily =
                            resolveFontFamilyFromReact(
                                context,
                                toast.config.fontFamily,
                                android.graphics.Typeface.NORMAL,
                            ),
                    ),
            )

            toastBadge(toast)
            // The card is always white, so the type color is readable here.
            toastActionButton(toast, color = toast.backgroundColor)

            Spacer(modifier = Modifier.width(8.dp))

            Image(
                imageVector = Icons.Filled.Close,
                contentDescription = "Dismiss",
                colorFilter = ColorFilter.tint(Color(0xFF9AA0AC)),
                modifier =
                    Modifier
                        .size(20.dp)
                        .clip(CircleShape)
                        .clickable { onDismiss() },
            )
        }
    }
}

/**
 * Renders the icon for the toast, based on a sealed ToastIcon model.
 */
@Composable
private fun renderToastIcon(toast: Toast) {
    Crossfade(targetState = toast.icon, label = "toastIcon") { icon ->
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
                                .size(20.dp)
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
                        modifier = Modifier.size(20.dp),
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
    size: Dp = 20.dp,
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

    Canvas(modifier = Modifier.size(size)) {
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
