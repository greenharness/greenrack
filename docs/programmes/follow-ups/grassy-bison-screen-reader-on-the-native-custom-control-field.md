+++
type = "task"
mode = "hitl"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# Screen reader on the native Custom control Field

## Question

Found in f569 (greenrack#467). `examples/native/src/FormDemo.tsx` has a "Custom control" Field whose child `Text` carries `aria-labelledby`. The React reviewer asked whether VoiceOver and TalkBack announce the label instead of "Control id: ...". A diff cannot show it, and this host has no screen reader an agent can drive. Run VoiceOver on the iOS simulator and TalkBack on the Android emulator on that Field.

## Answer looks like

For each platform, the text the screen reader speaks on that control, and whether it is the label. A wrong announcement is filed as a follow-up.
