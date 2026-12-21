+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# Run `examples/native` on the iOS simulator on Expo SDK 55

## Question

f514 (greenrack#425) moved `examples/native` to Expo SDK 55 (expo 55.0.32, react-native 0.83.10, react 19.2.0, `@expo/cli` 55.0.37) and dropped the `@expo/cli` patch. Its checks were the frozen install, `pnpm native:export` (both bundles), and an unpatched `expo prebuild --platform ios --no-install`. The app was never launched. Does the example launch and render on the iOS simulator on SDK 55, with the reanimated 4.2.1 and worklets 0.7.4 that SDK 55 pins (down from 4.3.0 and 0.8.1 on SDK 54)?

## Look at

- `examples/native/package.json` (the pinned `expo`, `react-native`, `react-native-reanimated` and `react-native-worklets` versions).
- The `ios-simulator` MCP tools, and the `run` skill for launching the example.

## Answer looks like

The example builds, installs and launches on an iOS simulator, its first screen renders, and the reanimated and worklets versions in use match the pins. A failure is filed as a new `afk` ticket; a pass is recorded in this ticket's Resolution with the simulator model and iOS version. Android and physical devices are out of this ticket.

## Resolution

gist: examples/native builds, installs and renders its first screen on iPhone 17 Pro (iOS 26.5) on Expo SDK 55.

- Device: iPhone 17 Pro simulator, iOS 26.5, Xcode 26.5. `expo run:ios` (Debug) from a fresh `pnpm native:install`, then `expo start` and a relaunch.
- Versions resolved in the app: expo 55.0.32, react-native 0.83.10, react-native-reanimated 4.2.1, react-native-worklets 0.7.4, matching the pins.
- The first screen ("Duro native", a themed card, buttons) rendered in dark mode; the screenshot was read by eye.
- Dev-only finding: LogBox shows an error, "VirtualizedLists should never be nested inside plain ScrollViews with the same orientation", from a list nested in a ScrollView (`src/AllExports.tsx` or `app/bench.tsx`). It does not stop rendering.
- Setup note: pnpm skips Skia's postinstall, so `pod install` fails with "Skia prebuilt binaries not found" until `node scripts/install-skia.mjs` runs in the `@shopify/react-native-skia` package. A fresh checkout hits this.
- A cold Debug build takes about 40 minutes here.
