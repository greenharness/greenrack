+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# OrderedList number cell at scales 1.5 and 2, and on Android

## Question

f25 (greenrack#278) made the native number cell `listMarkerW * fontScale ** 2`. The unit tests cover scales 1, 1.5 and 2, but the simulator was captured only at accessibility-medium. Does "10." keep a gap before its text at scales 1.5 and 2 on an iOS device, and does it fit on Android?

## Look at

- `OrderedList` native source and its unit tests (greenrack#278); the `holds-until` line beside the squared cell.
- `examples/native` on the iOS simulator with the system text size set to 1.5 and 2 (the accessibility sizes), items 9, 10 and 11.
- `examples/native` on an Android emulator at one accessibility size.
- The before and after screenshots in `docs/programmes/follow-ups/assets/` (f25) as the baseline.

## Answer looks like

Screenshots of items 9, 10 and 11 at scales 1.5 and 2 on iOS, and at one scale on Android, in `docs/programmes/follow-ups/assets/`. The Resolution says whether "10." has a gap before its text in each, or names a greenrack PR that corrects the cell.

## Resolution
