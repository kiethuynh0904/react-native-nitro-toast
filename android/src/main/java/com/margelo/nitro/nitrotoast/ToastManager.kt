package com.margelo.nitro.nitrotoast

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.content.Context
import android.os.Build
import android.os.SystemClock
import android.os.VibrationEffect
import android.os.Vibrator
import android.view.View
import android.view.ViewGroup
import android.view.accessibility.AccessibilityManager
import androidx.annotation.RequiresPermission
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.platform.ComposeView
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.unit.LayoutDirection
import com.facebook.react.modules.i18nmanager.I18nUtil
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import kotlinx.coroutines.withTimeoutOrNull

/** Duration of the toast enter/exit and update animations, in milliseconds. */
private const val ANIMATION_DURATION_MS = 300L

/**
 * State behind the toast UI. Must only be changed on the main thread:
 * [ToastManager] moves every call there.
 */
class ToastListState {
    private val _toasts = MutableStateFlow(emptyList<Toast>())
    val toasts = _toasts.asStateFlow()

    /** Ids of the toasts the user is currently holding. */
    private val _heldToastIds = MutableStateFlow(emptySet<String>())
    val heldToastIds = _heldToastIds.asStateFlow()

    /** Position of the stacked deck that is expanded, or null when none is. */
    private val _expandedPosition = MutableStateFlow<PositionToastType?>(null)
    val expandedPosition = _expandedPosition.asStateFlow()

    fun find(toastId: String): Toast? = _toasts.value.find { it.id == toastId }

    fun setExpanded(
        position: PositionToastType,
        expanded: Boolean,
    ) {
        if (expanded) {
            _expandedPosition.value = position
        } else if (_expandedPosition.value == position) {
            _expandedPosition.value = null
        }
    }

    fun setHeld(
        toastId: String,
        held: Boolean,
    ) {
        _heldToastIds.update { if (held) it + toastId else it - toastId }
    }

    fun add(toast: Toast) {
        _toasts.update { it + toast }
    }

    fun update(
        toastId: String,
        transform: (Toast) -> Toast,
    ) {
        _toasts.update { list -> list.map { if (it.id == toastId) transform(it) else it } }
        collapseEmptyDeck()
    }

    fun remove(toastId: String) {
        _toasts.update { list -> list.filterNot { it.id == toastId } }
        setHeld(toastId, false)
        collapseEmptyDeck()
    }

    private fun collapseEmptyDeck() {
        val position = _expandedPosition.value ?: return
        if (_toasts.value.none { it.isInDeck(position) }) _expandedPosition.value = null
    }
}

object ToastManager {
    // Every public entry point launches on this scope, so calls from the JS thread
    // run on the main thread in the order they were made.
    private val scope = CoroutineScope(Dispatchers.Main + SupervisorJob())
    private var toastContainer: ComposeView? = null
    private val state = ToastListState()

    /** One job per toast: its auto-dismiss countdown, or its exit animation. */
    private val toastJobs = mutableMapOf<String, Job>()

    @SuppressLint("MissingPermission")
    fun show(
        activity: Activity,
        toastId: String,
        message: String,
        config: NitroToastConfig,
    ) {
        scope.launch {
            // Always trigger haptics if requested, regardless of new or updating
            if (config.haptics == true) {
                triggerHaptics(activity, config.type)
            }

            ensureToastContainer(activity)

            if (state.find(toastId) != null) {
                updateToast(toastId, message, config)
            } else {
                state.add(Toast(id = toastId, message = message, config = config))
                enforceMaxToasts(config)
            }
            announce(toastId)

            toastJobs[toastId]?.cancel()
            toastJobs[toastId] = scope.launch { runLifecycle(toastId, config, accessibleDuration(activity, config)) }
        }
    }

    fun dismiss(
        toastId: String,
        reason: ToastDismissReason = ToastDismissReason.PROGRAMMATIC,
    ) {
        scope.launch { startRemoval(toastId, reason) }
    }

    fun dismissAll() {
        scope.launch {
            state.toasts.value.forEach { startRemoval(it.id, ToastDismissReason.PROGRAMMATIC) }
        }
    }

    // Also brings back a toast that is playing its exit animation.
    private fun updateToast(
        toastId: String,
        message: String,
        config: NitroToastConfig,
    ) {
        state.update(toastId) {
            it.copy(message = message, config = config, isUpdating = true, isRemoving = false)
        }
        scope.launch {
            delay(ANIMATION_DURATION_MS)
            state.update(toastId) { it.copy(isUpdating = false) }
        }
    }

    /** Reads a toast aloud without moving the TalkBack focus. Does nothing when TalkBack is off. */
    @Suppress("DEPRECATION")
    private fun announce(toastId: String) {
        val toast = state.find(toastId) ?: return
        toastContainer?.announceForAccessibility(listOfNotNull(toast.visibleTitle, toast.message).joinToString())
    }

