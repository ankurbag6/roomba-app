# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.


"Build a small React app that simulates a Roomba (robot vacuum) on a 10×10 grid. 
The Roomba starts at a position on the grid and faces a direction. 
When the user clicks a button (or the Roomba icon), it moves one cell forward in the direction it's facing. When it reaches the edge of the grid, it should turn instead of falling off — use a CSS transform to visually rotate the Roomba when it turns. The grid should be responsive."

Idea --- 
That's it. Deliberately underspecified — that's part of the test. Decisions v1 forces you to make (make them consciously and write them down as if narrating):

How do you model position and direction? What's the state shape, and does it live in useStates or a reducer? (Think about which one absorbs unknown future requirements better — you know my opinion from the prep guide.)
- const [position, setPosition] = useState([0,0]) //Grid position [i,j]
- const [direction, setDirection] = useState("up") // All possible directions : up, down, right, left 

What's your turn policy at the edge — turn right? Turn until a valid move exists? What happens in a corner? There's no "correct" answer; there is "stated vs. unstated."
- Turn policy: 
 - when the roomba moves to top left corner, 2 directions : right and down
 - when the roomba moves to bottom right corner, 2 directions : left and up
 - when the roomba moves to bottom left corner, 2 directions : right and up
 - when the roomba moves to top right corner, 2 directions : left and down
 
Where does the movement logic live? If it's inline in a component, you can't unit-test it. If it's a pure function — nextState(state, gridSize) — you can test it without rendering anything. 
- Where does the movement logic live? it lives services

You know which one Shopify scores.
CSS transform for rotation, refs where needed, responsive grid (CSS Grid with aspect-ratio is the clean path).

