---
'@greenharness/greenrack-cli': patch
---

The `design-system-lookup` agent declares `preferred-model: sonnet` beside `model: inherit`: a launch from an Opus session is held to a named model by the greenbelay guard instead of running the lookup on Opus, and a root on another provider still runs it.
