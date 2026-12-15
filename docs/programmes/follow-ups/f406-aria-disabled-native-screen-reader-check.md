+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# `Button` `aria-disabled` is not checked with a screen reader on a device

## Question

f404 (greenrack#328) made `Button` take `aria-disabled`. Its tests read the attribute on the web in chromium. Native `aria-disabled` outside a Tooltip goes through react-strict-dom's own button, and nobody checked on a device that it reads as disabled to VoiceOver and TalkBack. Does it?

## Look at

- `Button` in `packages/ui/src/components/Button/`, and `packages/ui/src/shared/ButtonHost.native.tsx`: the native path (an RN Pressable with its accessibility state) and react-strict-dom's own button, and the Tooltip path that reports the disabled state.
- The `AriaDisabled` story (Button) and `aria-disabled submit does not submit` (Form) from greenrack#328.

## Answer looks like

Measured facts from a device or simulator: the focused native `aria-disabled` button is announced as dimmed or disabled by VoiceOver and by TalkBack, and its press does nothing. A fix PR when a platform does not announce it, else a note in the ticket's Resolution.
