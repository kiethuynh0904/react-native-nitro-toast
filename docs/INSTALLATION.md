# 📋 Requirements

> This package uses [NitroModules](https://nitro.margelo.com/).  
> Please ensure your setup meets the [minimum requirements](https://nitro.margelo.com/docs/minimum-requirements).

**System Requirements**
- React Native: **≥ 0.78**, with the New Architecture
- iOS: **Xcode ≥ 16.0**
- Android: **Kotlin ≥ 2.0.0**

---

# 📦 Installation with Expo

### 1. Install the packages

```sh
npx expo install react-native-nitro-toast react-native-nitro-modules
```

### 2. Build your app

```sh
npx expo run:ios
# or
npx expo run:android
```

With EAS, make a new [development build](https://docs.expo.dev/develop/development-builds/introduction/)
instead. You need a new build only after you install or update the library.

The library has its own native code, so it can't run in **Expo Go**. It works with
`npx expo prebuild --clean`: there is no config plugin to add and nothing to edit in the
`ios` and `android` folders.

---

# 📦 Installation without Expo

### 1. Install the packages

```sh
npm install react-native-nitro-toast react-native-nitro-modules
```

### 2. Install the pods

```sh
cd ios && pod install && cd ..
```

Then build your app again.

---

# 📳 Haptics on Android

The library declares the `VIBRATE` permission that the `haptics` option needs. Android grants
it without asking the user. Up to version 1.7.0, apps had to add it to `AndroidManifest.xml`.

If you never use `haptics` and don't want the permission in your app, remove it:

- Expo: add `"android.permission.VIBRATE"` to
  [`android.blockedPermissions`](https://docs.expo.dev/versions/latest/config/app/#blockedpermissions)
  in `app.json`.
- Without Expo: add this to `AndroidManifest.xml`, with
  `xmlns:tools="http://schemas.android.com/tools"` on the `manifest` tag.

  ```xml
  <uses-permission android:name="android.permission.VIBRATE" tools:node="remove" />
  ```

---

Continue with [Show a toast](../README.md#show-a-toast) in the main README.
