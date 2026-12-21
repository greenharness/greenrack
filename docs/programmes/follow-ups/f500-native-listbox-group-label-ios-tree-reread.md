+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# The native Listbox.Group label's iOS tree was not re-read after the span change

## Question

f467 (greenrack#414) rendered the native `Listbox.Group` label as an `html.span` (a React Native `Text`), but the iOS simulator tree was not re-read: the installed dev client showed "No script URL provided" when pointed at a Metro served from a worktree, so `Numbers` never rendered with the new code. The last tree read (f456, before the change) shows `AXStaticText`. With a dev client that loads a worktree bundle (or a bundle from `main` after the merge), does `Numbers` read as `AXHeading`? If it still reads as `AXStaticText`, does marking the label `accessible` give `AXHeading`?

## Look at

- `packages/ui/src/components/Listbox/Listbox.native.tsx`, the `Group` heading.
- `packages/ui/test/listbox-native-group-heading.test.ts`, which asserts the span shape.
- `examples/native`, `PickerDemo`, which renders a `Listbox.Group` labelled `Numbers`.
- f456 and f467 Resolutions, for the tree read and the dev-client failure.

## Answer looks like

The simulator tree read on the code of `main` shows `Numbers` as `AXHeading`, and the Resolution says so. If it reads `AXStaticText`, the label is marked `accessible`, the source test asserts it, and the tree is read again. The double announcement stays with f448.

## Resolution

gist: on the code of `main` the iOS tree reads the native `Listbox.Group` label `Numbers` as `AXHeading`; f467's `html.span` holds, and `accessible` is not needed.

- Run on the iPhone 17 Pro simulator (iOS 26.5), with the installed `app.duro.example.native` debug build and Metro started from a worktree at `origin/main` `2ba828a08` (greenrack#414 included; `Listbox.native.tsx` renders `html.span role="heading"`).
- What worked: `pnpm native:install` (`--ignore-workspace`; a plain `pnpm install` inside `examples/native` joins the root workspace and leaves the example without `node_modules`, so `expo start` fails), then `npx expo start --dev-client --port 8081` in `examples/native`, then relaunching the app, which loads the bundle from `localhost:8081` with no deep link. Why f467's `expo-development-client/?url=...` link showed "No script URL provided" was not reproduced; a Metro that was not serving is the likely cause, not established.
- `ui_find_element "Numbers"` returns `type: Heading`, `role: AXHeading`, `role_description: "heading"`. Its options below are still `AXButton`s ("One", "Two").
- No code change: the label is not marked `accessible`, and the source test stays as f467 left it. The double announcement stays with f448.
