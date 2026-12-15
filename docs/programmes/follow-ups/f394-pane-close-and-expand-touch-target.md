+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# Pane and Drawer Close, and Pane Expand, are 32px on a coarse pointer

## Question

On a coarse pointer, greenrack's Pane `Close` and `Expand` buttons, and the Drawer's `Close`, are 32x32. Button and Pane `Move` already take a 44px minimum on `(pointer: coarse)`; these three do not, so a touch screen gets a control under 44px that greenrack's own rule would otherwise size up. Neither control takes a size prop, so a consumer cannot fix it from outside.

Found from gh-site-import's theme panel (decisions f92, closed with decisions#760 merged `94d93566`): measured at touch 390 and touch 1024, the Pane `Close` and `Expand` are 32x32 on both. Drawer's `Close` is an `html.button` sized `sizes.iconButton` with no coarse-pointer rule. The edge resize grips (`Expand panel` 28 wide, `Expand sheet` 20 high) are also under 44px; they are resize handles, so whether they need the same minimum is part of this ticket's decision.

## Look at

- `closeButton` in `Drawer/parts.css.ts` (around line 103): Drawer's `Close` is `Pane.Close`, and `Pane.Expand` uses the same `partStyles.closeButton`, so one rule there covers all three controls.
- `Menu/styles.css.ts` (around lines 45 to 46): the `touchTarget` rule under `@media (pointer: coarse)` that Pane `Move` inherits through its `Menu.Trigger`. Copy that rule. `Pane/styles.css.ts` sets only `marginLeft` for Move.
- The f92 measurement in decisions (`measure.mjs` at touch 390 and touch 1024, evidence in the local attestations).

## Answer looks like

Drawer `Close`, Pane `Close` and Pane `Expand` have a 44px minimum width and height under `@media (pointer: coarse)`, as Button and Pane `Move` do, with desktop unchanged. A test or story pins the coarse rule. The resize grips are either given the same minimum or ruled out with a recorded reason. A greenrack release carries the change, and gh-site-import picks it up with a bump.

## Resolution

gist: `closeButton` in `Drawer/parts.css.ts` takes `minWidth`/`minHeight` of `sizes.touchTarget` under `(pointer: coarse)`, so Drawer Close, Pane Close and Pane Expand are 44px on touch and 32px with a mouse; story `HeaderButtonsTouchTarget` measures both. The edge resize grips are ruled out: they are drag handles with a keyboard path (arrow keys on the separator, and Expand), and a 44px grip would cover content along the dragged edge. Release: the next `v*` tag; gh-site-import bumps after it.
