package com.margelo.nitro.nitrotoast

import android.util.Log
import androidx.annotation.Keep
import com.facebook.proguard.annotations.DoNotStrip
import com.margelo.nitro.NitroModules

// Only C++ creates this class, by name, so R8 would remove it as unused.
@Keep
@DoNotStrip
class HybridNitroToast : HybridNitroToastSpec() {
    override val memorySize: Long
        get() = 0L

    override fun show(
        message: String,
        config: NitroToastConfig,
    ): String {
        val toastId =
            config.toastId ?: java.util.UUID
                .randomUUID()
                .toString()
        val activity = NitroModules.applicationContext?.currentActivity
        if (activity != null) {
            ToastManager.show(activity, toastId, message, config)
        } else {
            Log.w("NitroToast", "No current Activity, so the toast was not shown")
        }
        return toastId
    }

    override fun dismiss(toastId: String) {
        ToastManager.dismiss(toastId)
    }

    override fun dismissAll() {
        ToastManager.dismissAll()
    }
}
