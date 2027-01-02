# react-native-nitro-toast

[![npm](https://img.shields.io/npm/v/react-native-nitro-toast)](https://www.npmjs.com/package/react-native-nitro-toast)
[![downloads](https://img.shields.io/npm/dm/react-native-nitro-toast)](https://www.npmjs.com/package/react-native-nitro-toast)
[![license](https://img.shields.io/npm/l/react-native-nitro-toast)](./LICENSE)
[![sponsor](https://img.shields.io/badge/sponsor-GitHub-ea4aaa?logo=githubsponsors)](https://github.com/sponsors/kiethuynh0904)

Native toasts for React Native. SwiftUI on iOS, Jetpack Compose on Android, connected
with [Nitro Modules](https://nitro.margelo.com).

**[Read the documentation](https://kiethuynh0904.github.io/react-native-nitro-toast/)**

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

More in the [installation guide](https://kiethuynh0904.github.io/react-native-nitro-toast/start/installation/).

## Show a toast

```tsx
import { showToast } from 'react-native-nitro-toast'

showToast('Your changes are live.', { type: 'success', title: 'Saved' })
```

There is no provider or component to add. Call `showToast` from anywhere.

## Examples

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

It returns the result of your promise, and throws again when the promise fails. More in the
[promise guide](https://kiethuynh0904.github.io/react-native-nitro-toast/guides/promises/).

### Stack several toasts

![A stack of three toasts that opens into a list when tapped](./docs/stacked.gif)

```tsx
showToast('Lan asked for a review', { type: 'warning', presentation: 'stacked' })
showToast('Version 2.4 is live', { type: 'success', presentation: 'stacked' })
```

Behind an open stack, iOS blurs the screen and Android dims it. More in the
[stack guide](https://kiethuynh0904.github.io/react-native-nitro-toast/guides/stacked-toasts/).

## Documentation

| | |
|---|---|
| [Your first toast](https://kiethuynh0904.github.io/react-native-nitro-toast/start/first-toast/) | Types, titles, duration and position |
| [Buttons and taps](https://kiethuynh0904.github.io/react-native-nitro-toast/guides/actions/) | `action`, `onPress` and `onDismiss` |
| [Update and dismiss](https://kiethuynh0904.github.io/react-native-nitro-toast/guides/update-and-dismiss/) | Change a toast in place, or close it from code |
| [Style](https://kiethuynh0904.github.io/react-native-nitro-toast/guides/style/) | Colors, icon, font, and defaults for the whole app |
| [Accessibility](https://kiethuynh0904.github.io/react-native-nitro-toast/guides/accessibility/) | Screen readers, timing and right-to-left layouts |
| [Options](https://kiethuynh0904.github.io/react-native-nitro-toast/reference/options/) | Every option with its type and default |
| [Functions](https://kiethuynh0904.github.io/react-native-nitro-toast/reference/functions/) | Everything the library exports |
| [Troubleshooting](https://kiethuynh0904.github.io/react-native-nitro-toast/reference/troubleshooting/) | Common problems and their fixes |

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

## Support the project

If this library saves you time, you can
[sponsor its development on GitHub](https://github.com/sponsors/kiethuynh0904).

## License

[MIT](./LICENSE). Made by [Kiet Huynh](https://github.com/kiethuynh0904).
