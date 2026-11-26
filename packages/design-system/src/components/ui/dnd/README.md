# Drag and drop

**Status:** Active — behavior of the `@denser/design-system` drag-and-drop primitives.

**Audience:** Anyone composing a sortable list, a slot grid, or a drop target. Product screens that use it (board, backlog, space tabs, space gallery) stay specified under `docs/`; this file is the primitive.

**Catalog:** Storybook `primitives/Dnd` (`pnpm storybook:design-system`). Each story below is a working example of one feature.

Vue owns the rendered order. The kit previews a drag with transforms and a placeholder, then emits one `commit`. It does not splice the parent's arrays.

---

## Session

One `DndRoot` is one session. Descendants register themselves on mount. `useDndSession()` throws outside that root.

| Prop           | Default        | Role                                                          |
| -------------- | -------------- | ------------------------------------------------------------- |
| `policy`       | `sort`         | How a pointer chooses `over`, and whether siblings move       |
| `settle`       | `overlay`      | What flies home after the pointer is released                 |
| `sourceMode`   | `hide`         | What happens to the original item while an overlay is showing |
| `swapMode`     | `drop`         | Whether a swap preview exchanges occupants during the drag    |
| `orientation`  | `vertical`     | Fallback axis when a list does not set its own                |
| `sensors`      | pointer, 5px   | How a drag starts. Replace to change the threshold or input   |
| `sourceIdsFor` | the grabbed id | Which ids move when an item does not pass its own `sourceIds` |

`DndRoot` emits `commit` with `DndCommitPayload`:

| Field       | Meaning                                                                     |
| ----------- | --------------------------------------------------------------------------- |
| `sourceIds` | Ids that moved, grabbed id first                                            |
| `from`      | `{ listId }` or `{ slotId }` of the grabbed item                            |
| `over`      | Drop location, or `null` when the drop is a cancel                          |
| `canceled`  | `true` on Escape, pointer cancel, or release with nothing under the pointer |

`commit` fires before the settle animation, including cancels. Ignore the payload when `canceled` is true. When it is false, update the parent's data in that handler so the destination nodes exist before the fly measures them.

`data-dnd-phase` on the root is `idle`, `pickup`, `dragging`, or `settling`. `data-dnd-policy` echoes the policy.

### Phases

1. **Pickup.** After the pointer moves past the sensor threshold, overlays fly from each source's box toward the pointer (220ms, ease-out cubic).
2. **Dragging.** Overlays follow the pointer. Sort and swap write transforms on the other items. Auto-scroll runs.
3. **Settling.** The chosen settle mode flies the drag home (same 220ms). Then the session returns to idle.
4. **Cancel.** Escape or `pointercancel` settles with `canceled: true` and `over: null`. Releasing outside a hit target does the same.

`prefers-reduced-motion: reduce` skips both flies (duration 0).

---

## Policies

### Sort

Reorder inside a list, or move an item into another list in the same root.

- `DndList` is the drop container. `DndItem` must set `listId` and `index` to match the rendered order.
- The pointer must be inside a list. The insertion index is the first item whose midpoint the pointer has not passed, along that list's axis. Past the last item, the index is the end of the list.
- Hit testing ignores the dragged ids, so `over.index` is an index in the list **after the source is removed**. `applySortCommit(lists, sourceId, fromListId, over)` splices with that index. It moves one id.
- Other items in the source and destination lists translate to open a gap (180ms while dragging). `DndList` teleports a dashed `DndPlaceholder` into that gap.
- An empty list still accepts a drop: the placeholder uses the list's box and the source's size.
- Arrange uses the first source id only. Multi-item sort is not a feature of this policy.

Stories: **Sortable column**, **Multi list**, **Sparse lists**, **In-flow tabs**.

### Highlight

Drag onto a `DndTarget`. Siblings do not move.

- The pointer must be inside a target. The last registered target that contains the point wins. A target whose id is one of the source ids is skipped.
- `over` is `{ targetId }`. The parent decides what that drop means; there is no commit helper.
- The target sets `data-over` while it is the hit, so `data-over:` styles work. The slot prop `isOver` is the same flag.

Stories: **Highlight grid**, **Overlay flock**, **Multi-select drag**.

### Swap

Exchange occupants of `DndSlot`s. A slot may be empty (`occupantId` null).

