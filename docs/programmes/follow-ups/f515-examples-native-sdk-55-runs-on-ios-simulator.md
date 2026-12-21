+++
type = "task"
mode = "afk"
status = "open"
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
