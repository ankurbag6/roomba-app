# Roomba

A small React app that simulates a robot vacuum on a 10×10 grid. The Roomba
starts at the top-left facing up; each click moves it one cell forward. When it
reaches an edge, it turns instead of falling off — visually rotating via a CSS
transform.

## Run it

Requires Node 20+ (Vite 8's bundler won't run on Node 18).

```bash
npm install
npm run dev      # start the dev server
npm run build    # production build
npm run lint     # eslint
```

## How it works

The interesting decisions all come down to *which structure absorbs future
requirements*, and they're made deliberately:

### State: one reducer, not two `useState`s

Position and direction are coupled — hitting an edge changes both in a single
click. Two separate `useState` setters would mean two renders and logic that
reads one piece of state while updating the other, which is exactly where
stale-state bugs live. So state is one object driven by a reducer:

```js
const [state, dispatch] = useReducer(roombaReducer, {
  position: { row: 0, col: 0 },
  direction: 'up',
});
```

New behaviors (`reset` today; `turn-only`, `move-backward`, `teleport`
tomorrow) become new reducer cases, not new state threaded through props.

### Logic: a pure function in `services/`

All movement lives in [`src/services/roomba.js`](src/services/roomba.js) as a
pure `nextState(state, gridSize)` function — no React, no DOM. It's
unit-testable without rendering anything. The React layer only dispatches and
renders.

### Turn policy: deterministic, clockwise

**When the cell ahead is off-grid, turn clockwise (`up → right → down → left`)
and look again; repeat until the cell ahead is on-grid, then step into it.**

One sentence, exactly one outcome for every state — edges *and* corners. In a
corner the first clockwise turn may also be blocked, so the "repeat" keeps
turning (at most 4 tries). The result is a clean clockwise wall-hug:

```
top edge → right edge → bottom edge → left edge → back to start
```

Design choice, stated on purpose: a click that hits an edge both **turns and
moves** in the same click, so the Roomba never wastes a click spinning in
place. (Turn-now-move-next-click is equally valid — we chose "always advance.")

### Coordinate system (pinned)

- `[0, 0]` is the **top-left** cell.
- `row` increases **downward**, `col` increases **rightward**.
- `"up"` means `row - 1`, `"down"` is `row + 1`, `"left"` is `col - 1`,
  `"right"` is `col + 1`.

### Rendering

Responsive CSS Grid with `aspect-ratio: 1 / 1` (a square that scales to its
container). Rotation is purely a view concern: the logic layer never knows
about degrees — the `direction → deg` map lives only in the component and is
applied via `transform: rotate(...)` with a transition, so a turn reads as a
rotation rather than a snap.

## Layout

```
src/
  services/roomba.js   pure movement logic + reducer (no React)
  App.jsx              grid UI, wires reducer to the view
  App.css              responsive grid + Roomba styles
```