    /** The duration of a toast, or longer when the user asked Android for more time to act. */
    private fun accessibleDuration(
        context: Context,
        config: NitroToastConfig,
    ): Long {
        val duration = config.duration.toLong()
        if (duration <= 0 || Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) return duration
        val manager = context.getSystemService(AccessibilityManager::class.java) ?: return duration
        var content = AccessibilityManager.FLAG_CONTENT_ICONS or AccessibilityManager.FLAG_CONTENT_TEXT
        if (config.action != null || config.onPress != null) {
            content = content or AccessibilityManager.FLAG_CONTENT_CONTROLS
        }
        return manager.getRecommendedTimeoutMillis(duration.toInt(), content).toLong()
    }

    /** Dismisses the oldest toasts beyond the cap, ignoring those already leaving. */
    private fun enforceMaxToasts(config: NitroToastConfig) {
        val max = config.maxToasts ?: return
        if (max < 1) return
        val active = state.toasts.value.filterNot { it.isRemoving }
        active.dropLast(max.toInt()).forEach { startRemoval(it.id, ToastDismissReason.PROGRAMMATIC) }
    }

    /**
     * Plays the exit animation, then drops the toast and reports [reason]. A toast that
     * is shown again before the animation ends stays, and nothing is reported.
     */
    private fun startRemoval(
        toastId: String,
        reason: ToastDismissReason,
    ) {
        val toast = state.find(toastId) ?: return
        if (toast.isRemoving) return
        toastJobs[toastId]?.cancel()
        state.update(toastId) { it.copy(isVisible = false, isRemoving = true) }
        toastJobs[toastId] =
            scope.launch {
                delay(ANIMATION_DURATION_MS)
                state.remove(toastId)
                toastJobs.remove(toastId)
                if (state.toasts.value.isEmpty()) removeContainer()
                toast.config.onDismiss?.invoke(reason)
            }
    }

    @RequiresPermission(Manifest.permission.VIBRATE)
    private fun triggerHaptics(
        context: Context,
        type: AlertToastType?,
    ) {
        val vibrator = context.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
        if (vibrator != null && vibrator.hasVibrator()) {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                val effect =
                    when (type) {
                        AlertToastType.SUCCESS -> VibrationEffect.createOneShot(40, VibrationEffect.DEFAULT_AMPLITUDE)
                        AlertToastType.ERROR -> VibrationEffect.createOneShot(60, VibrationEffect.DEFAULT_AMPLITUDE)
                        AlertToastType.WARNING -> VibrationEffect.createOneShot(50, VibrationEffect.DEFAULT_AMPLITUDE)
                        else -> VibrationEffect.createOneShot(30, VibrationEffect.DEFAULT_AMPLITUDE)
                    }
                vibrator.vibrate(effect)
            } else {
                @Suppress("DEPRECATION")
                vibrator.vibrate(40)
            }
        }
    }

    /**
     * Makes sure the toast UI is attached to [activity]. A container left over from
     * another Activity (for example after a recreation) is replaced.
     */
    private fun ensureToastContainer(activity: Activity) {
        if (toastContainer?.context === activity) return
        removeContainer()

        val decorView = activity.window?.decorView as? ViewGroup ?: return
        // Follow React Native, which can force or forbid right-to-left layouts.
        val direction = if (I18nUtil.instance.isRTL(activity)) LayoutDirection.Rtl else LayoutDirection.Ltr
        val container =
            ComposeView(activity).apply {
                setContent {
                    CompositionLocalProvider(LocalLayoutDirection provides direction) { toastList(state = state) }
                }
                layoutParams =
                    ViewGroup.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT,
                        ViewGroup.LayoutParams.MATCH_PARENT,
                    )
            }
        // Drop the reference when the Activity goes away, so it is not leaked.
        container.addOnAttachStateChangeListener(
            object : View.OnAttachStateChangeListener {
                override fun onViewAttachedToWindow(view: View) = Unit

                override fun onViewDetachedFromWindow(view: View) {
                    if (toastContainer === view) toastContainer = null
                }
            },
        )
        toastContainer = container
        decorView.addView(container)
    }

    private fun removeContainer() {
        val container = toastContainer ?: return
        toastContainer = null
        (container.parent as? ViewGroup)?.removeView(container)
    }

    private suspend fun runLifecycle(
        toastId: String,
        config: NitroToastConfig,
        duration: Long,
    ) {
        delay(16) // let the hidden toast compose once, so that its entry animates
        state.update(toastId) { it.copy(isVisible = true) }

        if (duration <= 0) return

        var remaining = duration - ANIMATION_DURATION_MS
        // Paused while held, or while the deck this toast belongs to is expanded.
        val paused =
            combine(state.heldToastIds, state.expandedPosition) { held, expanded ->
                toastId in held ||
                    (config.presentation == PresentationToastType.STACKED && config.position == expanded)
            }
        while (remaining > 0) {
            paused.first { !it } // suspend until not paused (no polling)
            val start = SystemClock.elapsedRealtime()
            // Sleep the remaining time, waking early if it becomes paused.
            val becamePaused =
                withTimeoutOrNull(remaining) {
                    paused.first { it }
                    true
                }
            if (becamePaused == null) {
                remaining = 0
            } else {
                remaining -= SystemClock.elapsedRealtime() - start
            }
        }
        // Removal runs in its own job, so cancelling this one is safe.
        startRemoval(toastId, ToastDismissReason.TIMEOUT)
    }
}
