+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# A fresh `examples/native` checkout runs `pod install` without a manual Skia postinstall

## Question

f515 (greenrack#429) ran `examples/native` on the iOS simulator on Expo SDK 55. On a fresh checkout pnpm skips `@shopify/react-native-skia`'s postinstall, so `pod install` fails with "Skia prebuilt binaries not found" until `node scripts/install-skia.mjs` is run by hand inside that package. Can a fresh `pnpm native:install` leave the checkout ready for `pod install` with no manual step?

## Look at

- `package.json` (root) for the `native:install` script, and `examples/native/package.json` for the pinned `@shopify/react-native-skia`.
- The package's `scripts/install-skia.mjs` and its postinstall, and the pnpm settings that skip it (`onlyBuiltDependencies` or the like).

## Answer looks like

`pnpm native:install` from a fresh clone of `main` ends with the Skia binaries in place, so `pod install` in `examples/native/ios` succeeds without a manual command. The PR records the command sequence and the `pod install` result from a fresh clone.
