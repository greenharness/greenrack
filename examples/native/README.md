# greenrack native example

From the repository root, `pnpm native:install` installs this app and
downloads Skia's native binaries (about 685 MB), which `pod install` needs.

If `pod install` reports that the Skia prebuilt binaries are missing (an
install run with `SKIP_SKIA_DOWNLOAD` set, or one reused from pnpm's cache),
unset the variable and run:

```sh
pnpm --ignore-workspace --dir examples/native rebuild @shopify/react-native-skia
```
