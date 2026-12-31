import type { HybridObject } from 'react-native-nitro-modules'

/**
 * Type of toast notification to display.
 * - `success`: Green toast with checkmark icon
 * - `error`: Red toast with error icon
 * - `warning`: Yellow toast with warning icon
 * - `info`: Blue toast with info icon
 * - `loading`: Gray toast with spinning icon
 * - `default`: Gray toast with default icon
 */
export type AlertToastType =
  | 'success'
  | 'error'
  | 'warning'
  | 'info'
  | 'loading'
  | 'default'

/**
 * How the toast should be presented on screen.
 * - `alert`: Single toast notification
 * - `stacked`: Multiple toasts stacked on top of each other
 */
export type PresentationToastType = 'alert' | 'stacked'

/**
 * Position of the toast on screen.
 * - `top`: Toast appears at the top of the screen
 * - `bottom`: Toast appears at the bottom of the screen
 */
export type PositionToastType = 'top' | 'bottom'

/**
 * Why a toast left the screen.
 * - `timeout`: Its `duration` ran out
 * - `user`: The user swiped it away or tapped its close button
 * - `action`: The user tapped its action button
 * - `programmatic`: `dismissToast`, `dismissAllToasts` or the `maxToasts` limit removed it
 */
export type ToastDismissReason = 'timeout' | 'user' | 'action' | 'programmatic'

/**
 * A button shown inside the toast, e.g. "Undo".
 */
export type ToastAction = {
  /** Text of the button */
  label: string
  /** Invoked when the user taps the button. The toast is dismissed afterwards. */
  onPress: () => void
}

/**
 * Configuration options for toast notifications.
 */
export type NitroToastConfig = {
  /** Unique identifier for the toast, used to dismiss/update the toast */
  toastId?:string
  /** Type of toast to display */
  type: AlertToastType
  /** How the toast should be presented */
  presentation: PresentationToastType
  /** Duration in milliseconds before toast auto-dismisses (0 for no auto-dismiss) */
  duration: number
  /** Optional title text to display above the message */
  title?: string
  /** Position of the toast on screen */
  position: PositionToastType
  /** Custom background color in HEX format (e.g. '#FF0000') */
  backgroundColor?: string
  /** Custom title text color in HEX format */
  titleColor?: string
  /** Custom message text color in HEX format */
  messageColor?: string
  /** Whether to show a semi-transparent overlay behind the toast */
  useOverlay: boolean
  /** Whether to trigger haptic feedback when toast appears */
  haptics?: boolean
  /** Your custom icon to display in the toast */
  iconUri?: string
  /** Custom font family to display in the toast
   * @example 'Rubik-Regular'
  */
  fontFamily?: string
  /** Max width of the toast card in points (iOS) / dp (Android).
   * Caps and centers the toast on large screens (iPad / tablets);
   * has no effect on phones narrower than this. Defaults to 480. */
  maxWidth?: number
  /** Max number of toasts kept on screen at once; the oldest is dismissed
   * when the limit is exceeded. Unlimited when omitted. */
  maxToasts?: number
  /** Extra distance (in points/dp) from the screen edge on the toast's
   * `position` side, added on top of the safe-area inset. Defaults to 0. */
  offset?: number
  /** Invoked when the user taps the toast body (e.g. to open what it is about).
   * The tap does not dismiss the toast. In a collapsed `stacked` deck with several
   * toasts, a tap expands the deck instead. */
  onPress?: () => void
  /** Unread/count badge rendered on the toast (e.g. an inbox message count). A
   * value `<= 0` or omitted hides the badge; values above 99 display as `99+`. */
  badgeCount?: number
  /** A button inside the toast, e.g. "Undo". Tapping it dismisses the toast. */
  action?: ToastAction
  /** Invoked once when the toast leaves the screen, with the reason. Showing a toast
   * again with the same `toastId` updates it and does not count as leaving. */
  onDismiss?: (reason: ToastDismissReason) => void
}

/**
 * Native toast module interface.
 * Handles the actual display of toast notifications on iOS and Android.
 */
export interface NitroToast
  extends HybridObject<{ ios: 'swift'; android: 'kotlin' }> {
  /**
   * Shows a toast notification with the given message and configuration.
   * @param message - The text message to display in the toast
   * @param config - Configuration options for the toast
   */
  show(message: string, config: NitroToastConfig): string

  /**
   * Dismisses the toast with the given ID.
   * @param toastId - The ID of the toast to dismiss
   */
  dismiss(toastId:string) : void

  /**
   * Dismisses all currently visible toasts.
   */
  dismissAll(): void
}
