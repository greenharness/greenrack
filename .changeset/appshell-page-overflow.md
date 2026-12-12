---
'@greenharness/greenrack-ui': minor
---

AppShell (`scroll="page"`): a child wider than Main is cut at Main's edge (`overflow-x: clip`) and no longer widens the document, so a phone-width page stays within the viewport. A wide child that must stay reachable goes in a ScrollArea; Main mode is unchanged.
