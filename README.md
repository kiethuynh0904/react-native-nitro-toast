# react-native-nitro-toast

[![npm](https://img.shields.io/npm/v/react-native-nitro-toast)](https://www.npmjs.com/package/react-native-nitro-toast)
[![downloads](https://img.shields.io/npm/dm/react-native-nitro-toast)](https://www.npmjs.com/package/react-native-nitro-toast)
[![license](https://img.shields.io/npm/l/react-native-nitro-toast)](./LICENSE)

Native toasts for React Native. SwiftUI on iOS, Jetpack Compose on Android, connected
with [Nitro Modules](https://nitro.margelo.com).

![The example app on iOS and Android: toast types, undo, a new mail, an upload and a stack of toasts](./docs/demo.gif)

- **Six types**, with colors for light and dark mode
- **Action button** and tap handler
- **Promises**: one toast goes from loading to success or error
- **Stacks**: several toasts in a deck that opens when tapped
- **Gestures**: swipe to dismiss, hold to pause the timer
- **Accessible**: read aloud by VoiceOver and TalkBack, with right-to-left layouts
- **Your style**: colors, icon, font, position, haptics

## Install

**Expo**

```sh
npx expo install react-native-nitro-toast react-native-nitro-modules
npx expo run:ios # or run:android
```

The library has native code, so it needs a
[development build](https://docs.expo.dev/develop/development-builds/introduction/). It does
not run in Expo Go. There is no config plugin to add.

**React Native without Expo**

```sh
npm install react-native-nitro-toast react-native-nitro-modules
cd ios && pod install
```

| | Requirement |
|---|---|
| React Native | 0.78 or later, with the **New Architecture** |
| React | 18 or later |
| `react-native-nitro-modules` | 0.35 or later |
| iOS | 15.1 or later, visionOS 1.0 |
| Android | `minSdk` 23 |
| Expo | SDK 53 or later, tested with SDK 58 |

More in the [installation guide](./docs/INSTALLATION.md).

## Show a toast

```tsx
import { showToast } from 'react-native-nitro-toast'

showToast('Your changes are live.', { type: 'success', title: 'Saved' })
```

There is no provider or component to add. Call `showToast` from anywhere.

## Recipes

### Undo

![Archiving a mail, then bringing it back with the Undo button of the toast](./docs/undo.gif)

```tsx
showToast(mail.subject, {
  type: 'success',
  title: 'Archived',
  action: { label: 'Undo', onPress: () => restore(mail.id) },
  onDismiss: (reason) => {
    // Delete for real once Undo is no longer possible.
    if (reason !== 'action') deleteMail(mail.id)
  },
})
```

### Follow a promise

![A toast that changes from Uploading to Uploaded](./docs/promise.gif)

```tsx
import { showToastPromise } from 'react-native-nitro-toast'

await showToastPromise(
  uploadPhotos(),
  {
    loading: '24 photos to your library',
    success: (count) => `${count} photos are in your library`,
    error: (e) => (e instanceof Error ? e.message : 'Something went wrong'),
  },
  {
    position: 'top',
    loading: { title: 'Uploading' },
    success: { title: 'Uploaded' },
    error: { title: 'Upload stopped' },
  }
)
```

It returns the result of your promise, and throws again when the promise fails.

### Stack several toasts

![A stack of three toasts that opens into a list when tapped](./docs/stacked.gif)

```tsx
showToast('Lan asked for a review', { type: 'warning', presentation: 'stacked' })
showToast('Version 2.4 is live', { type: 'success', presentation: 'stacked' })
```

Behind an open stack, iOS blurs the screen and Android dims it. More in the
[stack guide](./docs/stacked.md).

### Open something on tap

```tsx
const id = showToast('The keys are at the front desk', {
  type: 'info',
  title: 'Mira Okafor',
  onPress: () => {
    navigation.navigate('Inbox')
    dismissToast(id)
  },
})
```

### Update or dismiss a toast

```tsx
const id = showToast('Syncing', { type: 'loading' }) // stays until you dismiss it

showToast('Synced', { toastId: id, type: 'success' }) // replaces it in place
dismissToast(id)
dismissAllToasts()
```

### Use your own colors

```tsx
showToast('Welcome to the team', {
  backgroundColor: '#4338CA',
  useOverlay: false, // fill the card; text and icon turn white or dark to stay readable
})
```

For your own icon, see the [icon guide](./docs/CUSTOM_ICON.md).

### Set defaults for the whole app

```tsx
import { configure } from 'react-native-nitro-toast'

configure({ position: 'top', haptics: true })
```

Options in a `showToast` call win over these.

## Accessibility

- VoiceOver and TalkBack read a toast aloud when it appears or changes. Focus stays where
  it is, and an error interrupts other speech on iOS.
- People can press a toast, use its buttons, open a stack and dismiss it with a screen reader.
- Toasts with a button or `onPress` stay for at least 10 seconds while VoiceOver or Switch
  Control is on. Android uses the "Time to take action" setting of the phone.
- Toasts are laid out right to left when the app is, `I18nManager.forceRTL` included.

## Options

The second argument of `showToast`. Every option is optional.

| Prop             | Type                         | Default     | Description                                |
|------------------|------------------------------|-------------|--------------------------------------------|
| `type`           | `success`, `error`, `info`, `warning`, `default`, `loading` | `'default'` | Predefined visual styles, including loading indicator |
| `title`          | `string`                     | `null`      | Optional title. Pass empty string `""` to hide title completely |
| `fontFamily`     | `string`                     | `null`      | Font family, e.g. `Rubik`. On Android it is the file name in `assets/fonts`: `Rubik.ttf`, plus `Rubik_bold.ttf` for the title. |
| `duration`       | `number` (MS)                | `4000`      | Auto-dismiss duration (0 for sticky/manual)       |
| `position`       | `'top'` \| `'bottom'`        | `'bottom'`  | Toast position                             |
| `presentation`   | `'stacked'` \| `'alert'`     | `'alert'`   | `alert`: single toast. `stacked`: queue multiple toasts. |
| `haptics`        | `boolean`                    | `false`     | Enable haptic feedback |
| `iconUri`        | `string` (URI)               | `undefined` | Custom icon image URI. |
| `backgroundColor`| `string` (HEX)               | Varies by type | Custom background                       |
| `titleColor`     | `string` (HEX)               | Varies by type      | Custom title color (optional)              |
| `messageColor`   | `string` (HEX)               | Varies by type      | Custom message color (optional)            |
| `useOverlay`     | `boolean`                    | `true`      | `true`: a neutral card with a light tint of the toast color. `false`: the card is filled with the color, and text and icon turn dark or white to stay readable. |
| `maxWidth`       | `number` (pt/dp)             | `480`       | Max toast width; caps + centers on large screens (iPad/tablet), no-op on phones |
| `maxToasts`      | `number`                     | unlimited   | Max toasts kept on screen; the oldest is dismissed past the limit |
| `offset`         | `number` (pt/dp)             | `0`         | Extra distance from the edge on the `position` side (added to the safe-area inset) |
| `onPress`        | `() => void`                 | `undefined` | Runs when the user taps the toast body. The tap does not dismiss the toast. In a collapsed `stacked` deck with several toasts, a tap expands the deck instead. |
| `action`         | `{ label: string, onPress: () => void }` | `undefined` | A button inside the toast, e.g. "Undo". Tapping it runs `onPress`, then dismisses the toast. |
| `onDismiss`      | `(reason) => void`           | `undefined` | Runs once when the toast leaves the screen. `reason` is `'timeout'`, `'user'`, `'action'` or `'programmatic'`. |
| `toastId`        | `string`                     | generated   | Id of the toast. Showing a toast with the id of one on screen updates that toast. |

## Example app

The [example app](./example) has the screens from the video, and a playground that lets
you try every option and copy the code.

## Need JSX inside a toast?

Toasts are drawn by native code, so they can't hold React components. For that, use a
JavaScript library such as
[react-native-toast-message](https://github.com/calintamas/react-native-toast-message).

## Contributing

[Issues](https://github.com/kiethuynh0904/react-native-nitro-toast/issues) and
[pull requests](https://github.com/kiethuynh0904/react-native-nitro-toast/pulls) are
welcome. See the [roadmap](./docs/ROADMAP.md) for what is next, and the
[changelog](./CHANGELOG.md) for what changed.

## License

[MIT](./LICENSE). Made by [Kiet Huynh](https://github.com/kiethuynh0904).
