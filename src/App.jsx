import { useReducer } from 'react'
import {
  roombaReducer,
  initialState,
  GRID_SIZE,
} from './services/roomba'
import './App.css'

// Map a heading to a CSS rotation. The Roomba glyph "▲" points UP at 0deg,
// so each clockwise heading adds 90deg. This is the ONLY place the visual
// rotation lives — the logic layer never knows about degrees.
const ROTATION = {
  up: 0,
  right: 90,
  down: 180,
  left: 270,
}

function App() {
  const [state, dispatch] = useReducer(roombaReducer, initialState)
  const { position, direction } = state

  const step = () => dispatch({ type: 'step', gridSize: GRID_SIZE })

  return (
    <main id="roomba-app">
      <header>
        <h1>Roomba</h1>
        <p>
          Facing <strong>{direction}</strong> at row {position.row}, col{' '}
          {position.col}. Click the grid (or the button) to move one cell.
        </p>
      </header>

      <div
        className="grid"
        role="grid"
        aria-label={`10 by 10 grid, Roomba at row ${position.row} column ${position.col} facing ${direction}`}
        style={{ '--grid-size': GRID_SIZE }}
        onClick={step}
      >
        {Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, i) => {
          const row = Math.floor(i / GRID_SIZE)
          const col = i % GRID_SIZE
          const here = row === position.row && col === position.col
          return (
            <div key={i} className="cell" role="gridcell">
              {here && (
                <span
                  className="roomba"
                  style={{ transform: `rotate(${ROTATION[direction]}deg)` }}
                  aria-hidden="true"
                >
                  ▲
                </span>
              )}
            </div>
          )
        })}
      </div>

      <div className="controls">
        <button type="button" className="btn primary" onClick={step}>
          Move forward
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => dispatch({ type: 'reset' })}
        >
          Reset
        </button>
      </div>
    </main>
  )
}

export default App
