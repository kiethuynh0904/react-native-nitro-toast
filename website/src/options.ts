/** Options of `showToast`, as shown on the Options page. `scripts/check-options.ts`
 * fails the build when this list and `NitroToastConfig` do not have the same options. */
export type Option = {
  name: string
  type: string
  default: string
  /** May contain `code`. */
  description: string
}

export const options = {
  content: [
    {
      name: 'type',
      type: "'success' | 'error' | 'info' | 'warning' | 'default' | 'loading'",
      default: "'default'",
      description:
        'Sets the icon and colors. A `loading` toast shows a spinner and stays until you dismiss or update it.',
    },
    {
      name: 'title',
      type: 'string',
      default: 'by type',
      description:
        "Text above the message, e.g. Success. `''` hides it. Stacked toasts only show their message.",
    },
    {
      name: 'iconUri',
      type: 'string',
      default: 'none',
      description: 'Image file on the device that replaces the icon of the type.',
    },
    {
      name: 'action',
      type: '{ label: string, onPress: () => void }',
      default: 'none',
      description:
        'A button inside the toast. Tapping it runs `onPress`, then dismisses the toast.',
    },
    {
      name: 'toastId',
      type: 'string',
      default: 'generated',
      description: 'Showing a toast with the id of one on screen updates that toast.',
    },
  ],
  behavior: [
    {
      name: 'duration',
      type: 'number',
      default: '4000',
      description: 'Milliseconds on screen. `0` keeps the toast until you dismiss it.',
    },
    {
      name: 'position',
      type: "'top' | 'bottom'",
      default: "'bottom'",
      description: 'Side of the screen it appears on.',
    },
    {
      name: 'presentation',
      type: "'alert' | 'stacked'",
      default: "'alert'",
      description: 'A single toast, or several in a deck.',
    },
    {
      name: 'offset',
      type: 'number',
      default: '0',
      description:
        'Extra distance from the edge in points (iOS) or dp (Android), added to the safe area.',
    },
    {
      name: 'maxToasts',
      type: 'number',
      default: 'unlimited',
      description: 'Past this number, the oldest toast is dismissed.',
    },
    {
      name: 'haptics',
      type: 'boolean',
      default: 'false',
      description: 'Vibrates when the toast appears or changes.',
    },
  ],
  look: [
    {
      name: 'backgroundColor',
      type: 'string (hex)',
      default: 'by type',
      description: 'Color of the toast, e.g. `#4338CA`.',
    },
    {
      name: 'useOverlay',
      type: 'boolean',
      default: 'true',
      description:
        '`true` tints a neutral card with the color. `false` fills the card with it, and text and icon turn dark or white to stay readable.',
    },
    {
      name: 'titleColor',
      type: 'string (hex)',
      default: 'by type',
      description: 'Color of the title.',
    },
    {
      name: 'messageColor',
      type: 'string (hex)',
      default: 'by type',
      description: 'Color of the message.',
    },
    {
      name: 'fontFamily',
      type: 'string',
      default: 'system',
      description: 'Font of the title and message, e.g. `Rubik`.',
    },
    {
      name: 'maxWidth',
      type: 'number',
      default: '480',
      description:
        'Largest width of the card in points (iOS) or dp (Android). It matters on tablets.',
    },
  ],
  callbacks: [
    {
      name: 'onPress',
      type: '() => void',
      default: 'none',
      description: 'Runs when the toast is tapped. The tap does not dismiss it.',
    },
    {
      name: 'onDismiss',
      type: '(reason) => void',
      default: 'none',
      description:
        "Runs once when the toast leaves the screen. The reason is `'timeout'`, `'user'`, `'action'` or `'programmatic'`.",
    },
  ],
} satisfies Record<string, Option[]>
