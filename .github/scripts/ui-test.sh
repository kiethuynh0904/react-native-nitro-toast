#!/usr/bin/env bash
# Installs the release build of the example app on the running emulator, or on a
# simulator it boots, and runs the Maestro flows. Usage: ui-test.sh android|ios
# To test another app, set APP_ID, APP_PATH (the .apk or .app) and FLOWS (a folder).
set -euo pipefail

platform=$1
root=$(cd "$(dirname "$0")/../.." && pwd)
flows=${FLOWS:-$root/example/.maestro}
mkdir -p "$root/screenshots"

case "$platform" in
  android)
    app_id=${APP_ID:-com.example}
    adb install -r "${APP_PATH:-$root/example/android/app/build/outputs/apk/release/app-release.apk}"
    dark_mode() { adb shell cmd uimode night yes; }
    # A busy emulator can show "Pixel Launcher isn't responding" on top of the app.
    # The setting is read when the configuration changes, hence the night mode switch.
    adb shell settings put global hide_error_dialogs 1
    adb shell cmd uimode night yes
    adb shell cmd uimode night no
    adb shell am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS
    # Toasts can expire before a busy emulator answers, so let it finish starting up.
    for _ in $(seq 24); do
      load=$(adb shell cat /proc/loadavg | cut -d. -f1)
      echo "Emulator load: $load"
      [ "$load" -lt 4 ] && break
      sleep 5
    done
    ;;
  ios)
    app_id=${APP_ID:-org.reactjs.native.example.example}
    # A runner has simulators of several iOS versions. Use the version Xcode builds for.
    ios=$(xcrun --sdk iphonesimulator --show-sdk-version | cut -d. -f1)
    device=$(xcrun simctl list devices available --json |
      jq -r --arg ios "$ios" '[.devices | to_entries[] | select(.key | test("iOS-" + $ios + "-")) | .value[] | select(.name | test("^iPhone [0-9]+$"))] | last | .udid // empty')
    [ -n "$device" ] || { echo "::error::No iPhone simulator with iOS $ios"; exit 1; }
    xcrun simctl list devices | grep -B30 "$device" | grep -E "^--|$device"
    xcrun simctl boot "$device"
    xcrun simctl bootstatus "$device"
    xcrun simctl install "$device" "${APP_PATH:-$root/example/ios/build/Build/Products/Release-iphonesimulator/example.app}"
    dark_mode() { xcrun simctl ui "$device" appearance dark; }
    # A freshly booted simulator on a hosted runner can take minutes to start the driver.
    export MAESTRO_DRIVER_STARTUP_TIMEOUT=900000
    ;;
esac

# Maestro keeps screenshots and logs in its home folder; collect them even on failure.
finish() {
  status=$?
  if [ "$status" -ne 0 ]; then
    if [ "$platform" = android ]; then
      echo "Crashes since the emulator started:"
      adb logcat -d -b crash | tail -60 || true
    fi
    echo "Elements on screen when the flow failed:"
    maestro hierarchy | jq -c '.. | objects | .attributes? // empty | {text, accessibilityText, bounds} | select(.text != "" or .accessibilityText != "")' || true
  fi
  cp -R "$HOME/.maestro/tests/." "$root/screenshots/" || true
}
trap finish EXIT
maestro test -e APP_ID="$app_id" "$flows/suite-light.yaml"
[ -f "$flows/suite-dark.yaml" ] || exit 0
dark_mode
maestro test -e APP_ID="$app_id" "$flows/suite-dark.yaml"
