package com.margelo.nitro.nitrotoast

import android.util.Log
import com.margelo.nitro.NitroModules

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
