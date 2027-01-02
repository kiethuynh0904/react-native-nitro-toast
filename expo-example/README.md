# Expo example

A small app that checks the library in an Expo project. The app itself is not committed:
`create.sh` makes a new one from Expo's template, so it always looks like what Expo users have.

```sh
bun install                            # in the root of this repository
expo-example/create.sh ~/toast-expo    # add a tag for another version: latest, next, sdk-57
cd ~/toast-expo
npx expo run:ios                       # or run:android
```

CI builds this app for every pull request that changes the library, and every week with the
latest Expo SDK (`.github/workflows/expo.yml`).
