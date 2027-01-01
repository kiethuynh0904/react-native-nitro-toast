package com.margelo.nitro.nitrotoast

import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.unit.dp
import androidx.compose.ui.zIndex

private val positions = listOf(PositionToastType.TOP, PositionToastType.BOTTOM)

private val PositionToastType.alignment: Alignment
    get() = if (this == PositionToastType.TOP) Alignment.TopCenter else Alignment.BottomCenter

/** Keeps a group of toasts clear of the system bar and the caller's `offset`. */
private fun Modifier.edgePadding(
    position: PositionToastType,
    toasts: List<Toast>,
): Modifier {
    val distance = 16.dp + (toasts.firstOrNull()?.config?.offset ?: 0.0).dp
    return if (position == PositionToastType.TOP) {
        statusBarsPadding().padding(top = distance)
    } else {
        navigationBarsPadding().padding(bottom = distance)
    }
}

/**
 * Root of the toast UI. Toasts are grouped by presentation and position, so toasts
 * with different settings can be on screen together without affecting each other.
 */
@Composable
fun toastList(state: ToastListState) {
    val toasts by state.toasts.collectAsState()
    val (stacked, alerts) = toasts.partition { it.config.presentation == PresentationToastType.STACKED }

    Box(modifier = Modifier.fillMaxSize()) {
        positions.forEach { position ->
            key("alert", position) {
                alertToastList(state, position, alerts.filter { it.config.position == position })
            }
        }
        positions.forEach { position ->
            key("stacked", position) {
                stackedToastList(state, position, stacked.filter { it.config.position == position })
            }
        }
    }
}

@Composable
private fun BoxScope.alertToastList(
    state: ToastListState,
    position: PositionToastType,
    toasts: List<Toast>,
) {
    if (toasts.isEmpty()) return

    Column(
        verticalArrangement = Arrangement.spacedBy(8.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier =
            Modifier
                .align(position.alignment)
                .edgePadding(position, toasts),
    ) {
        toasts.forEach { toast ->
            key(toast.id) {
                draggableToast(
                    toast = toast,
                    position = position.alignment,
                    onPaused = { state.setHeld(toast.id, it) },
                    onDismiss = { ToastManager.dismiss(toast.id, ToastDismissReason.USER) },
                )
            }
        }
    }
}

/**
 * Stacked presentation: a deck anchored to the top or bottom edge. Collapsed, the
 * newest toast sits in front, next to the edge, and older ones peek scaled-down behind
 * it; tapping expands into a vertical list (with a dim scrim). Mirrors iOS
 * `ToastStackView`. Blur backdrop is API 31+ only, so a dim scrim is used for parity
 * across versions.
 */
@Composable
private fun BoxScope.stackedToastList(
    state: ToastListState,
    position: PositionToastType,
    toasts: List<Toast>,
) {
    if (toasts.isEmpty()) return

    val expandedPosition by state.expandedPosition.collectAsState()
    val isExpanded = expandedPosition == position

    val scrimAlpha by animateFloatAsState(
        targetValue = if (isExpanded) 0.25f else 0f,
        label = "scrim",
    )
    val spacing by animateDpAsState(
        targetValue = if (isExpanded) 10.dp else (-44).dp,
        animationSpec = spring(stiffness = Spring.StiffnessMediumLow),
        label = "spacing",
    )

    // Dim backdrop while expanded; tap to collapse.
    if (scrimAlpha > 0f) {
        Box(
            modifier =
                Modifier
                    .fillMaxSize()
                    .background(Color.Black.copy(alpha = scrimAlpha))
                    .pointerInput(Unit) {
                        detectTapGestures { state.setExpanded(position, false) }
                    },
        )
    }

    // Single column for both states — animating spacing (overlap when collapsed)
    // + per-toast scale gives a smooth deck <-> list morph (no layout swap).
    Column(
        verticalArrangement = Arrangement.spacedBy(spacing),
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier =
            Modifier
                .align(position.alignment)
                .edgePadding(position, toasts)
                .pointerInput(Unit) {
                    detectTapGestures {
                        state.setExpanded(position, state.expandedPosition.value != position)
                    }
                },
    ) {
        // The newest toast goes next to the edge.
        val ordered = if (position == PositionToastType.TOP) toasts.asReversed() else toasts
        ordered.forEachIndexed { index, toast ->
            key(toast.id) {
                val age = if (position == PositionToastType.TOP) index else ordered.lastIndex - index
                val scale by animateFloatAsState(
                    targetValue = if (isExpanded) 1f else 1f - age.coerceAtMost(2) * 0.06f,
                    animationSpec =
                        spring(
                            dampingRatio = Spring.DampingRatioLowBouncy,
                            stiffness = Spring.StiffnessLow,
                        ),
                    label = "deckScale",
                )
                // Only three layers show; older cards sit right behind the third.
                val hiddenShift by animateDpAsState(
                    targetValue = if (isExpanded) 0.dp else 12.dp * (age - 2).coerceAtLeast(0),
                    label = "deckShift",
                )
                Box(
                    modifier =
                        Modifier
                            .zIndex(-age.toFloat())
                            .graphicsLayer {
                                scaleX = scale
                                scaleY = scale
                                translationY =
                                    if (position == PositionToastType.TOP) -hiddenShift.toPx() else hiddenShift.toPx()
                            },
                ) {
                    draggableToast(
                        toast = toast,
                        position = position.alignment,
                        onPaused = { state.setHeld(toast.id, it) },
                        onDismiss = { ToastManager.dismiss(toast.id, ToastDismissReason.USER) },
                    ) {
                        toastCard(
                            toast = toast,
                            // Tapping a collapsed deck expands it.
                            isPressable = isExpanded || toasts.size == 1,
                            hasActiveButtons = isExpanded || age == 0,
                            onExpand =
                                { state.setExpanded(position, true) }.takeIf { !isExpanded && toasts.size > 1 },
                            onClose = { ToastManager.dismiss(toast.id, ToastDismissReason.USER) },
                        )
                    }
                }
            }
        }
    }
}
