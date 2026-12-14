+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack", "ticket-vision"]
+++

# The per-frame probe of ticket-vision#37 is run on a greenrack release that carries the f61 fix

## Question

f61's "Answer looks like" was "Under a light OS with no stored preference, the first painted frame of a server-rendered greenrack app is light (checked with a per-frame probe in a browser, as in ticket-vision#37), with no hydration warning". The f61 session checked computed styles on static pages in Chromium and did not run the per-frame probe; its Fog notes that apps get the fix at the next greenrack-ui/tokens release. Does the first painted frame of ticket-vision, on a greenrack-ui/tokens release that carries greenrack#289 (`91c25d15`), read light under a light OS with no hydration warning?

## Look at

- The f61 Resolution, "Fog" paragraph, and ticket-vision#37's probe method.
- The first greenrack-ui/tokens release that includes `91c25d15` (its changeset), and ticket-vision's dependency on it.
- The body background sampled from about 22 ms after navigation, as the f61 Question measured it at 03538d6.

## Answer looks like

Per-frame body background samples in ticket-vision on the released greenrack under a light OS, first frame light and no hydration warning in the console; or a note that the release is not yet out, with the release it waits for.
