#!/usr/bin/env bash
# Creates an Expo app that uses this checkout of the library, installed from the same
# package that npm users get. Needs the library's own dependencies (`bun install`).
#
# Usage: expo-example/create.sh [folder] [template tag]
#   folder        where to create the app, outside this repository (default: a temp folder)
#   template tag  sdk-58, latest, next, ... (default: sdk-58)
set -euo pipefail

root=$(cd "$(dirname "$0")/.." && pwd)
app=${1:-$(mktemp -d)/toast-expo}
tag=${2:-sdk-58}
mkdir -p "$(dirname "$app")"
app=$(cd "$(dirname "$app")" && pwd)/$(basename "$app")

npx --yes create-expo-app@latest "$app" --template "blank-typescript@$tag" --no-install

package=$(cd "$root" && npm pack --silent --pack-destination "$(dirname "$app")" | tail -1)

cp "$root/expo-example/App.tsx" "$app/App.tsx"
cd "$app"
node -e '
  const fs = require("fs")
  const config = JSON.parse(fs.readFileSync("app.json", "utf8"))
  Object.assign(config.expo, { name: "ToastExpo", slug: "toast-expo" })
  config.expo.ios.bundleIdentifier = "com.nitrotoast.expo"
  config.expo.android.package = "com.nitrotoast.expo"
  fs.writeFileSync("app.json", JSON.stringify(config, null, 2))
'
npm install --no-audit --no-fund
npx expo install react-native-nitro-modules
npm install --no-audit --no-fund "../$package"
npx tsc --noEmit

echo "Created $app"
