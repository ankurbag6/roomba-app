// Roomba movement logic — a PURE module. No React, no DOM, no hooks.
// Everything here is unit-testable without rendering a component.
//
// COORDINATE SYSTEM (pin this before reading anything else):
//   - The grid is indexed by { row, col }.
//   - [row 0, col 0] is the TOP-LEFT cell.
//   - row increases DOWNWARD, col increases RIGHTWARD.
//   - Therefore:
//       "up"    means row - 1   (toward the top)
//       "down"  means row + 1   (toward the bottom)
//       "left"  means col - 1
//       "right" means col + 1
//   Half of all grid bugs are the author forgetting which way is up. Not here.

export const GRID_SIZE = 10;

// The four headings, listed in CLOCKWISE order. "Turn clockwise" == advance
// one slot in this ring. This single ordering IS the turn policy's backbone.
export const DIRECTIONS = ['up', 'right', 'down', 'left'];

// How one forward step changes { row, col } for each heading.
const DELTA = {
  up: { row: -1, col: 0 },
  right: { row: 0, col: 1 },
  down: { row: 1, col: 0 },
  left: { row: 0, col: -1 },
};

export function turnClockwise(direction) {
  const i = DIRECTIONS.indexOf(direction);
  return DIRECTIONS[(i + 1) % DIRECTIONS.length];
}

function inBounds({ row, col }, gridSize) {
  return row >= 0 && row < gridSize && col >= 0 && col < gridSize;
}

// The cell directly ahead of `position` when facing `direction`.
// Pure geometry; may be off-grid — the caller decides what that means.
function cellAhead(position, direction) {
  const d = DELTA[direction];
  return { row: position.row + d.row, col: position.col + d.col };
}

// TURN POLICY (deterministic — exactly one outcome for every state):
//   One click == one advance. Look at the cell ahead. If it's on the grid,
//   step into it. If it's off the grid, turn clockwise and look again;
//   repeat until the cell ahead is on-grid, then step. The "repeat" is what
//   makes corners fall out for free — in a corner the first clockwise turn
//   can also be blocked, so we just keep turning (at most 4 tries).
//
//   Design decision, stated on purpose: a click that hits an edge both turns
//   AND moves in the same click, so the Roomba never wastes a click just
//   spinning in place. (The alternative — turn now, move on the next click —
//   is equally valid; we chose "always advance".)
export function nextState(state, gridSize = GRID_SIZE) {
  let direction = state.direction;

  // At most 4 turns brings us back to where we started (a full circle).
  for (let i = 0; i < DIRECTIONS.length; i++) {
    const ahead = cellAhead(state.position, direction);
    if (inBounds(ahead, gridSize)) {
      return { position: ahead, direction };
    }
    direction = turnClockwise(direction);
  }

  // Fully boxed in — impossible on any grid larger than 1×1, but stay put
  // rather than return something undefined.
  return { position: state.position, direction };
}

export const initialState = {
  position: { row: 0, col: 0 },
  direction: 'up',
};

// The reducer is a thin dispatcher over the pure logic above. New behaviors
// (e.g. "turn only", "move backward", "teleport") become new cases here — not
// new pieces of state threaded through props.
export function roombaReducer(state, action) {
  switch (action.type) {
    case 'step':
      return nextState(state, action.gridSize ?? GRID_SIZE);
    case 'reset':
      return initialState;
    default:
      return state;
  }
}
