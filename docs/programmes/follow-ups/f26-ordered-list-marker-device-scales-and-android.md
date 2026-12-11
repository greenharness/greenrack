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

Progress (iOS done, Android not run; ticket stays open): iPhone 17 Pro simulator, iOS 26.5, `examples/native` through Metro. System text size accessibility-medium (about 1.6) and accessibility-large (about 1.9), the nearest iOS steps to 1.5 and 2; the exact `fontScale` was not read from the device. At accessibility-medium items 9, 10 and 11 each keep a gap before their text (`assets/f26-ios-ax-medium-item9.png`, `-item10.png`, `-item11.png`). At accessibility-large "10." keeps a gap before "Choos" (`assets/f26-ios-ax-large-item10.png`; 9 and 11 are no wider than "10." and were not captured). At that size the text column is so narrow that words break mid-word, the double-scaling page breakage f25 already named, not a cell fault. Android was not run: this machine has only JDK 8 (React Native 0.81 needs 17) and 7 GB of free disk, too little for a Gradle and NDK build. To finish: an Android emulator (AVD `Medium_Phone_API_36` exists) with a dev client built on a machine with JDK 17, font size set to the largest, items 9, 10, 11 captured.

## Handoff

held: Android capture needs a machine with JDK 17 and enough free disk for a Gradle and NDK build; this one has JDK 8 or 11 and about 6 GB free. iOS evidence is merged. To finish, build the dev client elsewhere, set the AVD `Medium_Phone_API_36` font size to the largest and capture items 9, 10 and 11.