- The pointer must be inside a slot. `over` is `{ slotId }`.
- `swapMode="drop"` (default) leaves other items in place until commit.
- `swapMode="hover"` previews the exchange: occupants translate toward the slots they would land in.
- `commitSwapMap(map, fromSlotId, overSlotId)` returns the next slot-to-item map. Dropping on an empty slot moves the item and clears the source. Dropping on the source slot is a no-op.

Story: **Swap grid**.

---

## Settle and the original item

| `settle`            | After commit                                                                                                                                 |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `overlay` (default) | The overlay flies to the item's new box. The original stays hidden until the fly ends.                                                       |
| `item`              | The overlay unmounts. The real item (and, for swap, the partner that traded slots) flies from where it was grabbed to where Vue rendered it. |

`sourceMode` applies only while an overlay is mounted:

| Mode             | Original item                                                                                              |
| ---------------- | ---------------------------------------------------------------------------------------------------------- |
| `hide` (default) | `visibility: hidden` during pickup and dragging. With `settle="overlay"`, it stays hidden through the fly. |
| `dim`            | Opacity 0.45 during pickup and dragging. `data-dimmed` is set.                                             |
| `clone`          | Stays fully visible under the overlay.                                                                     |

With no `DndOverlay`, the grabbed item itself follows the pointer and `sourceMode` does nothing. **In-flow tabs** is that shape.

---

## Pieces

All pieces accept Reka `as` / `asChild`.

### `DndItem`

| Prop              | Role                                                                                                  |
| ----------------- | ----------------------------------------------------------------------------------------------------- |
| `itemId`          | Stable id. Required.                                                                                  |
| `listId`, `index` | Membership for sort. `index` defaults to 0.                                                           |
| `slotId`          | Membership for swap.                                                                                  |
| `sourceIds`       | If this array contains `itemId`, those ids are the drag. Otherwise the root's `sourceIdsFor` is used. |
| `disabled`        | Stays registered for hit testing, but does not start a drag.                                          |

The default slot receives `{ isDragging }`. `data-dragging` is set on the host while this id is a source. The host is `touch-none select-none` and swallows native HTML drag.

### `DndList`

`listId` required. `orientation` overrides the root for this list (`vertical` or `horizontal`). `placeholderAs` sets the placeholder tag; a `ul` / `ol` list defaults it to `li`.

If the list, or the nearest `[data-slot="scroll-area-viewport"]`, scrolls, that element becomes a scroll port for this list.

### `DndSlot`

`slotId` required. `occupantId` is the item currently rendered inside, or null. The default slot receives `{ isOver, occupantId }`.

### `DndTarget`

`targetId` required. The default slot receives `{ isOver }`.

### `DndOverlay`

Teleports one fixed layer per source id to `document.body`. Rendered only during pickup, dragging, and overlay-settle (hidden for the whole item-settle). The default slot receives `{ sourceId, index }`. Index 0 is the grabbed item and paints above the rest (`z-index` descends with index), which is how a flock stacks.

### `DndPlaceholder`

The dashed gap marker. `DndList` places it. The export is the same visual if a caller needs it outside that path.

---

## Pointer, click, and scroll

The default sensor is the primary pointer button. Movement under 5px is a click, not a drag. Once a drag starts, the click that follows pointer-up is swallowed so opening an item does not also fire.

`data-dnd-ignore` on a descendant (a close button inside a card) does not start a drag. Clicks on that control still fire. The item host itself is not ignored.

During pickup and dragging, text selection on `document.body` is suppressed.

Auto-scroll: while the pointer sits within 40px of a registered port's edge, that port scrolls 12px per frame on that axis. Ports are the root's nearest scrolling ancestor (overflow, or a scroll-area viewport) and any scrolling list. Scroll movement recomputes the hit target and the gap.

---

## Several items at once

Pass the full id list from the grabbed item's `sourceIds`, or from the root's `sourceIdsFor(id)`. The grabbed id should be included. Highlight is the policy that carries every id through `commit`. The overlay renders one layer per id.

Sort and swap still arrange from the first id only.

---

## What this kit does not do

- Keyboard reorder. Escape cancels a drag in progress; arrow keys do not move items.
- Mutating the parent's list. Call `applySortCommit` or `commitSwapMap`, or handle `commit` yourself.
- A second source of truth for order. The rendered `index` / `occupantId` is the order the next drag will see.
